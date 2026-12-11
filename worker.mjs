import pages from "./assets.mjs";

const cacheControl = "public, max-age=15, s-maxage=45";
const text = (value, max) => typeof value === "string" && value.trim().length > 0 && value.length <= max;
const epoch = (value) => Number.isSafeInteger(value) && value >= 0 && value <= 8640000000000000;
const idValid = (value) => typeof value === "string" && /^[a-zA-Z0-9_-]{1,96}$/.test(value);
const json = (body, status = 200, cache = "no-store") => Response.json(body, {
  status, headers: { "Cache-Control": cache, "X-Content-Type-Options": "nosniff" }
});

function isHttps(value, allowedHosts) {
  if (!text(value, 500)) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password &&
      (!allowedHosts || allowedHosts.includes(url.hostname));
  } catch {
    return false;
  }
}

async function authorized(request, key) {
  const auth = request.headers.get("Authorization");
  if (!key || !auth || auth.length > 512) return false;
  const encoder = new TextEncoder();
  const digests = await Promise.all([auth, `Bearer ${key}`].map((value) =>
    crypto.subtle.digest("SHA-256", encoder.encode(value))
  ));
  const [actual, expected] = digests.map((digest) => new Uint8Array(digest));
  let difference = 0;
  for (let i = 0; i < actual.length; i++) difference |= actual[i] ^ expected[i];
  return difference === 0;
}

async function boundedJson(request, max = 8192) {
  const reader = request.body?.pipeThrough(new TextDecoderStream()).getReader();
  if (!reader) throw new Error("Missing body");
  let contents = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      contents += value;
      if (contents.length > max) {
        await reader.cancel();
        throw new Error("Body too large");
      }
    }
    return JSON.parse(contents);
  } finally {
    reader.releaseLock();
  }
}

async function readFeed(request, env, ctx) {
  const cache = globalThis.caches?.default;
  const key = new Request(new URL("/api/feed", request.url));
  const hit = await cache?.match(key);
  if (hit) return hit;
  const now = Date.now();
  const [theses, sponsors] = await env.DB.batch([
    env.DB.prepare(`SELECT id, title, mint, body, url, pnl_cents AS pnlCents, pnl_at AS pnlAt
      FROM theses WHERE published = 1 AND published_at <= ?
      ORDER BY published_at DESC, id LIMIT 30`).bind(now),
    env.DB.prepare(`SELECT name, message, url FROM sponsors WHERE approved = 1
      AND starts_at <= ? AND ends_at > ? ORDER BY starts_at DESC, id LIMIT 12`).bind(now, now)
  ]);
  const response = json({ theses: theses.results, sponsors: sponsors.results }, 200, cacheControl);
  if (cache) ctx.waitUntil(cache.put(key, response.clone()).catch(() => {}));
  return response;
}

/* MARKET_QUOTE_SOURCE */
// DexScreener rate-limits shared Worker IPs (HTTP 429), so quotes are cached 30 seconds per edge location and a
// one-hour backup copy is served when the live lookup fails, instead of an error. Markets that fail while others
// succeed are filled in from the backup copy.
async function readMarkets(request, ctx) {
  const cache = globalThis.caches?.default;
  const freshKey = new Request(new URL("/__cache/markets-fresh", request.url));
  const backupKey = new Request(new URL("/__cache/markets-backup", request.url));
  const keep = (response, seconds) => new Response(response.clone().body, { status: 200, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": `public, max-age=${seconds}` } });
  const hit = await cache?.match(freshKey);
  if (hit) return new Response(hit.body, { headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "public, max-age=10, s-maxage=15" } });
  let snapshot = { markets: [] };
  try { snapshot = await fetchMarketQuotes(); } catch { /* fall back to the backup copy */ }
  const why = snapshot.debug || [];
  const backup = cache ? await cache.match(backupKey).then((r) => r?.json()).catch(() => null) : null;
  const known = new Set(snapshot.markets.map((market) => market.id));
  const merged = backup?.markets ? [...snapshot.markets, ...backup.markets.filter((market) => !known.has(market.id))] : snapshot.markets;
  if (!merged.length) return json({ error: "Market quotes temporarily unavailable", why }, 503);
  const complete = snapshot.markets.length >= 5;
  const result = { ...snapshot, markets: merged, stale: !snapshot.markets.length || undefined };
  const response = json(result, 200, "public, max-age=10, s-maxage=15");
  if (cache && snapshot.markets.length) {
    ctx.waitUntil(Promise.all([
      complete ? cache.put(freshKey, keep(response, 30)) : Promise.resolve(),
      cache.put(backupKey, keep(response, 3600))
    ]).catch(() => {}));
  }
  return response;
}

async function upsertThesis(db, item) {
  const validPnl = (item.pnlCents == null && item.pnlAt == null) ||
    (Number.isSafeInteger(item.pnlCents) && epoch(item.pnlAt));
  if (!text(item.title, 100) || !text(item.body, 3000) ||
      !/^[a-zA-Z0-9]{20,80}$/.test(item.mint || "") ||
      !isHttps(item.url, ["fomo.family", "www.fomo.family"]) ||
      !epoch(item.publishedAt) || !validPnl || typeof item.published !== "boolean") return false;
  await db.prepare(`INSERT INTO theses
    (id, title, mint, body, url, published_at, updated_at, pnl_cents, pnl_at, published)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET title = excluded.title, mint = excluded.mint,
    body = excluded.body, url = excluded.url, published_at = excluded.published_at,
    updated_at = excluded.updated_at, pnl_cents = excluded.pnl_cents, pnl_at = excluded.pnl_at,
    published = excluded.published WHERE excluded.updated_at >= theses.updated_at`)
    .bind(item.id, item.title.trim(), item.mint, item.body.trim(), item.url, item.publishedAt,
      item.updatedAt, item.pnlCents ?? null, item.pnlAt ?? null, Number(item.published)).run();
  return true;
}

async function upsertSponsor(db, item) {
  if (!text(item.name, 80) || !text(item.message, 400) ||
      (item.url != null && !isHttps(item.url)) ||
      !["pro-annual", "premium-monthly"].includes(item.plan) ||
      !epoch(item.startsAt) || !epoch(item.endsAt) || item.endsAt <= item.startsAt ||
      typeof item.approved !== "boolean") return false;
  await db.prepare(`INSERT INTO sponsors
    (id, name, message, url, plan, starts_at, ends_at, approved, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET name = excluded.name, message = excluded.message, url = excluded.url,
    plan = excluded.plan, starts_at = excluded.starts_at, ends_at = excluded.ends_at,
    approved = excluded.approved, updated_at = excluded.updated_at
    WHERE excluded.updated_at >= sponsors.updated_at`)
    .bind(item.id, item.name.trim(), item.message.trim(), item.url ?? null, item.plan,
      item.startsAt, item.endsAt, Number(item.approved), item.updatedAt).run();
  return true;
}

/* ---------- Membership: Discord login + Stripe subscriptions + Discord roles ---------- */
// One live plan: $100/month, with FIRSTMONTH10 ($90 off once) applied at checkout.
// The ids are the live Stripe objects. Env vars override them when set on the Worker.
const DEFAULT_STRIPE_PRICE_MEMBERSHIP = "price_1UiqGvPb0aU1E1Eeye8jojhF";
const DEFAULT_STRIPE_PROMO_FIRST_MONTH = "promo_1UiqH7Pb0aU1E1Ees2CVbSEP";
const membershipPrice = (env) => env.STRIPE_PRICE_MEMBERSHIP || DEFAULT_STRIPE_PRICE_MEMBERSHIP;
const membershipPromo = (env) => env.STRIPE_PROMO_FIRST_MONTH || DEFAULT_STRIPE_PROMO_FIRST_MONTH;
const TIERS = {
  membership: { name: "NASER Membership" }
};
const tierEnv = (tier, kind) => `${kind}_${tier.toUpperCase()}`;
const GRANTING = new Set(["trialing", "active", "past_due"]);
const encoder = new TextEncoder();
const toHex = (buffer) => [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, "0")).join("");
const b64uEncode = (value) => btoa(String.fromCharCode(...encoder.encode(value))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const b64uDecode = (value) => new TextDecoder().decode(Uint8Array.from(atob(value.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)));
const b64uJson = (value) => b64uEncode(JSON.stringify(value));
// Discord snowflakes stay the primary uid for HQ members. Social-only sessions use acct:<id>.
const isDiscordUid = (uid) => /^\d{15,25}$/.test(uid || "");
const isAccountUid = (uid) => /^acct:\d+$/.test(uid || "");
const isSessionUid = (uid) => isDiscordUid(uid) || isAccountUid(uid);
const googleReady = (env) => Boolean(env.SESSION_SECRET && env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
const facebookAppId = (env) => env.FACEBOOK_APP_ID || env.META_APP_ID || "";
const facebookReady = (env) => Boolean(env.SESSION_SECRET && facebookAppId(env) && env.FACEBOOK_APP_SECRET);
const appleReady = (env) => Boolean(env.SESSION_SECRET && env.APPLE_CLIENT_ID && (
  env.APPLE_CLIENT_SECRET || (env.APPLE_TEAM_ID && env.APPLE_KEY_ID && env.APPLE_PRIVATE_KEY)
));
const authProviders = (env) => ({
  discord: membershipReady(env),
  google: googleReady(env),
  facebook: facebookReady(env),
  apple: appleReady(env)
});
const anyAuthReady = (env) => Object.values(authProviders(env)).some(Boolean);

async function hmacHex(secret, data) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return toHex(await crypto.subtle.sign("HMAC", key, encoder.encode(data)));
}

function safeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let difference = 0;
  for (let i = 0; i < a.length; i++) difference |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return difference === 0;
}

const readCookies = (request) => {
  const out = {};
  for (const part of (request.headers.get("Cookie") || "").split(";")) {
    const i = part.indexOf("=");
    if (i > 0) out[part.slice(0, i).trim()] = part.slice(i + 1).trim();
  }
  return out;
};
const setCookie = (name, value, maxAge) => `${name}=${value}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`;

function membershipReady(env) {
  return ["DISCORD_CLIENT_ID", "DISCORD_CLIENT_SECRET", "DISCORD_BOT_TOKEN", "DISCORD_GUILD_ID",
    "SESSION_SECRET", "STRIPE_SECRET_KEY", "STRIPE_WEBHOOK_SECRET"].every((name) => Boolean(env[name]));
}
const tierAvailable = (env, tier) => tier === "membership" && Boolean(membershipPrice(env));
const siteOrigin = (request, env) => env.SITE_ORIGIN || new URL(request.url).origin;

async function sessionOf(request, env) {
  if (!env.SESSION_SECRET) return null;
  const raw = readCookies(request).naser_session;
  const [body, signature] = (raw || "").split(".");
  if (!body || !signature || !safeEqual(signature, await hmacHex(env.SESSION_SECRET, body))) return null;
  try {
    const session = JSON.parse(b64uDecode(body));
    return isSessionUid(session.uid) && session.exp > Date.now() ? session : null;
  } catch {
    return null;
  }
}

async function makeSession(env, user, staff = false) {
  // staff is only a hint for showing the dashboard; every staff action re-checks Discord (see staffLevel).
  const body = b64uEncode(JSON.stringify({
    uid: user.id,
    name: String(user.username || user.name || "member").slice(0, 40),
    provider: user.provider || "discord",
    staff: Boolean(staff),
    exp: Date.now() + 7 * 86400000
  }));
  return `${body}.${await hmacHex(env.SESSION_SECRET, body)}`;
}

async function appleClientSecret(env) {
  if (env.APPLE_CLIENT_SECRET) return env.APPLE_CLIENT_SECRET;
  const pem = String(env.APPLE_PRIVATE_KEY || "").replace(/\\n/g, "\n");
  const b64 = pem.replace(/-----BEGIN [^-]+-----/g, "").replace(/-----END [^-]+-----/g, "").replace(/\s+/g, "");
  if (!b64) throw new Error("Apple private key missing");
  const der = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey("pkcs8", der, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const now = Math.floor(Date.now() / 1000);
  const header = b64uJson({ alg: "ES256", kid: env.APPLE_KEY_ID });
  const payload = b64uJson({
    iss: env.APPLE_TEAM_ID, iat: now, exp: now + 15777000,
    aud: "https://appleid.apple.com", sub: env.APPLE_CLIENT_ID
  });
  const data = encoder.encode(`${header}.${payload}`);
  const sig = new Uint8Array(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, data));
  return `${header}.${payload}.${btoa(String.fromCharCode(...sig)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")}`;
}

async function resolveAuthAccount(env, { provider, subject, name, email }) {
  if (!env.DB) throw new Error("Database required");
  const existing = await env.DB.prepare(
    "SELECT account_id AS accountId FROM auth_identities WHERE provider = ? AND subject = ?"
  ).bind(provider, subject).first();
  const now = Date.now();
  if (existing?.accountId) {
    if (name) await env.DB.prepare("UPDATE auth_accounts SET display_name = ? WHERE id = ?")
      .bind(String(name).slice(0, 40), existing.accountId).run().catch(() => {});
    return { id: `acct:${existing.accountId}`, username: String(name || "member").slice(0, 40), provider };
  }
  // Prefer linking a Discord session that already owns this email later; for now create a fresh account.
  const inserted = await env.DB.prepare("INSERT INTO auth_accounts (display_name, created_at) VALUES (?, ?)")
    .bind(String(name || "member").slice(0, 40), now).run();
  const accountId = inserted?.meta?.last_row_id;
  if (!accountId) {
    const row = await env.DB.prepare("SELECT id FROM auth_accounts ORDER BY id DESC LIMIT 1").first();
    if (!row?.id) throw new Error("Could not create account");
    await env.DB.prepare(
      "INSERT INTO auth_identities (provider, subject, account_id, email, created_at) VALUES (?, ?, ?, ?, ?)"
    ).bind(provider, subject, row.id, email || null, now).run();
    return { id: `acct:${row.id}`, username: String(name || "member").slice(0, 40), provider };
  }
  await env.DB.prepare(
    "INSERT INTO auth_identities (provider, subject, account_id, email, created_at) VALUES (?, ?, ?, ?, ?)"
  ).bind(provider, subject, accountId, email || null, now).run();
  return { id: `acct:${accountId}`, username: String(name || "member").slice(0, 40), provider };
}

const OAUTH_NEXT = {
  staff: "/staff",
  dashboard: "/dashboard",
  report: "/report",
  delete: "/delete-account",
  "azure-submit": "/azure-hub/submit",
  "azure-featured": "/azure-hub/featured"
};

function oauthNextCookies(request) {
  const nextPage = new URL(request.url).searchParams.get("next");
  return Object.hasOwn(OAUTH_NEXT, nextPage || "") ? [setCookie("naser_next", nextPage, 600)] : [];
}

function oauthLanding(origin, request, staff = false) {
  const next = OAUTH_NEXT[readCookies(request).naser_next];
  if (next) return `${origin}${next}`;
  return `${origin}${staff ? "/staff" : "/"}`;
}

async function finishSocialLogin(env, request, origin, identity, clearCookies) {
  const user = await resolveAuthAccount(env, identity);
  const cookies = [
    ...clearCookies,
    setCookie("naser_next", "", 0),
    setCookie("naser_session", await makeSession(env, user, false), 7 * 86400)
  ];
  return redirect(oauthLanding(origin, request, false), cookies);
}

const redirect = (location, cookiesToSet = []) => {
  const headers = new Headers({ Location: location, "Cache-Control": "no-store" });
  for (const value of cookiesToSet) headers.append("Set-Cookie", value);
  return new Response(null, { status: 302, headers });
};

const discordApi = (env, path, init = {}) => fetch(`https://discord.com/api/v10${path}`, {
  ...init,
  headers: { Authorization: `Bot ${env.DISCORD_BOT_TOKEN}`, "Content-Type": "application/json",
    "X-Audit-Log-Reason": "NASER membership sync", ...init.headers }
});

// Gives the member exactly one tier role (or none when tier is null).
// Includes retired Silver/Gold/Champion role env vars so an upgrade never leaves two plan roles on the member.
const TIER_ROLE_NAMES = () => [...new Set([...Object.keys(TIERS), "silver", "gold", "champion"])];
async function syncRoles(env, userId, tier) {
  for (const name of TIER_ROLE_NAMES()) {
    const roleId = env[tierEnv(name, "DISCORD_ROLE")];
    if (!roleId) continue;
    const response = await discordApi(env, `/guilds/${env.DISCORD_GUILD_ID}/members/${userId}/roles/${roleId}`,
      { method: name === tier ? "PUT" : "DELETE" });
    if (response.status === 404) return "not_in_server";
    if (!response.ok) throw new Error(`Discord ${response.status}`);
  }
  return "ok";
}

async function stripeApi(env, path, params, idempotencyKey, method = "POST") {
  const response = await fetch(`https://api.stripe.com/v1/${path}`, {
    method,
    headers: { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`, "Content-Type": "application/x-www-form-urlencoded",
      ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}) },
    ...(method === "POST" ? { body: new URLSearchParams(params) } : {})
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data?.error?.message || "Stripe error");
  return data;
}

async function verifyStripeSignature(header, raw, secret, now = Date.now()) {
  let timestamp = null;
  const signatures = [];
  for (const part of (header || "").split(",")) {
    const [key, value] = part.split("=");
    if (key === "t") timestamp = value;
    else if (key === "v1" && value) signatures.push(value);
  }
  if (!timestamp || !signatures.length || !(Math.abs(now / 1000 - Number(timestamp)) <= 300)) return false;
  const expected = await hmacHex(secret, `${timestamp}.${raw}`);
  return signatures.some((value) => safeEqual(value, expected));
}

const tierFromPrice = (env, priceId) => (priceId && priceId === membershipPrice(env) ? "membership" : null);
const grantedTier = (row) => (row && GRANTING.has(row.status) ? row.tier : null);

async function handleSubscriptionEvent(env, event) {
  const sub = event.data.object;
  const userId = sub.metadata?.discord_id;
  const tier = tierFromPrice(env, sub.items?.data?.[0]?.price?.id);
  if (!/^\d{15,25}$/.test(userId || "") || !tier) return;
  const periodEnd = (sub.current_period_end ?? sub.items?.data?.[0]?.current_period_end ?? 0) * 1000;
  await env.DB.prepare(`INSERT INTO memberships
    (discord_id, tier, status, stripe_customer_id, stripe_subscription_id, current_period_end, trial_used, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(discord_id) DO UPDATE SET tier = excluded.tier, status = excluded.status,
    stripe_customer_id = excluded.stripe_customer_id, stripe_subscription_id = excluded.stripe_subscription_id,
    current_period_end = excluded.current_period_end,
    trial_used = MAX(memberships.trial_used, excluded.trial_used), updated_at = excluded.updated_at
    WHERE excluded.updated_at >= memberships.updated_at AND (memberships.stripe_subscription_id = excluded.stripe_subscription_id
      OR memberships.status NOT IN ('trialing', 'active', 'past_due'))`)
    .bind(userId, tier, sub.status, String(sub.customer), sub.id, periodEnd, sub.trial_end ? 1 : 0, event.created * 1000).run();
  const row = await env.DB.prepare("SELECT * FROM memberships WHERE discord_id = ?").bind(userId).first();
  await syncRoles(env, userId, grantedTier(row));
  await applyReferralCredits(env, userId).catch(() => {});
}

async function membershipRoute(request, env, path) {
  const origin = siteOrigin(request, env);
  const json = (body, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
  const sameOrigin = () => request.headers.get("Origin") === origin;

  if (path === "/api/me") {
    if (request.method !== "GET") return json({ error: "Method not allowed" }, 405);
    const enabled = membershipReady(env);
    const providers = authProviders(env);
    const tiers = Object.fromEntries(Object.keys(TIERS).map((name) => [name, enabled && tierAvailable(env, name)]));
    const session = (enabled || anyAuthReady(env)) ? await sessionOf(request, env) : null;
    let membership = null;
    let plan = "free";
    if (session) {
      // planOf is the same source the Dashboard, public page and /api/profile use (owner/staff → Champion).
      try { plan = await planOf(env, session.uid); } catch { /* stay free if the lookup fails */ }
      if (isDiscordUid(session.uid)) {
        const row = await env.DB.prepare("SELECT tier, status, current_period_end AS periodEnd FROM memberships WHERE discord_id = ?").bind(session.uid).first();
        if (row && GRANTING.has(row.status)) membership = row;
      }
    }
    const access = session && isDiscordUid(session.uid)
      ? (isOwner(env, session.uid) ? "owner" : session.staff ? "staff" : null) : null;
    return json({
      enabled, providers, tiers,
      user: session ? { id: session.uid, name: session.name, provider: session.provider || "discord" } : null,
      membership, access, plan
    });
  }

  // Google / Facebook / Apple can sign people in without the full Discord+Stripe membership stack (App Store 4.8).
  const socialAuthPath = path.startsWith("/auth/google") || path.startsWith("/auth/facebook") || path.startsWith("/auth/apple");
  if (!membershipReady(env) && !socialAuthPath) return json({ error: "Memberships are not configured yet" }, 503);

  if (path === "/auth/discord" && request.method === "GET") {
    const state = crypto.randomUUID();
    const url = new URL("https://discord.com/oauth2/authorize");
    url.search = new URLSearchParams({ client_id: env.DISCORD_CLIENT_ID, response_type: "code", scope: "identify guilds.join",
      redirect_uri: `${origin}/auth/discord/callback`, state, prompt: "none" }).toString();
    return redirect(url.toString(), [setCookie("naser_oauth", state, 600), ...oauthNextCookies(request)]);
  }

  if (path === "/auth/discord/callback" && request.method === "GET") {
    const params = new URL(request.url).searchParams;
    const code = params.get("code");
    const state = params.get("state");
    const expected = readCookies(request).naser_oauth;
    const clear = setCookie("naser_oauth", "", 0);
    if (!code || !state || !expected || !safeEqual(state, expected)) return redirect(`${origin}/`, [clear]);
    const tokenResponse = await fetch("https://discord.com/api/v10/oauth2/token", {
      method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ client_id: env.DISCORD_CLIENT_ID, client_secret: env.DISCORD_CLIENT_SECRET,
        grant_type: "authorization_code", code, redirect_uri: `${origin}/auth/discord/callback` })
    });
    if (!tokenResponse.ok) return redirect(`${origin}/`, [clear]);
    const { access_token: accessToken } = await tokenResponse.json();
    const userResponse = await fetch("https://discord.com/api/v10/users/@me", { headers: { Authorization: `Bearer ${accessToken}` } });
    const user = userResponse.ok ? await userResponse.json() : null;
    if (!user || !isDiscordUid(user.id)) return redirect(`${origin}/`, [clear]);
    // Add the person to the NASER HQ server (no-op if already a member), then re-apply any paid role.
    await discordApi(env, `/guilds/${env.DISCORD_GUILD_ID}/members/${user.id}`,
      { method: "PUT", body: JSON.stringify({ access_token: accessToken }) }).catch(() => {});
    const row = await env.DB.prepare("SELECT * FROM memberships WHERE discord_id = ?").bind(user.id).first();
    if (row) await syncRoles(env, user.id, grantedTier(row)).catch(() => {});
    // Verifying with Discord re-reads the person's roles, so their badges (Owner, Admin, Staff, Member…) match the server.
    if (await env.DB.prepare("SELECT 1 AS one FROM profiles WHERE discord_id = ?").bind(user.id).first().catch(() => null)) {
      await syncProfileRoles(env, user.id, true).catch(() => {});
    }
    const staff = isOwner(env, user.id) || Boolean(await discordMember(env, user.id).then((info) => info.staff).catch(() => false));
    return redirect(oauthLanding(origin, request, staff), [
      clear, setCookie("naser_next", "", 0),
      setCookie("naser_session", await makeSession(env, { ...user, provider: "discord" }, staff), 7 * 86400)
    ]);
  }

  // Google / Facebook / Apple — App Store 4.8 equivalent login paths (same free profile access as Discord).
  if (path === "/auth/google" && request.method === "GET") {
    if (!googleReady(env)) return redirect(`${origin}/`);
    const state = crypto.randomUUID();
    const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    url.search = new URLSearchParams({
      client_id: env.GOOGLE_CLIENT_ID, response_type: "code", scope: "openid email profile",
      redirect_uri: `${origin}/auth/google/callback`, state, access_type: "online", prompt: "select_account"
    }).toString();
    return redirect(url.toString(), [setCookie("naser_oauth", state, 600), ...oauthNextCookies(request)]);
  }

  if (path === "/auth/google/callback" && request.method === "GET") {
    const params = new URL(request.url).searchParams;
    const expected = readCookies(request).naser_oauth;
    const clear = [setCookie("naser_oauth", "", 0)];
    if (!googleReady(env) || !params.get("code") || !params.get("state") || !expected || !safeEqual(params.get("state"), expected)) {
      return redirect(`${origin}/`, clear);
    }
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code: params.get("code"), client_id: env.GOOGLE_CLIENT_ID, client_secret: env.GOOGLE_CLIENT_SECRET,
        redirect_uri: `${origin}/auth/google/callback`, grant_type: "authorization_code"
      })
    });
    if (!tokenResponse.ok) return redirect(`${origin}/`, clear);
    const { access_token: accessToken } = await tokenResponse.json();
    const profileResponse = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
      headers: { Authorization: `Bearer ${accessToken}` }
    });
    const profile = profileResponse.ok ? await profileResponse.json() : null;
    if (!profile?.sub) return redirect(`${origin}/`, clear);
    return finishSocialLogin(env, request, origin, {
      provider: "google", subject: String(profile.sub),
      name: profile.name || profile.email || "Google member", email: profile.email || null
    }, clear);
  }

  if (path === "/auth/facebook" && request.method === "GET") {
    if (!facebookReady(env)) return redirect(`${origin}/`);
    const state = crypto.randomUUID();
    const url = new URL("https://www.facebook.com/v21.0/dialog/oauth");
    url.search = new URLSearchParams({
      client_id: facebookAppId(env), response_type: "code", scope: "public_profile,email",
      redirect_uri: `${origin}/auth/facebook/callback`, state
    }).toString();
    return redirect(url.toString(), [setCookie("naser_oauth", state, 600), ...oauthNextCookies(request)]);
  }

  if (path === "/auth/facebook/callback" && request.method === "GET") {
    const params = new URL(request.url).searchParams;
    const expected = readCookies(request).naser_oauth;
    const clear = [setCookie("naser_oauth", "", 0)];
    if (!facebookReady(env) || !params.get("code") || !params.get("state") || !expected || !safeEqual(params.get("state"), expected)) {
      return redirect(`${origin}/`, clear);
    }
    const tokenUrl = new URL("https://graph.facebook.com/v21.0/oauth/access_token");
    tokenUrl.search = new URLSearchParams({
      client_id: facebookAppId(env), client_secret: env.FACEBOOK_APP_SECRET,
      redirect_uri: `${origin}/auth/facebook/callback`, code: params.get("code")
    }).toString();
    const tokenResponse = await fetch(tokenUrl);
    if (!tokenResponse.ok) return redirect(`${origin}/`, clear);
    const { access_token: accessToken } = await tokenResponse.json();
    const profileResponse = await fetch(`https://graph.facebook.com/v21.0/me?fields=id,name,email&access_token=${encodeURIComponent(accessToken)}`);
    const profile = profileResponse.ok ? await profileResponse.json() : null;
    if (!profile?.id) return redirect(`${origin}/`, clear);
    return finishSocialLogin(env, request, origin, {
      provider: "facebook", subject: String(profile.id),
      name: profile.name || "Facebook member", email: profile.email || null
    }, clear);
  }

  if (path === "/auth/apple" && request.method === "GET") {
    if (!appleReady(env)) return redirect(`${origin}/`);
    const state = crypto.randomUUID();
    const url = new URL("https://appleid.apple.com/auth/authorize");
    url.search = new URLSearchParams({
      client_id: env.APPLE_CLIENT_ID, response_type: "code", response_mode: "form_post",
      scope: "name email", redirect_uri: `${origin}/auth/apple/callback`, state
    }).toString();
    return redirect(url.toString(), [setCookie("naser_oauth", state, 600), ...oauthNextCookies(request)]);
  }

  if (path === "/auth/apple/callback" && (request.method === "POST" || request.method === "GET")) {
    const expected = readCookies(request).naser_oauth;
    const clear = [setCookie("naser_oauth", "", 0)];
    let code = "", state = "", userJson = "";
    if (request.method === "POST") {
      const form = await request.formData().catch(() => null);
      code = String(form?.get("code") || "");
      state = String(form?.get("state") || "");
      userJson = String(form?.get("user") || "");
    } else {
      const params = new URL(request.url).searchParams;
      code = params.get("code") || "";
      state = params.get("state") || "";
    }
    if (!appleReady(env) || !code || !state || !expected || !safeEqual(state, expected)) {
      return redirect(`${origin}/`, clear);
    }
    let clientSecret;
    try { clientSecret = await appleClientSecret(env); } catch { return redirect(`${origin}/`, clear); }
    const tokenResponse = await fetch("https://appleid.apple.com/auth/token", {
      method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code, client_id: env.APPLE_CLIENT_ID, client_secret: clientSecret,
        grant_type: "authorization_code", redirect_uri: `${origin}/auth/apple/callback`
      })
    });
    if (!tokenResponse.ok) return redirect(`${origin}/`, clear);
    const tokens = await tokenResponse.json();
    const parts = String(tokens.id_token || "").split(".");
    if (parts.length < 2) return redirect(`${origin}/`, clear);
    let claims;
    try { claims = JSON.parse(b64uDecode(parts[1])); } catch { return redirect(`${origin}/`, clear); }
    if (!claims?.sub) return redirect(`${origin}/`, clear);
    let name = "Apple member";
    if (userJson) {
      try {
        const u = JSON.parse(userJson);
        const full = [u?.name?.firstName, u?.name?.lastName].filter(Boolean).join(" ").trim();
        if (full) name = full;
      } catch { /* Apple only sends the name once */ }
    }
    return finishSocialLogin(env, request, origin, {
      provider: "apple", subject: String(claims.sub),
      name, email: typeof claims.email === "string" ? claims.email : null
    }, clear);
  }

  if (path === "/api/membership/logout" && request.method === "POST") {
    if (!sameOrigin()) return json({ error: "Forbidden" }, 403);
    return new Response(null, { status: 204, headers: { "Set-Cookie": setCookie("naser_session", "", 0) } });
  }

  // V33.5: self-serve account deletion (App Store 5.1.1(v), Google Play account-deletion policy).
  // Cancels any live subscription first (so nobody is billed after deleting), then removes the member's data.
  // Payment records (memberships, sales, referrals) stay for tax and fraud rules, as the privacy policy says.
  if (path === "/api/account/delete") {
    if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
    if (!sameOrigin()) return json({ error: "Forbidden" }, 403);
    const session = await sessionOf(request, env);
    if (!session) return json({ error: "Sign in first" }, 401);
    const body = await boundedJson(request).catch(() => null);
    if (body?.confirm !== "DELETE") return json({ error: "Type DELETE to confirm." }, 400);
    if (isDiscordUid(session.uid) && isOwner(env, session.uid)) return json({ error: "The owner account can't be deleted here. Email support." }, 403);
    const member = isDiscordUid(session.uid)
      ? await env.DB.prepare("SELECT * FROM memberships WHERE discord_id = ?").bind(session.uid).first()
      : null;
    if (member?.stripe_subscription_id && env.STRIPE_SECRET_KEY && ["trialing", "active", "past_due", "unpaid", "incomplete"].includes(member.status)) {
      try {
        await stripeApi(env, `subscriptions/${encodeURIComponent(member.stripe_subscription_id)}`, {}, undefined, "DELETE");
      } catch (error) {
        // An already-cancelled subscription is fine; anything else stops here so nobody keeps paying for an account that is gone.
        if (!/no such subscription|already.*cancel/i.test(String(error?.message))) {
          return json({ error: "We couldn't cancel your subscription, so nothing was deleted. Try again, use Manage subscription, or email support." }, 502);
        }
      }
    }
    const page = await env.DB.prepare("SELECT uid FROM profiles WHERE discord_id = ?").bind(session.uid).first();
    const wallet = await env.DB.prepare("SELECT address FROM wallets WHERE discord_id = ?").bind(session.uid).first();
    const statements = [];
    if (page) {
      statements.push(env.DB.prepare("DELETE FROM profile_views WHERE uid = ?").bind(page.uid));
      statements.push(env.DB.prepare("DELETE FROM profile_clicks WHERE uid = ?").bind(page.uid));
    }
    if (wallet) statements.push(env.DB.prepare("DELETE FROM wallet_snapshots WHERE address = ?").bind(wallet.address));
    statements.push(env.DB.prepare("DELETE FROM profiles WHERE discord_id = ?").bind(session.uid));
    statements.push(env.DB.prepare("DELETE FROM wallets WHERE discord_id = ?").bind(session.uid));
    statements.push(env.DB.prepare("DELETE FROM staff_applications WHERE discord_id = ?").bind(session.uid));
    statements.push(env.DB.prepare("UPDATE reports SET reporter_id = 'deleted', reporter_name = '' WHERE reporter_id = ?").bind(session.uid));
    if (isAccountUid(session.uid)) {
      const accountId = Number(session.uid.slice(5));
      if (Number.isSafeInteger(accountId) && accountId > 0) {
        statements.push(env.DB.prepare("DELETE FROM auth_identities WHERE account_id = ?").bind(accountId));
        statements.push(env.DB.prepare("DELETE FROM auth_accounts WHERE id = ?").bind(accountId));
      }
    }
    await env.DB.batch(statements);
    if (isDiscordUid(session.uid)) await syncRoles(env, session.uid, null).catch(() => {});
    return new Response(null, { status: 204, headers: { "Cache-Control": "no-store", "Set-Cookie": setCookie("naser_session", "", 0) } });
  }

  if (path === "/api/membership/checkout" || path === "/api/membership/portal") {
    if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
    if (!sameOrigin()) return json({ error: "Forbidden" }, 403);
    const session = await sessionOf(request, env);
    if (!session) return json({ error: "Sign in with Discord first" }, 401);
    if (!isDiscordUid(session.uid)) return json({ error: "Link Discord (Sign in with Discord) to subscribe. Membership roles are Discord roles." }, 403);
    const row = await env.DB.prepare("SELECT * FROM memberships WHERE discord_id = ?").bind(session.uid).first();
    try {
      if (path === "/api/membership/portal") {
        if (!row?.stripe_customer_id) return json({ error: "No subscription to manage" }, 404);
        const portal = await stripeApi(env, "billing_portal/sessions", { customer: row.stripe_customer_id, return_url: `${origin}/dashboard` });
        return json({ url: portal.url });
      }
      const body = await boundedJson(request).catch(() => null);
      const tier = body?.tier;
      if (!Object.hasOwn(TIERS, tier) || !tierAvailable(env, tier)) return json({ error: "That plan is not available" }, 400);
      // Paid roles unlock premium channels, so buyers must already be verified members (same role as profiles).
      if (roleIds(env.PROFILE_REQUIRED_ROLE).length > 0) {
        let info;
        try { info = await discordMember(env, session.uid); } catch { return json({ error: "Couldn't check your Discord roles. Try again shortly." }, 502); }
        if (!info.eligible) {
          return json({ error: info.inServer ? "Get the Member role in NASER HQ before subscribing." : "Join NASER HQ on Discord and get the Member role before subscribing." }, 403);
        }
      }
      if (grantedTier(row)) return json({ error: "You already have a plan. Use Manage subscription to change it." }, 409);
      const params = {
        mode: "subscription", "line_items[0][price]": membershipPrice(env), "line_items[0][quantity]": "1",
        client_reference_id: session.uid, success_url: `${origin}/dashboard`, cancel_url: `${origin}/dashboard`,
        "subscription_data[metadata][discord_id]": session.uid, "subscription_data[metadata][tier]": tier,
        "metadata[discord_id]": session.uid,
        // FIRSTMONTH10 is applied for the customer. Stripe rejects allow_promotion_codes when discounts is set.
        "discounts[0][promotion_code]": membershipPromo(env)
      };
      if (row?.stripe_customer_id) params.customer = row.stripe_customer_id;
      if (env.STRIPE_AUTOMATIC_TAX === "true") params["automatic_tax[enabled]"] = "true";
      // v25 referrals: a first-time buyer who came through someone's invite link (cookie set by /i/<UID>).
      const refUid = Number(readCookies(request).naser_ref);
      if (!row && Number.isSafeInteger(refUid) && refUid > 0) {
        const ref = await env.DB.prepare("SELECT discord_id FROM profiles WHERE uid = ? AND hidden = 0 AND eligible = 1").bind(refUid).first().catch(() => null);
        if (ref && ref.discord_id !== session.uid) params["subscription_data[metadata][referrer_id]"] = ref.discord_id;
      }
      const checkout = await stripeApi(env, "checkout/sessions", params);
      return json({ url: checkout.url });
    } catch {
      return json({ error: "Could not reach the payment provider. Try again shortly." }, 502);
    }
  }

  if (path === "/api/stripe/webhook" && request.method === "POST") {
    if (Number(request.headers.get("Content-Length") || 0) > 1048576) return json({ error: "Too large" }, 413);
    const raw = await request.text();
    if (!(await verifyStripeSignature(request.headers.get("Stripe-Signature"), raw, env.STRIPE_WEBHOOK_SECRET))) {
      await securityEvent(env, "webhook-bad-signature", `A request to the Stripe webhook failed signature check (from ${request.headers.get("CF-Connecting-IP") || "unknown IP"}, country ${request.headers.get("CF-IPCountry") || "?"}). Someone may be probing the payment endpoint.`);
      return json({ error: "Bad signature" }, 400);
    }
    let event;
    try { event = JSON.parse(raw); } catch { return json({ error: "Bad payload" }, 400); }
    try {
      if (["customer.subscription.created", "customer.subscription.updated", "customer.subscription.deleted"].includes(event.type)) {
        await handleSubscriptionEvent(env, event);
      } else if (event.type === "invoice.paid") {
        await handleInvoicePaid(env, event);
      } else if (event.type === "charge.refunded") {
        await handleRefund(env, event);
      }
      return json({ received: true });
    } catch {
      return json({ error: "Retry" }, 500); // Stripe retries, and the handler is idempotent
    }
  }

  return json({ error: "Not found" }, 404);
}


/* ---------- Verified PnL: premium members prove a Solana wallet, the site tracks its real value ---------- */
const B58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
function base58Decode(value) {
  if (typeof value !== "string" || !/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(value)) return null;
  let n = 0n;
  for (const ch of value) n = n * 58n + BigInt(B58.indexOf(ch));
  const bytes = [];
  while (n > 0n) { bytes.unshift(Number(n & 255n)); n >>= 8n; }
  for (const ch of value) { if (ch !== "1") break; bytes.unshift(0); }
  return bytes.length === 32 ? new Uint8Array(bytes) : null;
}

async function verifyWalletSignature(address, message, signatureB64) {
  const publicKey = base58Decode(address);
  if (!publicKey || typeof message !== "string" || typeof signatureB64 !== "string" || signatureB64.length > 200) return false;
  try {
    const signature = Uint8Array.from(atob(signatureB64), (c) => c.charCodeAt(0));
    if (signature.length !== 64) return false;
    const key = await crypto.subtle.importKey("raw", publicKey, { name: "Ed25519" }, false, ["verify"]);
    return await crypto.subtle.verify("Ed25519", key, signature, encoder.encode(message));
  } catch {
    return false;
  }
}

const WSOL = "So11111111111111111111111111111111111111112";
const STABLES = new Set(["EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v", "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB"]);
const TOKEN_PROGRAMS = ["TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA", "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb"];
const MIN_LIQUIDITY = 1000; // ignore airdropped spam tokens with no real market

async function solanaRpc(env, method, params) {
  const response = await fetch(env.SOLANA_RPC_URL || "https://api.mainnet-beta.solana.com", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params })
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data || data.error) throw new Error(`Solana RPC ${method} failed`);
  return data.result;
}

// Prices every token in the wallet (DexScreener, deepest pool) and returns USD value + 24h move.
async function valueWallet(env, address) {
  const [balance, ...tokenLists] = await Promise.all([
    solanaRpc(env, "getBalance", [address, { commitment: "confirmed" }]),
    ...TOKEN_PROGRAMS.map((programId) => solanaRpc(env, "getTokenAccountsByOwner",
      [address, { programId }, { encoding: "jsonParsed", commitment: "confirmed" }]))
  ]);
  const amounts = new Map([[WSOL, Number(balance?.value || 0) / 1e9]]);
  for (const list of tokenLists) for (const account of list?.value || []) {
    const info = account?.account?.data?.parsed?.info;
    const amount = Number(info?.tokenAmount?.uiAmount || 0);
    if (info?.mint && amount > 0) amounts.set(info.mint, (amounts.get(info.mint) || 0) + amount);
  }
  const mints = [...amounts.keys()].filter((mint) => !STABLES.has(mint)).slice(0, 90);
  const best = new Map();
  for (let i = 0; i < mints.length; i += 30) {
    const response = await fetch(`https://api.dexscreener.com/tokens/v1/solana/${mints.slice(i, i + 30).join(",")}`,
      { headers: { Accept: "application/json", "User-Agent": "Naser-Panels/3.0" } });
    const pairs = response.ok ? await response.json().catch(() => []) : [];
    for (const pair of Array.isArray(pairs) ? pairs : []) {
      const mint = pair?.baseToken?.address;
      const liquidity = Number(pair?.liquidity?.usd || 0);
      if (!amounts.has(mint) || liquidity < MIN_LIQUIDITY || !(Number(pair.priceUsd) > 0)) continue;
      if ((best.get(mint)?.liquidity || 0) < liquidity) best.set(mint, { liquidity, price: Number(pair.priceUsd),
        change: Number(pair.priceChange?.h24 || 0), symbol: String(pair.baseToken.symbol || "?").slice(0, 14) });
    }
  }
  const holdings = [];
  for (const [mint, amount] of amounts) {
    const quote = STABLES.has(mint) ? { price: 1, change: 0, symbol: mint.startsWith("EPj") ? "USDC" : "USDT" } : best.get(mint);
    if (!quote) continue;
    const usd = amount * quote.price;
    if (usd < 0.01) continue;
    holdings.push({ mint, symbol: mint === WSOL ? "SOL" : quote.symbol, usd, change24h: quote.change });
  }
  holdings.sort((a, b) => b.usd - a.usd);
  const usd = holdings.reduce((sum, h) => sum + h.usd, 0);
  // what these holdings were worth 24h ago, from each token's own 24h price move
  const usd24hAgo = holdings.reduce((sum, h) => sum + h.usd / (1 + h.change24h / 100), 0);
  return { usd, usd24hAgo, holdings };
}

const dayOf = (time) => new Date(time).toISOString().slice(0, 10);
const change = (now, then) => (then === null || then === undefined ? null
  : { usd: now - then, pct: then > 0 ? ((now - then) / then) * 100 : null });

// Pure so it can be tested: PnL for each period from the current value and daily opening snapshots.
function pnlFromSnapshots(now, value, snapshots) {
  const today = dayOf(now);
  const since = (days) => snapshots.find((s) => s.day >= dayOf(now - days * 86400000) && s.day < today);
  const first = snapshots.find((s) => s.day < today);
  return {
    today: change(value.usd, value.usd24hAgo),
    d7: change(value.usd, since(7)?.usd),
    d30: change(value.usd, since(30)?.usd),
    all: change(value.usd, first?.usd),
    trackedSince: snapshots[0]?.day ?? today
  };
}

async function walletStats(env, address, ctx) {
  const cache = globalThis.caches?.default;
  const key = new Request(`https://naser.trade/__wallet/${address}`);
  const hit = await cache?.match(key);
  if (hit) return hit.json();
  const now = Date.now();
  const value = await valueWallet(env, address);
  await env.DB.prepare("INSERT OR IGNORE INTO wallet_snapshots (address, day, usd) VALUES (?, ?, ?)")
    .bind(address, dayOf(now), value.usd).run();
  const { results } = await env.DB.prepare(
    "SELECT day, usd FROM wallet_snapshots WHERE address = ? ORDER BY day ASC LIMIT 400").bind(address).all();
  const stats = {
    address, usd: value.usd, pnl: pnlFromSnapshots(now, value, results || []), updatedAt: now,
    tokens: value.holdings.length,
    holdings: value.holdings.slice(0, 5).map(({ symbol, usd, change24h }) => ({ symbol, usd, change24h }))
  };
  const response = Response.json(stats, { headers: { "Cache-Control": "max-age=60" } });
  if (cache && ctx?.waitUntil) ctx.waitUntil(cache.put(key, response.clone()));
  else if (cache) await cache.put(key, response.clone());
  return stats;
}

async function premiumTier(env, uid) {
  if ((env.OWNER_DISCORD_IDS || "").split(",").map((s) => s.trim()).includes(uid)) return "owner";
  const row = await env.DB.prepare("SELECT tier, status FROM memberships WHERE discord_id = ?").bind(uid).first();
  return grantedTier(row) ?? (await staffFromProfile(env, uid) ? "staff" : null);
}

// Staff perks (Champion-level page, Verified PnL) come from the roles cached on the person's profile, so
// page views never call Discord. Dashboard actions use staffLevel, which checks Discord live.
async function staffFromProfile(env, discordId) {
  const row = await env.DB.prepare("SELECT roles FROM profiles WHERE discord_id = ? AND eligible = 1").bind(discordId).first().catch(() => null);
  try { return JSON.parse(row?.roles || "[]").some((role) => role.staff === true); } catch { return false; }
}

async function staffLevel(env, discordId) {
  if (isOwner(env, discordId)) return "owner";
  if (!env.DISCORD_BOT_TOKEN || !env.DISCORD_GUILD_ID) return null;
  try { return (await discordMember(env, discordId)).staff ? "staff" : null; } catch { return null; }
}

/* ---------- Profits database (sales linked to memberships + sponsors; owner only) ---------- */
const PLAN_BY_AMOUNT = { 10000: "pro-annual" };
const SALE_PLANS = ["pro-annual", "premium-monthly", "silver", "gold", "champion", "membership"];

async function costSettings(env) {
  const row = await env.DB.prepare("SELECT fee_bps AS feeBps, fee_fixed_cents AS feeFixed, other_cost_cents AS other FROM cost_settings WHERE id = 1").first();
  return row ?? { feeBps: 290, feeFixed: 30, other: 0 };
}

// Idempotent: the sale id is the Stripe invoice id, so a retried webhook cannot double count.
async function recordSale(env, sale) {
  const c = await costSettings(env);
  const fee = sale.feeCents ?? Math.round(sale.grossCents * c.feeBps / 10000) + c.feeFixed;
  const cost = sale.costCents ?? c.other;
  await env.DB.prepare(`INSERT OR IGNORE INTO sales
    (id, plan, sponsor_id, discord_id, stripe_customer_id, gross_cents, fee_cents, cost_cents, refunded, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?)`)
    .bind(sale.id, sale.plan, sale.sponsorId ?? null, sale.discordId ?? null, sale.customer ?? null,
      sale.grossCents, fee, cost, sale.createdAt ?? Date.now()).run();
}

// ---- v25 referrals: $10 credit per invited friend who pays their first real bill ----
const REFERRAL_CENTS = 1000;
async function applyReferralCredits(env, referrerId) {
  const member = await env.DB.prepare("SELECT stripe_customer_id FROM memberships WHERE discord_id = ?").bind(referrerId).first();
  const customer = member?.stripe_customer_id;
  if (!customer) return 0; // stays "earned" until the inviter has a Stripe customer, then applies on their next subscription event
  const { results } = await env.DB.prepare("SELECT referred_id, amount_cents FROM referrals WHERE referrer_id = ? AND status = 'earned'").bind(referrerId).all();
  let applied = 0;
  for (const r of results || []) {
    // A negative customer balance is a credit: Stripe takes it off the inviter's next invoice automatically.
    await stripeApi(env, `customers/${encodeURIComponent(customer)}/balance_transactions`, {
      amount: String(-r.amount_cents), currency: "usd", description: "NASER referral credit: a friend you invited subscribed",
      "metadata[referred_id]": r.referred_id, "metadata[type]": "naser_referral"
    }, `naser-referral-${r.referred_id}`);
    await env.DB.prepare("UPDATE referrals SET status = 'credited', credited_at = ? WHERE referred_id = ? AND status = 'earned'").bind(Date.now(), r.referred_id).run();
    applied++;
  }
  return applied;
}
async function recordReferral(env, inv, discordId, meta) {
  const referrerId = /^[0-9]{15,25}$/.test(meta.referrer_id || "") ? meta.referrer_id : null;
  if (!referrerId || !discordId || referrerId === discordId) return;
  // One credit per invited person, ever: referred_id is the primary key.
  await env.DB.prepare("INSERT OR IGNORE INTO referrals (referred_id, referrer_id, invoice_id, amount_cents, created_at) VALUES (?, ?, ?, ?, ?)")
    .bind(discordId, referrerId, String(inv.id), REFERRAL_CENTS, Date.now()).run();
  await applyReferralCredits(env, referrerId);
}

async function handleInvoicePaid(env, event) {
  const inv = event.data.object;
  const gross = Number(inv.amount_paid || 0);
  if (!(gross > 0)) return; // free-trial invoices are not sales
  const line = inv.lines?.data?.[0];
  const price = line?.price?.id ?? line?.pricing?.price_details?.price;
  const plan = tierFromPrice(env, price) ?? PLAN_BY_AMOUNT[gross] ?? null;
  if (!plan) return;
  const meta = inv.subscription_details?.metadata ?? line?.metadata ?? inv.metadata ?? {};
  const discordId = /^\d{15,25}$/.test(meta.discord_id || "") ? meta.discord_id : null;
  const member = discordId ? await env.DB.prepare("SELECT discord_id FROM memberships WHERE discord_id = ?").bind(discordId).first() : null;
  const sponsor = idValid(meta.sponsor_id) ? await env.DB.prepare("SELECT id FROM sponsors WHERE id = ?").bind(meta.sponsor_id).first() : null;
  await recordSale(env, { id: inv.id, plan, grossCents: gross, customer: String(inv.customer ?? ""),
    discordId: member?.discord_id ?? null, sponsorId: sponsor?.id ?? null, createdAt: (event.created ?? 0) * 1000 || Date.now() });
  await recordReferral(env, inv, discordId, meta);
}

async function handleRefund(env, event) {
  const ch = event.data.object;
  if (!ch.invoice) return;
  await env.DB.prepare("UPDATE sales SET refunded = 1 WHERE id = ?").bind(String(ch.invoice)).run();
  // A refunded first bill before the credit was applied earns nothing.
  await env.DB.prepare("UPDATE referrals SET status = 'void' WHERE invoice_id = ? AND status = 'earned'").bind(String(ch.invoice)).run().catch(() => {});
}

async function profitsRoute(request, env, path, origin) {
  if (path === "/api/staff/profits") {
    if (request.method !== "GET") return json({ error: "Method not allowed" }, 405);
    const [total, byPlan, recent, costs] = await Promise.all([
      env.DB.prepare("SELECT * FROM profit_total").first(),
      env.DB.prepare("SELECT * FROM profit_by_plan").all(),
      env.DB.prepare("SELECT * FROM sales_detail ORDER BY created_at DESC LIMIT 25").all(),
      costSettings(env)
    ]);
    return json({ total, byPlan: byPlan.results, recent: recent.results, costs });
  }
  if (request.headers.get("Origin") !== origin) return json({ error: "Forbidden" }, 403);
  const i = await boundedJson(request).catch(() => null);
  if (path === "/api/staff/costs" && request.method === "PUT") {
    const bps = Math.round(Number(i?.feePct) * 100), fixed = Math.round(Number(i?.feeFixed) * 100), other = Math.round(Number(i?.other) * 100);
    if (![bps, fixed, other].every((n) => Number.isInteger(n) && n >= 0 && n <= 100000)) return json({ error: "Invalid costs" }, 400);
    await env.DB.prepare("UPDATE cost_settings SET fee_bps = ?, fee_fixed_cents = ?, other_cost_cents = ?, updated_at = ? WHERE id = 1")
      .bind(bps, fixed, other, Date.now()).run();
    return json({ ok: true });
  }
  if (path === "/api/staff/sale" && request.method === "POST") {
    if (!i || !SALE_PLANS.includes(i.plan) || !Number.isInteger(i.grossCents) || i.grossCents <= 0 || i.grossCents > 10000000) return json({ error: "Invalid sale" }, 400);
    const m = /^\d{15,25}$/.test(i.discordId || "") ? await env.DB.prepare("SELECT discord_id FROM memberships WHERE discord_id = ?").bind(i.discordId).first() : null;
    await recordSale(env, { id: "manual-" + crypto.randomUUID(), plan: i.plan, grossCents: i.grossCents, discordId: m?.discord_id ?? null });
    return json({ ok: true });
  }
  return json({ error: "Not found" }, 404);
}

/* ---------- Global announcements: staff post, one per hour, fixed footer ---------- */
const ANNOUNCE_FOOTER = "Visit https://naser.trade\n\u00A9 2026 NASER\u00AE | Independent Digital Development";
const ANNOUNCE_COOLDOWN = 3600000;
const ANNOUNCE_VISIBLE = 7 * 86400000;
const ANNOUNCE_MAX = 1500;

async function readAnnouncement(env) {
  const row = await env.DB.prepare("SELECT body, created_at AS createdAt FROM announcements WHERE created_at > ? ORDER BY created_at DESC LIMIT 1")
    .bind(Date.now() - ANNOUNCE_VISIBLE).first();
  return json({ announcement: row ?? null }, 200, "public, max-age=15, s-maxage=30");
}

// v4: public history for the Updates hub on the homepage and the guide (newest first, last 90 days).
const ANNOUNCE_HISTORY = 10;
const ANNOUNCE_HISTORY_DAYS = 90 * 86400000;
async function readAnnouncements(env) {
  const { results } = await env.DB.prepare("SELECT body, created_at AS createdAt FROM announcements WHERE created_at > ? ORDER BY created_at DESC LIMIT ?")
    .bind(Date.now() - ANNOUNCE_HISTORY_DAYS, ANNOUNCE_HISTORY).all();
  return json({ announcements: results ?? [] }, 200, "public, max-age=30, s-maxage=60");
}

// v25: post a site announcement to the NASER HQ Discord announcements channel through the site's bot.
// Only the owner may ping @everyone; otherwise mentions are switched off. Discord messages max out at 2000 characters.
async function postAnnouncementToDiscord(env, body, ping) {
  const channel = env.ANNOUNCE_DISCORD_CHANNEL_ID;
  if (!/^[0-9]{15,25}$/.test(channel || "") || !env.DISCORD_BOT_TOKEN) return { ok: false, error: "Discord announcements channel is not set up" };
  const content = ((ping ? "@everyone\n" : "") + body).slice(0, 2000);
  const response = await discordApi(env, `/channels/${channel}/messages`, { method: "POST",
    body: JSON.stringify({ content, allowed_mentions: { parse: ping ? ["everyone"] : [] }, flags: 4 }) }).catch(() => null);
  if (!response?.ok) {
    const why = response ? (response.status === 403 ? "the bot can't post there (give it View Channel, Send Messages and Mention Everyone)" : `Discord said ${response.status}`) : "Discord could not be reached";
    return { ok: false, error: `Not posted to Discord: ${why}.` };
  }
  return { ok: true };
}

async function announceRoute(request, env, path, session, origin, level) {
  if (path === "/api/staff/announcement/share") {
    // Owner only: send the banner that is live now to Discord, once.
    if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
    if (request.headers.get("Origin") !== origin) return json({ error: "Forbidden" }, 403);
    if (level !== "owner") return json({ error: "Sharing to Discord is owner only" }, 403);
    const input = await boundedJson(request).catch(() => ({}));
    const row = await env.DB.prepare("SELECT id, body, discord_posted_at AS posted FROM announcements WHERE created_at > ? ORDER BY created_at DESC LIMIT 1")
      .bind(Date.now() - ANNOUNCE_VISIBLE).first();
    if (!row) return json({ error: "There is no live announcement to share." }, 404);
    if (row.posted) return json({ error: "This announcement is already on Discord." }, 409);
    // Claim it first so a double click can't post twice; release the claim if Discord refuses.
    const claim = await env.DB.prepare("UPDATE announcements SET discord_posted_at = ? WHERE id = ? AND discord_posted_at = 0").bind(Date.now(), row.id).run();
    if (!claim.meta?.changes) return json({ error: "This announcement is already on Discord." }, 409);
    const sent = await postAnnouncementToDiscord(env, row.body, input?.ping === true);
    if (!sent.ok) {
      await env.DB.prepare("UPDATE announcements SET discord_posted_at = 0 WHERE id = ?").bind(row.id).run();
      return json({ error: sent.error }, 502);
    }
    return json({ ok: true });
  }
  const last = await env.DB.prepare("SELECT MAX(created_at) AS at FROM announcements").first();
  const nextAllowedAt = last?.at ? last.at + ANNOUNCE_COOLDOWN : 0;
  if (request.method === "GET") return json({ footer: ANNOUNCE_FOOTER, nextAllowedAt, max: ANNOUNCE_MAX });
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
  if (request.headers.get("Origin") !== origin) return json({ error: "Forbidden" }, 403);
  const input = await boundedJson(request).catch(() => null);
  if (!input || typeof input.message !== "string") return json({ error: "Invalid message" }, 400);
  const message = input.message.replace(/\r\n?/g, "\n").trim();
  // The footer is mandatory: a message that does not end with it is not posted.
  if (!message.endsWith(ANNOUNCE_FOOTER) || message.length === ANNOUNCE_FOOTER.length || message.length > ANNOUNCE_MAX) {
    return json({ error: `Message must end with the required footer and be under ${ANNOUNCE_MAX} characters.` }, 400);
  }
  const now = Date.now();
  // One atomic statement: inserts only if nothing was posted in the last hour, so two staff can't both post.
  const result = await env.DB.prepare(`INSERT INTO announcements (id, body, author_id, author_name, created_at)
    SELECT ?, ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM announcements WHERE created_at > ?)`)
    .bind(crypto.randomUUID(), message, session.uid, session.name, now, now - ANNOUNCE_COOLDOWN).run();
  if (!result.meta?.changes) {
    const again = await env.DB.prepare("SELECT MAX(created_at) AS at FROM announcements").first();
    return json({ error: "Only one announcement per hour.", nextAllowedAt: (again?.at ?? now) + ANNOUNCE_COOLDOWN }, 429);
  }
  // v25: optionally also post it to the Discord announcements channel (ping @everyone: owner only).
  let discord = null;
  if (input.discord === true) {
    discord = await postAnnouncementToDiscord(env, message, input.ping === true && level === "owner");
    if (discord.ok) await env.DB.prepare("UPDATE announcements SET discord_posted_at = ? WHERE created_at = ? AND author_id = ?").bind(now, now, session.uid).run().catch(() => {});
  }
  return json({ ok: true, nextAllowedAt: now + ANNOUNCE_COOLDOWN, discord });
}

/* ---------- Staff dashboard: Naser (owner) and @Staff roles ---------- */
async function staffRoute(request, env, path) {
  const origin = siteOrigin(request, env);
  const session = await sessionOf(request, env);
  if (!session) return json({ error: "Sign in with Discord first" }, 401);
  const level = await staffLevel(env, session.uid);
  if (!level) return json({ error: "Staff only. Ask Naser for a staff role in NASER HQ." }, 403);

  if (path === "/api/staff/overview" && request.method === "GET") {
    const count = async (sql, ...args) => (await env.DB.prepare(sql).bind(...args).first().catch(() => null))?.n ?? 0;
    const tiers = {};
    for (const tier of Object.keys(TIERS)) tiers[tier] = await count("SELECT COUNT(*) AS n FROM memberships WHERE tier = ? AND status IN ('trialing','active','past_due')", tier);
    const { results } = await env.DB.prepare(`SELECT uid, handle, display_name AS displayName, hidden, eligible, created_at AS createdAt
      FROM profiles ORDER BY uid DESC LIMIT 30`).all().catch(() => ({ results: [] }));
    return json({
      level, name: session.name,
      stats: {
        profiles: await count("SELECT COUNT(*) AS n FROM profiles"),
        hidden: await count("SELECT COUNT(*) AS n FROM profiles WHERE hidden = 1"),
        waiting: await count("SELECT COUNT(*) AS n FROM profiles WHERE eligible = 0"),
        trials: await count("SELECT COUNT(*) AS n FROM memberships WHERE status = 'trialing'"),
        members: tiers
      },
      recent: (results || []).map((row) => ({ ...row, hidden: Boolean(row.hidden), eligible: Boolean(row.eligible) }))
    });
  }

  if (path === "/api/staff/profile" && request.method === "POST") {
    if (request.headers.get("Origin") !== origin) return json({ error: "Forbidden" }, 403);
    const item = await boundedJson(request).catch(() => null);
    const handle = typeof item?.handle === "string" ? item.handle.trim().toLowerCase() : "";
    if (!HANDLE.test(handle) || typeof item.hidden !== "boolean") return json({ error: "Give a page name and hidden true or false" }, 400);
    const target = await env.DB.prepare("SELECT discord_id FROM profiles WHERE handle = ?").bind(handle).first();
    if (!target) return json({ error: `No page called ${handle}` }, 404);
    // Staff can't hide the owner's page or another staff member's page; only Naser can.
    if (level !== "owner" && (isOwner(env, target.discord_id) || await staffFromProfile(env, target.discord_id))) {
      return json({ error: "Only Naser can hide a staff or owner page" }, 403);
    }
    await env.DB.prepare("UPDATE profiles SET hidden = ? WHERE handle = ?").bind(Number(item.hidden), handle).run();
    return json({ ok: true, handle, hidden: item.hidden });
  }
  // V30.5: reports queue. "hide" hides the page (same rules as the Hide button) and closes every open report on it.
  if (path === "/api/staff/reports" && request.method === "GET") {
    const { results } = await env.DB.prepare(`SELECT r.id, r.handle, r.reason, r.details, r.evidence_url AS evidence, r.reporter_name AS reporter,
      r.created_at AS createdAt, p.hidden, p.display_name AS displayName,
      (SELECT COUNT(*) FROM reports o WHERE o.handle = r.handle AND o.status = 'open') AS openOnPage
      FROM reports r LEFT JOIN profiles p ON p.handle = r.handle WHERE r.status = 'open' ORDER BY r.created_at DESC LIMIT 50`).all();
    return json({ reports: results || [] });
  }
  if (path === "/api/staff/reports" && request.method === "POST") {
    if (request.headers.get("Origin") !== origin) return json({ error: "Forbidden" }, 403);
    const item = await boundedJson(request).catch(() => null);
    const action = item?.action;
    if (typeof item?.id !== "string" || !/^[0-9a-f-]{36}$/.test(item.id) || !["hide", "dismiss"].includes(action)) return json({ error: "Give a report id and hide or dismiss" }, 400);
    const report = await env.DB.prepare("SELECT handle, status FROM reports WHERE id = ?").bind(item.id).first();
    if (!report) return json({ error: "No such report" }, 404);
    if (report.status !== "open") return json({ error: "This report is already closed" }, 409);
    const now = Date.now();
    if (action === "hide") {
      const target = await env.DB.prepare("SELECT discord_id FROM profiles WHERE handle = ?").bind(report.handle).first();
      if (target) {
        if (level !== "owner" && (isOwner(env, target.discord_id) || await staffFromProfile(env, target.discord_id))) {
          return json({ error: "Only Naser can hide a staff or owner page" }, 403);
        }
        await env.DB.prepare("UPDATE profiles SET hidden = 1 WHERE handle = ?").bind(report.handle).run();
      }
      await env.DB.prepare("UPDATE reports SET status = 'hidden', resolved_at = ?, resolved_by = ? WHERE handle = ? AND status = 'open'")
        .bind(now, session.name, report.handle).run();
    } else {
      await env.DB.prepare("UPDATE reports SET status = 'dismissed', resolved_at = ?, resolved_by = ? WHERE id = ?").bind(now, session.name, item.id).run();
    }
    return json({ ok: true, action, handle: report.handle });
  }
  if (path === "/api/staff/profits" || path === "/api/staff/costs" || path === "/api/staff/sale") {
    if (level !== "owner") return json({ error: "Profits are owner only" }, 403);
    return profitsRoute(request, env, path, origin);
  }
  if (path === "/api/staff/announcement" || path === "/api/staff/announcement/share") return announceRoute(request, env, path, session, origin, level);
  if (path === "/api/staff/applications") return staffApplicationsRoute(request, env, level, session, origin);
  return json({ error: "Not found" }, 404);
}

async function walletRoute(request, env, path, ctx) {
  const origin = siteOrigin(request, env);
  const json = (body, status = 200, cache = "no-store") => Response.json(body, { status, headers: { "Cache-Control": cache, "X-Content-Type-Options": "nosniff" } });
  if (!env.DB || !env.SESSION_SECRET) return json({ error: "Verified PnL is not set up yet" }, 503);

  // Public verified card: only for a wallet linked by a member who is still premium.
  if (path === "/api/wallet/public" && request.method === "GET") {
    const address = new URL(request.url).searchParams.get("address") || "";
    if (!base58Decode(address)) return json({ error: "Bad address" }, 400);
    const row = await env.DB.prepare("SELECT discord_id, name FROM wallets WHERE address = ?").bind(address).first();
    if (!row || !(await premiumTier(env, row.discord_id))) return json({ error: "Not a verified member wallet" }, 404);
    return json({ name: row.name, ...(await walletStats(env, address, ctx)) }, 200, "public, max-age=60");
  }

  const session = await sessionOf(request, env);
  if (!session) return json({ error: "Sign in with Discord first" }, 401);
  const tier = await premiumTier(env, session.uid);

  if (path === "/api/wallet/me" && request.method === "GET") {
    const row = await env.DB.prepare("SELECT address FROM wallets WHERE discord_id = ?").bind(session.uid).first();
    if (!tier || !row) return json({ premium: Boolean(tier), name: session.name, wallet: null });
    return json({ premium: true, name: session.name, wallet: await walletStats(env, row.address, ctx) });
  }
  if (!tier) return json({ error: "Verified PnL is for premium members" }, 403);

  if (path === "/api/wallet/challenge" && request.method === "GET") {
    const message = `Link this wallet to naser.trade\nDiscord user: ${session.uid}\nIssued: ${new Date().toISOString()}\nCode: ${crypto.randomUUID()}`;
    return json({ message, token: await hmacHex(env.SESSION_SECRET, `wallet|${message}`) });
  }

  if (path === "/api/wallet/link") {
    if (request.headers.get("Origin") !== origin) return json({ error: "Bad origin" }, 403);
    if (request.method === "DELETE") {
      await env.DB.prepare("DELETE FROM wallets WHERE discord_id = ?").bind(session.uid).run();
      return json({ ok: true });
    }
    if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
    const body = await boundedJson(request).catch(() => null);
    const { address, message, token, signature } = body || {};
    if (typeof message !== "string" || message.length > 300 || typeof token !== "string") return json({ error: "Bad request" }, 400);
    if (!safeEqual(token, await hmacHex(env.SESSION_SECRET, `wallet|${message}`))) return json({ error: "Expired, try again" }, 400);
    const issued = Date.parse(message.match(/\nIssued: (\S+)\n/)?.[1] || "");
    if (!message.includes(`\nDiscord user: ${session.uid}\n`) || !(Date.now() - issued < 600000)) return json({ error: "Expired, try again" }, 400);
    if (!(await verifyWalletSignature(address, message, signature))) return json({ error: "Signature did not match that wallet" }, 400);
    await env.DB.batch([
      env.DB.prepare("DELETE FROM wallets WHERE address = ? AND discord_id != ?").bind(address, session.uid),
      env.DB.prepare(`INSERT INTO wallets (discord_id, address, name, linked_at) VALUES (?, ?, ?, ?)
        ON CONFLICT(discord_id) DO UPDATE SET address = excluded.address, name = excluded.name, linked_at = excluded.linked_at`)
        .bind(session.uid, address, session.name, Date.now())
    ]);
    return json({ ok: true, wallet: await walletStats(env, address, ctx) });
  }
  return json({ error: "Not found" }, 404);
}

// Daily cron (if the host runs it): record an opening balance for every linked member wallet.
async function snapshotAllWallets(env) {
  if (!env.DB) return;
  const { results } = await env.DB.prepare("SELECT discord_id, address FROM wallets").all();
  for (const row of results || []) {
    if (!(await premiumTier(env, row.discord_id))) continue;
    try { await walletStats(env, row.address); } catch { /* try again tomorrow */ }
  }
}


const isOwner = (env, id) => roleIds(`${env.OWNER_DISCORD_IDS || ""},${env.OWNER_DISCORD_ID || ""}`).includes(id);

/* ---------- Profiles: naser.trade/u/<handle> with socials, game IDs, Discord roles and tier perks ---------- */
// Links are stored as {platform, value}; the URL is always built here from a fixed template,
// so a profile can never carry a javascript: or look-alike link (except "website", which must be https).
const PLATFORMS = {
  x: { name: "X", re: /^[A-Za-z0-9_]{1,15}$/, url: (h) => `https://x.com/${h}` },
  tiktok: { name: "TikTok", re: /^[A-Za-z0-9_.]{2,24}$/, url: (h) => `https://www.tiktok.com/@${h}` },
  instagram: { name: "Instagram", re: /^[A-Za-z0-9_.]{1,30}$/, url: (h) => `https://www.instagram.com/${h}/` },
  youtube: { name: "YouTube", re: /^[A-Za-z0-9_.-]{3,30}$/, url: (h) => `https://www.youtube.com/@${h}` },
  twitch: { name: "Twitch", re: /^[A-Za-z0-9_]{3,25}$/, url: (h) => `https://www.twitch.tv/${h}` },
  kick: { name: "Kick", re: /^[A-Za-z0-9_]{3,25}$/, url: (h) => `https://kick.com/${h}` },
  discord: { name: "Discord", re: /^[a-z0-9_.]{2,32}$/, url: null },
  github: { name: "GitHub", re: /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/, url: (h) => `https://github.com/${h}` },
  telegram: { name: "Telegram", re: /^[A-Za-z0-9_]{5,32}$/, url: (h) => `https://t.me/${h}` },
  reddit: { name: "Reddit", re: /^[A-Za-z0-9_-]{3,20}$/, url: (h) => `https://www.reddit.com/user/${h}` },
  snapchat: { name: "Snapchat", re: /^[A-Za-z0-9._-]{3,15}$/, url: (h) => `https://www.snapchat.com/add/${h}` },
  spotify: { name: "Spotify", re: /^[A-Za-z0-9._-]{1,40}$/, url: (h) => `https://open.spotify.com/user/${h}` },
  soundcloud: { name: "SoundCloud", re: /^[A-Za-z0-9_-]{3,25}$/, url: (h) => `https://soundcloud.com/${h}` },
  steam: { name: "Steam", re: /^[A-Za-z0-9_-]{2,32}$/, url: (h) => `https://steamcommunity.com/id/${h}` },
  roblox: { name: "Roblox", re: /^\d{1,20}$/, url: (h) => `https://www.roblox.com/users/${h}/profile` },
  website: { name: "Website", re: null, url: (h) => h }
};
const HANDLE = /^[a-z0-9_]{3,20}$/;
const LEGAL_PAGE_PATHS = new Set(["/privacy", "/terms", "/refunds", "/disclosures"]);
const RESERVED = new Set(["admin", "administrator", "api", "auth", "help", "mod", "moderator", "naser", "naserhq",
  "naser_hq", "official", "owner", "root", "staff", "support", "system", "team"]);
const MAX_WEBSITES = 3;
// What each plan unlocks on a profile page. Paid perks switch off (but are kept) if the plan lapses.
const PERKS = {
  free: { links: 6, ids: 3, minHandle: 5, avatar: false, accent: false, banner: false, views: false, wall: false, pin: false },
  silver: { links: 16, ids: 8, minHandle: 5, avatar: true, accent: true, banner: false, views: false, wall: false, pin: false },
  gold: { links: 16, ids: 8, minHandle: 3, avatar: true, accent: true, banner: true, views: true, wall: true, pin: false },
  champion: { links: 16, ids: 8, minHandle: 3, avatar: true, accent: true, banner: true, views: true, wall: true, pin: true },
  membership: { links: 16, ids: 8, minHandle: 3, avatar: true, accent: true, banner: true, views: true, wall: true, pin: true }
};
// V30.5: page media perks. Custom background (image or video) is Silver and up; music is Gold and up.
// The single paid membership includes the same page perks as Champion.
for (const [name, perks] of Object.entries(PERKS)) { perks.background = name !== "free"; perks.music = name === "gold" || name === "champion" || name === "membership"; }
const MEDIA_URL = /^https:\/\/[^\s"'<>()\\]{4,300}$/;
// Background: a direct https link to an image or a video file. Returns { kind, url } or null.
function backgroundOf(value) {
  if (typeof value !== "string" || !MEDIA_URL.test(value)) return null;
  let path;
  try { path = new URL(value).pathname.toLowerCase(); } catch { return null; }
  if (/\.(mp4|webm)$/.test(path)) return { kind: "video", url: value };
  if (/\.(jpe?g|png|webp|gif|avif)$/.test(path)) return { kind: "image", url: value };
  return null;
}
// Music: Spotify, YouTube and SoundCloud links become their official embed players; direct audio files play in <audio>.
function musicOf(value) {
  if (typeof value !== "string" || !MEDIA_URL.test(value)) return null;
  let url;
  try { url = new URL(value); } catch { return null; }
  const host = url.hostname.replace(/^(www|m)\./, "");
  if (host === "open.spotify.com") {
    const m = url.pathname.match(/^\/(?:intl-[a-z-]+\/)?(track|album|playlist|episode|show|artist)\/([A-Za-z0-9]{10,40})\/?$/);
    return m ? { kind: "spotify", src: `https://open.spotify.com/embed/${m[1]}/${m[2]}` } : null;
  }
  if (host === "youtube.com" || host === "music.youtube.com" || host === "youtu.be") {
    let id = host === "youtu.be" ? url.pathname.slice(1) : url.pathname === "/watch" ? url.searchParams.get("v") : (url.pathname.match(/^\/shorts\/([^/]+)/) || [])[1];
    return /^[A-Za-z0-9_-]{11}$/.test(id || "") ? { kind: "youtube", src: `https://www.youtube-nocookie.com/embed/${id}` } : null;
  }
  if (host === "soundcloud.com") {
    if (!/^\/[A-Za-z0-9_-]+\/(sets\/)?[A-Za-z0-9_-]+\/?$/.test(url.pathname)) return null;
    return { kind: "soundcloud", src: `https://w.soundcloud.com/player/?url=${encodeURIComponent("https://soundcloud.com" + url.pathname)}&auto_play=false&visual=false&show_comments=false` };
  }
  if (/\.(mp3|m4a|ogg|wav)$/i.test(url.pathname)) return { kind: "audio", src: url.href };
  return null;
}
const validTimeZone = (tz) => {
  if (typeof tz !== "string" || !/^[A-Za-z][A-Za-z0-9_+\-]*(\/[A-Za-z0-9_+\-]+){0,2}$/.test(tz) || tz.length > 50) return false;
  try { new Intl.DateTimeFormat("en-US", { timeZone: tz }); return true; } catch { return false; }
};
const ACCENTS = new Set(["green", "gold", "red", "blue", "purple", "pink", "white"]);
const BANNERS = new Set(["none", "hero", "aurora", "ember", "ocean", "midnight"]);
const ROLES_TTL = 6 * 3600000;
const ID_LABEL = /^[\p{L}\p{N} ._'#():-]{1,24}$/u;
const ID_VALUE = /^[\p{L}\p{N} #._:-]{1,40}$/u;
// Removes control characters plus invisible and direction-flipping ones (zero-width spaces, RLO/LRO, isolates),
// which are used to disguise names ("Na​ser") and fake file names ("evil‮gnp.exe").
const INVISIBLE = /[­͏؜ᅟᅠ឴឵᠋-᠏​-‏‪-‮⁠-⁯ㅤ︀-️﻿ﾠ]/g;
const stripControl = (value, multiline) => value
  .replace(multiline ? /[\u0000-\u0009\u000B-\u001F\u007F-\u009F]/g : /[\u0000-\u001F\u007F-\u009F]/g, "")
  .replace(INVISIBLE, "");
// "N a s e r", "ＮＡＳＥＲ" and "Naser Official" all reduce to something containing "naser".
const skeleton = (value) => value.normalize("NFKC").toLowerCase().replace(/[^a-z0-9]/g, "");
const impersonates = (value) => {
  const s = skeleton(value);
  return s.includes("naser") || ["admin", "administrator", "moderator", "mod", "staff", "support", "official", "owner", "system"].includes(s);
};
const roleIds = (value) => (value || "").split(",").map((id) => id.trim()).filter((id) => /^\d{15,25}$/.test(id));

async function planOf(env, discordId) {
  if (!isDiscordUid(discordId)) return "free";
  const row = await env.DB.prepare("SELECT tier, status FROM memberships WHERE discord_id = ?").bind(discordId).first();
  // Naser and @Staff get Champion-level page perks without paying.
  return grantedTier(row) ?? (isOwner(env, discordId) || await staffFromProfile(env, discordId) ? "champion" : "free");
}

// Short-lived edge cache for Discord lookups, so page loads and saves can't be used to burn through the
// bot's Discord rate limit (which would also stall paid role changes). No-op where the Cache API is absent.
async function edgeCached(key, seconds, load, fresh = false) {
  const cache = globalThis.caches?.default;
  const request = new Request(`https://cache.naser.internal/${key}`);
  if (cache && !fresh) {
    const hit = await cache.match(request).catch(() => null);
    if (hit) return hit.json();
  }
  const value = await load();
  if (cache) await cache.put(request, Response.json(value, { headers: { "Cache-Control": `max-age=${seconds}` } })).catch(() => {});
  return value;
}

// Staff roles get a highlighted badge: anything named like a staff rank, or any role that can moderate
// (Administrator, Manage Server, Kick, Ban, Manage Messages, Timeout members). PROFILE_STAFF_ROLES overrides.
const STAFF_NAME = /^(owner|co[- ]?owner|admin|administrator|staff|mod|moderator|head mod|helper|support)$/i;
const STAFF_PERMISSIONS = [1n << 3n, 1n << 5n, 1n << 1n, 1n << 2n, 1n << 13n, 1n << 40n];
function isStaffRole(role, staffIds) {
  if (staffIds.length) return staffIds.includes(role.id);
  let permissions = 0n;
  try { permissions = BigInt(role.permissions ?? 0); } catch { /* not a number */ }
  return STAFF_NAME.test(String(role.name).trim()) || STAFF_PERMISSIONS.some((bit) => (permissions & bit) === bit);
}

// Reads the person's NASER HQ membership from Discord: whether they hold the required role
// (PROFILE_REQUIRED_ROLE, e.g. Member), which roles to show as badges, and their avatar hash.
// Results are cached for 30 seconds per person and the server's role list for 5 minutes.
// fresh = true skips the cached copy (used at Discord sign-in, so newly given roles show immediately).
function discordMember(env, discordId, fresh = false) {
  return edgeCached(`member/${env.DISCORD_GUILD_ID}/${discordId}`, 30, () => fetchDiscordMember(env, discordId), fresh);
}

async function fetchDiscordMember(env, discordId) {
  const response = await discordApi(env, `/guilds/${env.DISCORD_GUILD_ID}/members/${discordId}`);
  if (response.status === 404) return { inServer: false, eligible: false, roles: [], avatar: null };
  if (!response.ok) throw new Error(`Discord ${response.status}`);
  const member = await response.json();
  const held = new Set(Array.isArray(member.roles) ? member.roles : []);
  const required = roleIds(env.PROFILE_REQUIRED_ROLE);
  // Fails closed: with no required role configured, nobody is eligible.
  const eligible = required.some((id) => held.has(id));
  const guildRoles = await edgeCached(`roles/${env.DISCORD_GUILD_ID}`, 300, async () => {
    const result = await discordApi(env, `/guilds/${env.DISCORD_GUILD_ID}/roles`);
    if (!result.ok) throw new Error(`Discord ${result.status}`);
    return result.json();
  });
  const shown = roleIds(env.PROFILE_BADGE_ROLES);
  const staffIds = roleIds(env.PROFILE_STAFF_ROLES);
  const tierRoles = new Set(TIER_ROLE_NAMES().map((name) => env[tierEnv(name, "DISCORD_ROLE")]).filter(Boolean));
  // Every real role the person holds becomes a badge (highest first), so the page always matches Discord.
  // Skipped: @everyone, roles managed by integrations (bot roles, Discord's own Nitro role), spacer roles
  // like "." with no letters or digits, and the Silver/Gold/Champion roles (the page has its own plan badge).
  // PROFILE_BADGE_ROLES, if set, limits badges to the listed role IDs instead.
  const roles = (Array.isArray(guildRoles) ? guildRoles : [])
    .filter((role) => held.has(role.id) && role.name !== "@everyone" && !role.managed && !tierRoles.has(role.id) &&
      /[\p{L}\p{N}]/u.test(String(role.name)) && (!shown.length || shown.includes(role.id)))
    .sort((a, b) => b.position - a.position)
    .slice(0, 16)
    .map((role) => ({ name: stripControl(String(role.name), false).slice(0, 32),
      color: role.color ? `#${role.color.toString(16).padStart(6, "0")}` : null,
      staff: isStaffRole(role, staffIds) }))
    .filter((role) => role.name.trim());
  const avatar = /^(a_)?[0-9a-f]{32}$/.test(member.user?.avatar || "") ? member.user.avatar : null;
  // Elevated dashboard access: any non-bot role the person holds that counts as staff (Owner, Admin, Staff, Mod…).
  const staff = (Array.isArray(guildRoles) ? guildRoles : []).some((role) => held.has(role.id) && !role.managed && isStaffRole(role, staffIds));
  return { inServer: true, eligible, roles, avatar, staff };
}

async function syncProfileRoles(env, discordId, fresh = false) {
  let info;
  try {
    info = await discordMember(env, discordId, fresh);
  } catch (error) {
    // Back off: retry in 15 minutes rather than on every page view while Discord is failing.
    await env.DB.prepare("UPDATE profiles SET roles_at = ? WHERE discord_id = ?").bind(Date.now() - ROLES_TTL + 900000, discordId).run();
    throw error;
  }
  await env.DB.prepare("UPDATE profiles SET roles = ?, roles_at = ?, avatar = ?, eligible = ? WHERE discord_id = ?")
    .bind(JSON.stringify(info.roles), Date.now(), info.avatar, Number(info.eligible), discordId).run();
  return info;
}

// Counts one view per visitor per profile per day. The visitor key is an HMAC of IP + day, so no IP is stored
// and refreshing (or a script hammering the API from one address) can't inflate the counter.
async function countView(request, env, uid) {
  const day = Math.floor(Date.now() / 86400000);
  const ip = request.headers.get("CF-Connecting-IP") || request.headers.get("X-Real-IP") || "unknown";
  const visitor = (await hmacHex(env.SESSION_SECRET || "views", `${ip}|${day}`)).slice(0, 32);
  await env.DB.prepare("UPDATE profiles SET impressions = impressions + 1 WHERE uid = ?").bind(uid).run().catch(() => {});
  const inserted = await env.DB.prepare("INSERT OR IGNORE INTO profile_views (uid, visitor, day) VALUES (?, ?, ?)").bind(uid, visitor, day).run();
  if ((inserted?.meta?.changes ?? 0) > 0) {
    await env.DB.prepare("UPDATE profiles SET views = views + 1 WHERE uid = ?").bind(uid).run();
    if (Math.random() < 0.02) await env.DB.prepare("DELETE FROM profile_views WHERE day < ?").bind(day - 2).run();
  }
}

const requirementMessage = (info) => info.inServer
  ? "Profiles are for NASER HQ members. Get the Member role in the Discord server, then save again."
  : "Join the NASER HQ Discord server and get the Member role to claim a page.";

// Returns { value } with the clean profile, or { error } with a message for the person.
function parseProfile(body, env, discordId, perks, currentHandle) {
  if (!body || typeof body !== "object") return { error: "Invalid profile" };
  const handle = typeof body.handle === "string" ? body.handle.trim().replace(/^@/, "").toLowerCase() : "";
  if (!HANDLE.test(handle)) return { error: "Page names are 3 to 20 letters, numbers or underscores." };
  if (handle.length < perks.minHandle && handle !== currentHandle) return { error: "Short names (3 or 4 characters) are a Gold and Champion perk. Free and Silver names need at least 5." };
  if (RESERVED.has(handle) && !isOwner(env, discordId)) return { error: "That page name is reserved." };
  const displayName = typeof body.displayName === "string" ? stripControl(body.displayName, false).trim().replace(/\s+/g, " ") : "";
  if (displayName.length < 1 || displayName.length > 32) return { error: "Your display name needs 1 to 32 characters." };
  if (!isOwner(env, discordId) && (impersonates(displayName) || impersonates(handle))) {
    return { error: "Names that look like Naser, staff or an official account are reserved." };
  }
  const bio = typeof body.bio === "string" ? stripControl(body.bio, true).trim().replace(/\n{3,}/g, "\n\n") : "";
  if (bio.length > 190) return { error: "Keep your bio to 190 characters." };
  const accent = body.accent ?? "green";
  const banner = body.banner ?? "none";
  if (!ACCENTS.has(accent) || !BANNERS.has(banner)) return { error: "Pick an accent and banner from the list." };

  const rawLinks = Array.isArray(body.links) ? body.links : [];
  if (rawLinks.length > perks.links) return { error: perks.links < 16 ? `Free pages can have ${perks.links} socials. Silver and up get 16.` : "You can add up to 16 socials." };
  const links = [];
  const seen = new Set();
  for (const item of rawLinks) {
    const platform = item?.platform;
    if (typeof platform !== "string" || !Object.hasOwn(PLATFORMS, platform)) return { error: "Pick a platform for every social." };
    let value = typeof item.value === "string" ? item.value.trim() : "";
    const { name, re } = PLATFORMS[platform];
    if (platform === "website") {
      if (!isHttps(value)) return { error: "Websites must be full https:// links." };
    } else {
      value = value.replace(/^@/, "");
      if (platform === "discord") value = value.toLowerCase();
      if (!re.test(value)) return { error: `That ${name} username doesn't look right: ${value || "(empty)"}` };
    }
    const key = `${platform}:${value.toLowerCase()}`;
    if (!seen.has(key)) { seen.add(key); links.push({ platform, value }); }
  }
  if (links.filter((link) => link.platform === "website").length > MAX_WEBSITES) return { error: `You can add up to ${MAX_WEBSITES} websites.` };

  const rawIds = Array.isArray(body.ids) ? body.ids : [];
  if (rawIds.length > perks.ids) return { error: perks.ids < 8 ? `Free pages can list ${perks.ids} IDs. Silver and up get 8.` : "You can add up to 8 IDs." };
  const ids = [];
  for (const item of rawIds) {
    const label = typeof item?.label === "string" ? item.label.trim().replace(/\s+/g, " ") : "";
    const value = typeof item?.value === "string" ? item.value.trim().replace(/\s+/g, " ") : "";
    if (!ID_LABEL.test(label)) return { error: "Each ID needs a name of up to 24 characters, like \"Genshin UID\"." };
    if (!ID_VALUE.test(value)) return { error: `The ${label} value can use letters, numbers, spaces and # . _ : - (up to 40).` };
    ids.push({ label, value });
  }
  const oneLine = (value, max) => typeof value === "string" ? stripControl(value, false).trim().replace(/\s+/g, " ").slice(0, max + 1) : "";
  const callOut = oneLine(body.callOut, 120);
  if (callOut.length > 120) return { error: "Keep your call-out to 120 characters." };
  const location = oneLine(body.location, 40);
  if (location.length > 40) return { error: "Keep your location to 40 characters." };
  if (/https?:|www\.|[<>]/i.test(location)) return { error: "Your location can't contain links." };
  const timezone = typeof body.timezone === "string" ? body.timezone.trim() : "";
  if (timezone && !validTimeZone(timezone)) return { error: "Pick your time zone from the list." };
  const backgroundRaw = typeof body.background === "string" ? body.background.trim() : "";
  const background = backgroundRaw ? backgroundOf(backgroundRaw) : { kind: "none", url: "" };
  if (!background) return { error: "Background must be a direct https link to an image (.jpg .png .webp .gif) or a video (.mp4 .webm)." };
  const musicRaw = typeof body.music === "string" ? body.music.trim() : "";
  if (musicRaw && !musicOf(musicRaw)) return { error: "Music must be a Spotify, YouTube or SoundCloud link, or a direct .mp3 / .m4a / .ogg file." };
  return { value: { handle, displayName, bio, accent, banner, links, ids, callOut, location, timezone, background, music: musicRaw } };
}

const parseList = (value) => { try { const list = JSON.parse(value); return Array.isArray(list) ? list : []; } catch { return []; } };
const publicLinks = (stored) => parseList(stored).filter((link) => Object.hasOwn(PLATFORMS, link?.platform)).map((link) => {
  const platform = PLATFORMS[link.platform];
  return { platform: link.platform, name: platform.name, value: link.value, url: platform.url ? platform.url(link.value) : null };
});
// The page as the public sees it: paid perks only render while the plan is active.
const VERIFIED_VIEWS = 100; // a page earns the Verified Member badge at this many views
const profileView = (row, plan) => {
  const perks = PERKS[plan];
  return {
    lastActive: row.last_active || row.updated_at || null,
    verified: (row.views || 0) >= VERIFIED_VIEWS, subscriber: plan !== "free",
    callOut: row.call_out || "",
    // V30.5: backgrounds (Silver+) and music (Gold+) only show while the plan is active; location and clock are free.
    bgVideo: perks.background && backgroundOf(row.bg_video || "")?.kind === "video" ? row.bg_video : null,
    bgImage: perks.background && backgroundOf(row.bg_image || "")?.kind === "image" ? row.bg_image : null,
    music: perks.music ? musicOf(row.music_url || "") : null,
    location: row.location || "", timezone: validTimeZone(row.timezone || "") ? row.timezone : "",
    uid: row.uid, handle: row.handle, displayName: row.display_name, bio: row.bio, plan,
    links: publicLinks(row.links).slice(0, perks.links), ids: parseList(row.ids).slice(0, perks.ids),
    roles: parseList(row.roles), since: row.created_at,
    accent: perks.accent ? row.accent : "green", banner: perks.banner ? row.banner : "none",
    avatar: perks.avatar && row.avatar ? `/api/avatars/${row.uid}?v=${row.avatar.slice(-8)}` : null,
    views: perks.views ? row.views : null, pinned: perks.pin
  };
};
// The owner's view: everything they saved (even perks their plan doesn't cover right now) plus their limits.
const ownView = (row, plan) => ({
  ...profileView(row, plan), links: publicLinks(row.links), ids: parseList(row.ids),
  accent: row.accent, banner: row.banner, hidden: row.hidden === 1, eligible: row.eligible === 1,
  background: row.bg_video || row.bg_image || "", musicUrl: row.music_url || "",
  stats: { views: row.views || 0, impressions: row.impressions || 0, clicks: row.clicks || 0,
    linkClicks: (() => { try { const o = JSON.parse(row.link_clicks || "{}"); return o && typeof o === "object" && !Array.isArray(o) ? o : {}; } catch { return {}; } })() },
  brand: (() => {
    const has = (p) => publicLinks(row.links).some((l) => l.platform === p);
    return { tiktok: has("tiktok"), x: has("x"), root: has("root"), verified: (row.views || 0) >= VERIFIED_VIEWS, clicks: row.clicks || 0, paid: plan !== "free" };
  })()
});

async function profileRoute(request, env, path, ctx) {
  const origin = siteOrigin(request, env);
  const sameOrigin = () => request.headers.get("Origin") === origin;

  // Name check for the homepage "claim your name" box: always 200, so browsers don't log free names as errors.
  if (path === "/api/profiles-available") {
    if (request.method !== "GET") return json({ error: "Method not allowed" }, 405);
    const handle = (new URL(request.url).searchParams.get("handle") || "").trim().replace(/^@/, "").toLowerCase();
    if (!HANDLE.test(handle)) return json({ handle, valid: false, available: false });
    if (RESERVED.has(handle) || impersonates(handle)) return json({ handle, valid: true, available: false, reason: "reserved" });
    const row = await env.DB.prepare("SELECT 1 AS one FROM profiles WHERE handle = ?").bind(handle).first();
    return json({ handle, valid: true, available: !row, reason: row ? "taken" : null }, 200, "public, max-age=15");
  }

  if (path === "/api/profiles-wall") {
    if (request.method !== "GET") return json({ error: "Method not allowed" }, 405);
    const { results } = await env.DB.prepare(`SELECT p.uid, p.handle, p.display_name AS displayName, m.tier AS plan
      FROM profiles p JOIN memberships m ON m.discord_id = p.discord_id
      WHERE p.hidden = 0 AND p.eligible = 1 AND m.tier IN ('gold', 'champion') AND m.status IN ('trialing', 'active', 'past_due')
      ORDER BY CASE m.tier WHEN 'champion' THEN 0 ELSE 1 END, p.uid LIMIT 24`).all();
    return json({ members: results }, 200, "public, max-age=60");
  }

  if (path.startsWith("/api/avatars/")) {
    const uid = Number(path.slice("/api/avatars/".length));
    if (request.method !== "GET" || !Number.isSafeInteger(uid) || uid < 1) return json({ error: "Not found" }, 404);
    const row = await env.DB.prepare("SELECT discord_id, avatar FROM profiles WHERE uid = ? AND hidden = 0 AND eligible = 1").bind(uid).first();
    if (!row?.avatar || !PERKS[await planOf(env, row.discord_id)].avatar) return json({ error: "Not found" }, 404, "public, max-age=300");
    // Proxied so the page never exposes the member's Discord ID in an image URL.
    const image = await fetch(`https://cdn.discordapp.com/avatars/${row.discord_id}/${row.avatar}.png?size=256`);
    if (!image.ok) return json({ error: "Not found" }, 404, "public, max-age=300");
    return new Response(image.body, { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=3600", "X-Content-Type-Options": "nosniff" } });
  }

  const clickPath = path.match(/^\/api\/profiles\/([a-z0-9_]{3,20})\/click$/);
  if (clickPath) {
    if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
    const row = await env.DB.prepare("SELECT uid, links FROM profiles WHERE handle = ? AND hidden = 0 AND eligible = 1").bind(clickPath[1]).first();
    if (!row) return json({ error: "Not found" }, 404);
    const item = await boundedJson(request, 1024).catch(() => null);
    // Only links that are really on the page count, so the stats can't be filled with made-up keys.
    const link = parseList(row.links).find((l) => l?.platform === item?.platform && l?.value === item?.value);
    if (!link) return json({ error: "Unknown link" }, 400);
    const key = `${link.platform}:${String(link.value).toLowerCase()}`.replace(/[^a-z0-9_.@:/-]/g, "").slice(0, 120);
    const day = Math.floor(Date.now() / 86400000);
    const ip = request.headers.get("CF-Connecting-IP") || request.headers.get("X-Real-IP") || "unknown";
    const visitor = (await hmacHex(env.SESSION_SECRET || "views", `${ip}|${day}`)).slice(0, 32);
    const inserted = await env.DB.prepare("INSERT OR IGNORE INTO profile_clicks (uid, visitor, day, link) VALUES (?, ?, ?, ?)").bind(row.uid, visitor, day, key).run();
    if ((inserted?.meta?.changes ?? 0) > 0) {
      await env.DB.prepare(`UPDATE profiles SET clicks = clicks + 1,
        link_clicks = json_set(CASE WHEN json_valid(link_clicks) THEN link_clicks ELSE '{}' END, '$."' || ? || '"',
          COALESCE(json_extract(CASE WHEN json_valid(link_clicks) THEN link_clicks ELSE '{}' END, '$."' || ? || '"'), 0) + 1) WHERE uid = ?`)
        .bind(key, key, row.uid).run();
      if (Math.random() < 0.02) await env.DB.prepare("DELETE FROM profile_clicks WHERE day < ?").bind(day - 2).run();
    }
    return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
  }
  if (path.startsWith("/api/profiles/")) {
    if (request.method !== "GET") return json({ error: "Method not allowed" }, 405);
    let handle = "";
    try { handle = decodeURIComponent(path.slice("/api/profiles/".length)).toLowerCase(); } catch { /* bad escape */ }
    if (!HANDLE.test(handle)) return json({ error: "Not found" }, 404);
    const row = await env.DB.prepare("SELECT * FROM profiles WHERE handle = ? AND hidden = 0 AND eligible = 1").bind(handle).first();
    if (!row) return json({ error: "Not found" }, 404, "public, max-age=30");
    const work = [countView(request, env, row.uid)];
    if (isDiscordUid(row.discord_id) && Date.now() - row.roles_at > ROLES_TTL) {
      // Claim the refresh first so a burst of views starts one Discord lookup, not hundreds.
      await env.DB.prepare("UPDATE profiles SET roles_at = ? WHERE uid = ?").bind(Date.now() - ROLES_TTL + 60000, row.uid).run();
      work.push(syncProfileRoles(env, row.discord_id));
    }
    ctx?.waitUntil(Promise.allSettled(work));
    return json(profileView(row, await planOf(env, row.discord_id)), 200, "public, max-age=30");
  }

  // /api/profile: the signed-in person's own profile.
  // Discord path needs PROFILE_REQUIRED_ROLE. Social (Apple/Google/Facebook) unlocks the same free page without Discord.
  const discordProfiles = membershipReady(env) && roleIds(env.PROFILE_REQUIRED_ROLE).length > 0;
  const enabled = discordProfiles || googleReady(env) || facebookReady(env) || appleReady(env);
  const session = enabled ? await sessionOf(request, env) : null;
  if (request.method === "GET") {
    let profile = null;
    let plan = "free";
    let access = null; // { inServer, eligible } from a live Discord check; null if Discord couldn't be reached
    if (session) {
      plan = await planOf(env, session.uid);
      const row = await env.DB.prepare("SELECT * FROM profiles WHERE discord_id = ?").bind(session.uid).first();
      if (isAccountUid(session.uid)) {
        // App Store–equivalent access: social sign-in can claim and edit a free page.
        access = { inServer: true, eligible: true, provider: session.provider || "social" };
        if (row && row.eligible !== 1) {
          await env.DB.prepare("UPDATE profiles SET eligible = 1, roles_at = ? WHERE discord_id = ?")
            .bind(Date.now(), session.uid).run().catch(() => {});
        }
      } else {
        try {
          const info = await discordMember(env, session.uid);
          access = { inServer: info.inServer, eligible: info.eligible, provider: "discord" };
          if (row) {
            await env.DB.prepare("UPDATE profiles SET roles = ?, roles_at = ?, avatar = ?, eligible = ? WHERE discord_id = ?")
              .bind(JSON.stringify(info.roles), Date.now(), info.avatar, Number(info.eligible), session.uid).run();
          }
        } catch { /* leave access null: the editor stays locked */ }
      }
      if (row) await env.DB.prepare("UPDATE profiles SET last_active = ? WHERE discord_id = ?").bind(Date.now(), session.uid).run().catch(() => {});
      const fresh = row ? await env.DB.prepare("SELECT * FROM profiles WHERE discord_id = ?").bind(session.uid).first() : null;
      if (fresh) profile = ownView(fresh, plan);
    }
    return json({
      enabled,
      providers: authProviders(env),
      user: session ? { id: session.uid, name: session.name, provider: session.provider || "discord" } : null,
      plan, perks: PERKS[plan], access, profile
    });
  }
  if (request.method !== "PUT" && request.method !== "DELETE") return json({ error: "Method not allowed" }, 405);
  if (!enabled) return json({ error: "Profiles are not configured yet" }, 503);
  if (!sameOrigin()) return json({ error: "Forbidden" }, 403);
  if (!session) return json({ error: "Sign in first" }, 401);

  if (request.method === "DELETE") {
    // Deleting your own page never needs the role.
    await env.DB.prepare("DELETE FROM profiles WHERE discord_id = ?").bind(session.uid).run();
    return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
  }

  // Discord members still need the Member role. Social accounts get equivalent free-page access.
  let info = { inServer: true, eligible: true, roles: [], avatar: null };
  if (isDiscordUid(session.uid)) {
    try {
      info = await discordMember(env, session.uid);
    } catch {
      return json({ error: "Couldn't check your Discord roles. Try again shortly." }, 502);
    }
    if (!info.eligible) return json({ error: requirementMessage(info) }, 403);
  } else if (!isAccountUid(session.uid)) {
    return json({ error: "Sign in first" }, 401);
  }

  const plan = await planOf(env, session.uid);
  const existing = await env.DB.prepare("SELECT uid, handle, bg_video, bg_image, music_url FROM profiles WHERE discord_id = ?").bind(session.uid).first();
  const body = await boundedJson(request, 16384).catch(() => null);
  const parsed = parseProfile(body, env, session.uid, PERKS[plan], existing?.handle);
  if (parsed.error) return json({ error: parsed.error }, 400);
  const { handle, displayName, bio, accent, banner, links, ids, callOut, location, timezone, background, music } = parsed.value;
  const perksNow = PERKS[plan];
  if (background.url && !perksNow.background && background.url !== existing?.bg_video && background.url !== existing?.bg_image) {
    return json({ error: "Custom backgrounds are a Silver perk. Upgrade to use your own image or video." }, 403);
  }
  if (music && !perksNow.music && music !== existing?.music_url) return json({ error: "Music on your page is a Gold perk." }, 403);
  const media = perksNow.background
    ? { video: background.kind === "video" ? background.url : "", image: background.kind === "image" ? background.url : "" }
    : { video: existing?.bg_video || "", image: existing?.bg_image || "" };
  const musicUrl = perksNow.music ? music : existing?.music_url || "";
  const taken = await env.DB.prepare("SELECT discord_id FROM profiles WHERE handle = ?").bind(handle).first();
  if (taken && taken.discord_id !== session.uid) return json({ error: "That page name is taken." }, 409);
  const now = Date.now();
  const values = [handle, displayName, bio, accent, banner, JSON.stringify(links), JSON.stringify(ids),
    JSON.stringify(info.roles), now, info.avatar, now];
  // @naser is always UID 1 (the owner's own page), as long as nobody else already holds it. Everyone else is numbered by AUTOINCREMENT.
  const takeFirstUid = !existing && handle === "naser" && isOwner(env, session.uid)
    && !(await env.DB.prepare("SELECT uid FROM profiles WHERE uid = 1").first());
  try {
    // A separate UPDATE keeps UIDs consecutive: an upsert would use up an AUTOINCREMENT number on every edit.
    if (existing) {
      await env.DB.prepare(`UPDATE profiles SET handle = ?, display_name = ?, bio = ?, accent = ?, banner = ?, links = ?, ids = ?,
        roles = ?, roles_at = ?, avatar = ?, eligible = 1, updated_at = ? WHERE discord_id = ?`).bind(...values, session.uid).run();
    } else {
      await env.DB.prepare(`INSERT INTO profiles (${takeFirstUid ? "uid, " : ""}handle, display_name, bio, accent, banner, links, ids, roles, roles_at, avatar,
        updated_at, discord_id, created_at, eligible) VALUES (${takeFirstUid ? "1, " : ""}?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`).bind(...values, session.uid, now).run();
    }
  } catch {
    return json({ error: "That page name is taken." }, 409); // lost a race for the same handle
  }
  await env.DB.prepare("UPDATE profiles SET call_out = ?, location = ?, timezone = ?, bg_video = ?, bg_image = ?, music_url = ? WHERE discord_id = ?")
    .bind(callOut, location, timezone, media.video, media.image, musicUrl, session.uid).run();
  await env.DB.prepare("UPDATE profiles SET last_active = ? WHERE discord_id = ?").bind(Date.now(), session.uid).run().catch(() => {});
  const row = await env.DB.prepare("SELECT * FROM profiles WHERE discord_id = ?").bind(session.uid).first();
  return json(ownView(row, plan));
}

// Link preview ("unfurl") for /u/<handle>: injects Open Graph / Twitter tags into the profile page shell.
// Everything is HTML-escaped; hidden or ineligible pages get the generic card. Never throws.
const ACCENT_HEX = { green: "#78f2ac", gold: "#f5c95c", red: "#ff8087", blue: "#7cc4ff", purple: "#c3a6ff", pink: "#ff9ad5", white: "#f1f5ef" };
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
// Profile pages are noindex by default (member pages stay out of search). Only the owner's official page is the public
// face of the brand, so it alone is left indexable (and listed in the sitemap by build.mjs).
const INDEXABLE_HANDLES = new Set(["naser"]);
async function withProfileCard(shell, path, env) {
  try {
    const handle = path.split("/")[2]?.toLowerCase() || "";
    if (!HANDLE.test(handle) || !env.DB) return shell;
    const row = await env.DB.prepare("SELECT * FROM profiles WHERE handle = ? AND hidden = 0 AND eligible = 1").bind(handle).first();
    if (!row) return shell;
    const view = profileView(row, await planOf(env, row.discord_id));
    const origin = env.SITE_ORIGIN || "https://www.naser.trade";
    const url = `${origin}/u/${view.handle}`;
    const roles = view.roles.slice(0, 4).map((role) => role.name).join(" · ");
    const socials = view.links.length ? `${view.links.length} social${view.links.length === 1 ? "" : "s"}` : "";
    const ids = view.ids.length ? `${view.ids.length} game ID${view.ids.length === 1 ? "" : "s"}` : "";
    const facts = [socials, ids, roles].filter(Boolean).join(" · ");
    const description = (view.bio ? view.bio.replace(/\s+/g, " ") : `${view.displayName}'s page on Naser Services.`) + (facts ? ` ${facts}` : "");
    const title = `${view.displayName} (@${view.handle}) · UID ${view.uid}`;
    const image = view.avatar ? `${origin}${view.avatar}` : `${origin}/hero.jpg`;
    const color = ACCENT_HEX[view.accent] || "#7868ff";
    const tags = [
      ["property", "og:type", "profile"], ["property", "og:site_name", "Naser Services"],
      ["property", "og:title", title], ["property", "og:description", description.slice(0, 280)],
      ["property", "og:url", url], ["property", "og:image", image],
      ["name", "twitter:card", view.avatar ? "summary" : "summary_large_image"], ["name", "twitter:title", title],
      ["name", "twitter:description", description.slice(0, 200)], ["name", "twitter:image", image],
      ["name", "description", description.slice(0, 280)]
    ].map(([attr, key, value]) => `  <meta ${attr}="${key}" content="${escapeHtml(value)}">`).join("\n");
    const page = INDEXABLE_HANDLES.has(view.handle) ? shell.replace(/[ \t]*<meta name="robots" content="noindex">\r?\n?/, "") : shell;
    return page
      .replace(/<meta name="theme-color" content="[^"]*">/, `<meta name="theme-color" content="${color}">`)
      .replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(`${view.displayName} (@${view.handle}) | Naser Services`)}</title>`)
      .replace("</head>", `${tags}\n  <link rel="canonical" href="${escapeHtml(url)}">\n</head>`);
  } catch {
    return shell;
  }
}

// Moderation: PUT /api/admin/profiles {"handle":"name","hidden":true} with the FEED_WRITE_TOKEN bearer.
async function hideProfile(request, env) {
  if (request.method !== "PUT") return json({ error: "Method not allowed" }, 405);
  if (!(await authorized(request, env.FEED_WRITE_TOKEN))) return json({ error: "Unauthorized" }, 401);
  const item = await boundedJson(request).catch(() => null);
  const handle = typeof item?.handle === "string" ? item.handle.toLowerCase() : "";
  if (!HANDLE.test(handle) || typeof item.hidden !== "boolean") return json({ error: "Invalid payload" }, 400);
  await env.DB.prepare("UPDATE profiles SET hidden = ? WHERE handle = ?").bind(Number(item.hidden), handle).run();
  return json({ ok: true });
}

/* ---------- Staff applications (v5): apply with Discord, review on the site or from the bot's buttons ---------- */
const STAFF_ROLES = { moderator: "Moderator", helper: "Community helper", developer: "Developer", content: "Content / social" };
const APP_COOLDOWN = 7 * 86400000; // after a denial, wait a week before applying again

const appOpen = (env) => env.STAFF_APPS_OPEN !== "false";
const appView = (row) => row && ({ id: row.id, role: row.role, status: row.status, createdAt: row.created_at, reviewedAt: row.reviewed_at ?? null, note: row.review_note ?? null });

async function appNotify(env, row) {
  if (!env.DISCORD_BOT_TOKEN || !env.STAFF_APPS_CHANNEL_ID) return;
  const field = (name, value) => ({ name, value: String(value || "-").slice(0, 1000) });
  const response = await discordApi(env, `/channels/${env.STAFF_APPS_CHANNEL_ID}/messages`, { method: "POST", body: JSON.stringify({
    allowed_mentions: { parse: [] },
    embeds: [{ title: "New staff application", color: 0x7c5cff, description: `<@${row.discord_id}> (${row.discord_name}) applied for **${STAFF_ROLES[row.role]}**`,
      fields: [field("18 or older", "Yes (confirmed)"), field("Timezone", row.timezone), field("Hours per week", row.hours), field("Experience", row.experience), field("Why NASER HQ", row.why)],
      timestamp: new Date(row.created_at).toISOString() }],
    components: [{ type: 1, components: [
      { type: 2, style: 3, label: "Accept", custom_id: `sa:accepted:${row.id}` },
      { type: 2, style: 4, label: "Deny", custom_id: `sa:denied:${row.id}` }] }]
  }) });
  if (response.ok) {
    const message = await response.json().catch(() => null);
    if (message?.id) await env.DB.prepare("UPDATE staff_applications SET message_id = ? WHERE id = ?").bind(message.id, row.id).run();
  }
}

async function appDm(env, userId, content) {
  if (!env.DISCORD_BOT_TOKEN) return;
  const channel = await discordApi(env, "/users/@me/channels", { method: "POST", body: JSON.stringify({ recipient_id: userId }) });
  if (!channel.ok) return;
  const { id } = await channel.json();
  await discordApi(env, `/channels/${id}/messages`, { method: "POST", body: JSON.stringify({ content, allowed_mentions: { parse: [] } }) });
}

// Shared by the website and the Discord buttons. Only a still-pending application can be decided, exactly once.
async function decideApplication(env, id, decision, reviewer, note = "") {
  if (!["accepted", "denied"].includes(decision) || !idValid(id)) return { error: "Invalid decision" };
  const now = Date.now();
  const result = await env.DB.prepare(`UPDATE staff_applications SET status = ?, reviewer_id = ?, reviewer_name = ?, review_note = ?, reviewed_at = ?
    WHERE id = ? AND status = 'pending'`).bind(decision, reviewer.id, String(reviewer.name || "").slice(0, 40), String(note || "").slice(0, 300) || null, now, id).run();
  const row = await env.DB.prepare("SELECT * FROM staff_applications WHERE id = ?").bind(id).first();
  if (!row) return { error: "Application not found", status: 404 };
  if (!result.meta?.changes) return { error: `Already ${row.status}`, status: 409, row };
  if (decision === "accepted" && env.STAFF_ROLE_ID) {
    await discordApi(env, `/guilds/${env.DISCORD_GUILD_ID}/members/${row.discord_id}/roles/${env.STAFF_ROLE_ID}`, { method: "PUT" }).catch(() => {});
  }
  await appDm(env, row.discord_id, decision === "accepted"
    ? `Your NASER HQ staff application (${STAFF_ROLES[row.role]}) was accepted. Welcome to the team! Naser will message you with next steps.`
    : `Your NASER HQ staff application (${STAFF_ROLES[row.role]}) was not accepted this time. You can apply again in 7 days.`).catch(() => {});
  return { ok: true, row };
}

async function staffApplyRoute(request, env) {
  const origin = siteOrigin(request, env);
  const session = await sessionOf(request, env);
  if (request.method === "GET") {
    const mine = session ? await env.DB.prepare("SELECT * FROM staff_applications WHERE discord_id = ? ORDER BY created_at DESC LIMIT 1").bind(session.uid).first() : null;
    return json({ open: appOpen(env), signedIn: Boolean(session), user: session ? { id: session.uid, name: session.name } : null,
      roles: STAFF_ROLES, application: appView(mine) });
  }
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
  if (request.headers.get("Origin") !== origin) return json({ error: "Forbidden" }, 403);
  if (!session) return json({ error: "Sign in with Discord first" }, 401);
  if (!appOpen(env)) return json({ error: "Staff applications are closed right now." }, 403);
  const input = await boundedJson(request, 6000).catch(() => null);
  if (!input) return json({ error: "Invalid application" }, 400);
  const clean = (value, max) => typeof value === "string" ? value.replace(/\r\n?/g, "\n").trim().slice(0, max) : "";
  const role = typeof input.role === "string" && Object.hasOwn(STAFF_ROLES, input.role) ? input.role : null;
  const why = clean(input.why, 1000);
  if (!role) return json({ error: "Pick a role" }, 400);
  if (input.age18 !== true) return json({ error: "Staff must be 18 or older." }, 400);
  if (why.length < 20) return json({ error: "Tell us a bit more about why you want to join (at least 20 characters)." }, 400);
  const last = await env.DB.prepare("SELECT status, created_at, reviewed_at FROM staff_applications WHERE discord_id = ? ORDER BY created_at DESC LIMIT 1").bind(session.uid).first();
  if (last?.status === "pending") return json({ error: "You already have an application waiting for review." }, 409);
  if (last?.status === "accepted") return json({ error: "Your application was already accepted." }, 409);
  if (last?.status === "denied" && Date.now() - (last.reviewed_at ?? last.created_at) < APP_COOLDOWN) return json({ error: "You can apply again 7 days after a denial." }, 429);
  const row = { id: crypto.randomUUID(), discord_id: session.uid, discord_name: String(session.name).slice(0, 40), role,
    timezone: clean(input.timezone, 40), hours: clean(input.hours, 40), experience: clean(input.experience, 800), why, created_at: Date.now() };
  try {
    await env.DB.prepare(`INSERT INTO staff_applications (id, discord_id, discord_name, role, timezone, hours, experience, why, age18, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, 'pending', ?)`).bind(row.id, row.discord_id, row.discord_name, row.role, row.timezone, row.hours, row.experience, row.why, row.created_at).run();
  } catch { return json({ error: "You already have an application waiting for review." }, 409); }
  await appNotify(env, row).catch(() => {});
  return json({ ok: true, application: { id: row.id, role, status: "pending", createdAt: row.created_at } });
}

async function staffApplicationsRoute(request, env, level, session, origin) {
  if (request.method === "GET") {
    const { results } = await env.DB.prepare(`SELECT id, discord_id, discord_name, role, timezone, hours, experience, why, status, reviewer_name, review_note, created_at, reviewed_at
      FROM staff_applications ORDER BY (status = 'pending') DESC, created_at DESC LIMIT 100`).all();
    const { results: counts } = await env.DB.prepare("SELECT status, COUNT(*) AS n FROM staff_applications GROUP BY status").all();
    const total = Object.fromEntries((counts || []).map((c) => [c.status, c.n]));
    const accepted = total.accepted ?? 0;
    return json({ level, open: appOpen(env), staffCount: accepted, counts: { pending: total.pending ?? 0, accepted, denied: total.denied ?? 0 },
      applications: (results || []).map((r) => ({ id: r.id, discordId: r.discord_id, name: r.discord_name, role: r.role, timezone: r.timezone, hours: r.hours,
        experience: r.experience, why: r.why, status: r.status, reviewer: r.reviewer_name, note: r.review_note, createdAt: r.created_at, reviewedAt: r.reviewed_at })) });
  }
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
  if (request.headers.get("Origin") !== origin) return json({ error: "Forbidden" }, 403);
  if (level !== "owner") return json({ error: "Only Naser can accept or deny applications" }, 403);
  const input = await boundedJson(request, 2000).catch(() => null);
  if (!input) return json({ error: "Invalid decision" }, 400);
  const outcome = await decideApplication(env, input.id, input.decision, { id: session.uid, name: session.name }, input.note);
  if (outcome.error) return json({ error: outcome.error }, outcome.status ?? 400);
  return json({ ok: true, status: input.decision });
}

/* ---------- Discord bot: HTTP interactions (buttons + /staffapps), verified with Ed25519, no always-on server needed ---------- */
const hexBytes = (hex) => Uint8Array.from(hex.match(/../g) || [], (b) => parseInt(b, 16));
async function verifyDiscord(request, env, raw) {
  const signature = request.headers.get("X-Signature-Ed25519");
  const timestamp = request.headers.get("X-Signature-Timestamp");
  if (!env.DISCORD_PUBLIC_KEY || !/^[0-9a-f]{128}$/i.test(signature || "") || !timestamp) return false;
  const message = new TextEncoder().encode(timestamp + raw);
  for (const name of ["Ed25519", "NODE-ED25519"]) {
    try {
      const key = await crypto.subtle.importKey("raw", hexBytes(env.DISCORD_PUBLIC_KEY), { name, namedCurve: name }, false, ["verify"]);
      return await crypto.subtle.verify(name, key, hexBytes(signature), message);
    } catch { /* try the other algorithm name */ }
  }
  return false;
}

async function discordInteraction(request, env) {
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const raw = await request.text();
  if (raw.length > 100000 || !(await verifyDiscord(request, env, raw))) return new Response("Bad signature", { status: 401 });
  const event = JSON.parse(raw);
  if (event.type === 1) return json({ type: 1 });
  const user = event.member?.user ?? event.user;
  const reply = (content) => json({ type: 4, data: { content, flags: 64, allowed_mentions: { parse: [] } } });
  if (!user || !/^\d{15,25}$/.test(user.id)) return reply("Could not identify you.");
  const level = await staffLevel(env, user.id);
  if (event.type === 2 && event.data?.name === "staffapps") {
    if (!level) return reply("Staff only.");
    const { results } = await env.DB.prepare("SELECT status, COUNT(*) AS n FROM staff_applications GROUP BY status").all();
    const n = Object.fromEntries((results || []).map((r) => [r.status, r.n]));
    return reply(`Staff applications: ${n.pending ?? 0} pending, ${n.accepted ?? 0} accepted, ${n.denied ?? 0} denied. Applications are ${appOpen(env) ? "open" : "closed"}. Review at ${siteOrigin(request, env)}/staff`);
  }
  if (event.type === 3 && /^sa:(accepted|denied):[a-zA-Z0-9_-]{1,96}$/.test(event.data?.custom_id || "")) {
    if (level !== "owner") return reply("Only Naser can accept or deny applications.");
    const [, decision, id] = event.data.custom_id.split(":");
    const outcome = await decideApplication(env, id, decision, { id: user.id, name: user.username });
    if (outcome.error) return reply(outcome.error);
    const embed = { ...(event.message?.embeds?.[0] ?? { title: "Staff application" }), color: decision === "accepted" ? 0x2ecc71 : 0xe74c3c,
      footer: { text: `${decision === "accepted" ? "Accepted" : "Denied"} by ${user.username}` } };
    return json({ type: 7, data: { embeds: [embed], components: [], allowed_mentions: { parse: [] } } });
  }
  if (event.type === 2) {
    const name = String(event.data?.name || "");
    const arg = event.data?.options?.find((o) => o.name === "handle")?.value;
    const result = await runBotCommand(`/${name}${typeof arg === "string" ? ` ${arg}` : ""}`, botContext(request, env, { maxLen: 1900 }));
    // Public replies (not ephemeral) with link previews switched off (flag 4), and no pings.
    if (result) return json({ type: 4, data: { content: result.text, flags: 4, allowed_mentions: { parse: [] } } });
  }
  return reply("Unknown command.");
}

/* ---------- Bot commands: Discord, Telegram, Facebook Messenger and X share one command list (bot-commands.js) ---------- */
/* BOT_COMMANDS_SOURCE */

const botContext = (request, env, extra = {}) => ({
  site: siteOrigin(request, env), discord: env.DISCORD_INVITE_URL || undefined, root: env.ROOT_URL || undefined,
  lookup: (handle) => botProfile(env, handle), ...extra
});

async function botProfile(env, handle) {
  if (!env.DB || !HANDLE.test(handle)) return undefined;
  const row = await env.DB.prepare("SELECT discord_id, handle, display_name FROM profiles WHERE handle = ? AND hidden = 0 AND eligible = 1").bind(handle).first();
  if (!row) return null;
  let plan;
  try { const tier = await planOf(env, row.discord_id); plan = tier[0].toUpperCase() + tier.slice(1); } catch { /* the page still exists without a plan label */ }
  return { handle: row.handle, name: row.display_name || row.handle, plan };
}

const hmacB64 = async (secret, data, hash = "SHA-256") => {
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash }, false, ["sign"]);
  return btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(data)))));
};
const rfc3986 = (value) => encodeURIComponent(value).replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);

// Telegram: setWebhook with secret_token = TELEGRAM_WEBHOOK_SECRET. The reply is sent in the webhook response, so no bot token is stored here.
async function telegramWebhook(request, env) {
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
  if (!env.TELEGRAM_WEBHOOK_SECRET) return json({ error: "The Telegram bot is not set up yet" }, 503);
  if (!safeEqual(request.headers.get("X-Telegram-Bot-Api-Secret-Token") || "", env.TELEGRAM_WEBHOOK_SECRET)) return new Response("Bad secret", { status: 401 });
  const raw = await request.text();
  if (raw.length > 100000) return json({ error: "Too large" }, 413);
  let update;
  try { update = JSON.parse(raw); } catch { return json({ error: "Bad request" }, 400); }
  const message = update?.message;
  if (typeof message?.text !== "string" || !Number.isSafeInteger(message?.chat?.id)) return json({ ok: true });
  const result = await runBotCommand(message.text, botContext(request, env, {
    maxLen: 3500, botName: env.TELEGRAM_BOT_USERNAME || undefined, replyUnknown: message.chat.type === "private"
  }));
  if (!result) return json({ ok: true });
  return json({ method: "sendMessage", chat_id: message.chat.id, text: result.text, link_preview_options: { is_disabled: true } });
}

// Facebook Messenger: GET verifies the webhook (FACEBOOK_VERIFY_TOKEN); POST events are signed with the app secret (FACEBOOK_APP_SECRET).
async function facebookWebhook(request, env, ctx) {
  if (request.method === "GET") {
    const url = new URL(request.url);
    if (!env.FACEBOOK_VERIFY_TOKEN) return json({ error: "The Messenger bot is not set up yet" }, 503);
    const ok = url.searchParams.get("hub.mode") === "subscribe" && safeEqual(url.searchParams.get("hub.verify_token") || "", env.FACEBOOK_VERIFY_TOKEN);
    return ok ? new Response(url.searchParams.get("hub.challenge") || "", { headers: { "Content-Type": "text/plain" } }) : new Response("Forbidden", { status: 403 });
  }
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
  if (!env.FACEBOOK_APP_SECRET || !env.FACEBOOK_PAGE_TOKEN) return json({ error: "The Messenger bot is not set up yet" }, 503);
  const raw = await request.text();
  if (raw.length > 200000) return json({ error: "Too large" }, 413);
  const signature = request.headers.get("X-Hub-Signature-256") || "";
  if (!signature.startsWith("sha256=") || !safeEqual(signature.slice(7), await hmacHex(env.FACEBOOK_APP_SECRET, raw))) return new Response("Bad signature", { status: 401 });
  let body;
  try { body = JSON.parse(raw); } catch { return json({ error: "Bad request" }, 400); }
  let handled = 0;
  for (const entry of Array.isArray(body?.entry) ? body.entry : []) {
    for (const event of Array.isArray(entry?.messaging) ? entry.messaging : []) {
      const text = event?.message?.text, psid = event?.sender?.id;
      if (typeof text !== "string" || !/^\d{5,30}$/.test(psid || "") || event.message.is_echo || ++handled > 20) continue;
      const result = await runBotCommand(text, botContext(request, env, { bare: true, maxLen: 1800 }));
      if (result) ctx?.waitUntil(sendMessenger(env, psid, result.text));
    }
  }
  return new Response("EVENT_RECEIVED");
}
async function sendMessenger(env, psid, text) {
  try {
    await fetch(`https://graph.facebook.com/v21.0/me/messages?access_token=${encodeURIComponent(env.FACEBOOK_PAGE_TOKEN)}`, {
      method: "POST", headers: { "Content-Type": "application/json" }, signal: AbortSignal.timeout(8000),
      body: JSON.stringify({ recipient: { id: psid }, messaging_type: "RESPONSE", message: { text } })
    });
  } catch { /* a failed reply is dropped; Messenger will not retry a 200 */ }
}

// X: needs a paid X API tier (Account Activity / Activity API). CRC check on GET, signed events on POST, replies with OAuth 1.0a.
async function xWebhook(request, env, ctx) {
  if (!env.X_API_SECRET) return json({ error: "The X bot is not set up yet" }, 503);
  if (request.method === "GET") {
    const crc = new URL(request.url).searchParams.get("crc_token");
    if (!crc || crc.length > 200) return json({ error: "Missing crc_token" }, 400);
    return json({ response_token: `sha256=${await hmacB64(env.X_API_SECRET, crc)}` });
  }
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const raw = await request.text();
  if (raw.length > 500000) return json({ error: "Too large" }, 413);
  const signature = request.headers.get("X-Twitter-Webhooks-Signature") || "";
  if (!safeEqual(signature, `sha256=${await hmacB64(env.X_API_SECRET, raw)}`)) return new Response("Bad signature", { status: 401 });
  let payload;
  try { payload = JSON.parse(raw); } catch { return json({ error: "Bad request" }, 400); }
  const me = String(payload?.for_user_id || "");
  let handled = 0;
  for (const post of Array.isArray(payload?.tweet_create_events) ? payload.tweet_create_events : []) {
    if (!me || post?.user?.id_str === me || post?.retweeted_status || !/^\d{1,25}$/.test(post?.id_str || "") || ++handled > 10) continue;
    if (!(post.entities?.user_mentions || []).some((m) => m?.id_str === me)) continue;
    const text = post.extended_tweet?.full_text || post.full_text || post.text || "";
    // Replies only to a recognised command, never to chatter, so the account cannot be used to spam threads.
    const result = await runBotCommand(text, botContext(request, env, { bare: true, stripMentions: true, replyUnknown: false, maxLen: 270 }));
    if (result) ctx?.waitUntil(replyOnX(env, post.id_str, result.text));
  }
  return new Response("ok");
}
async function replyOnX(env, tweetId, text) {
  if (!env.X_API_KEY || !env.X_ACCESS_TOKEN || !env.X_ACCESS_SECRET) return;
  const url = "https://api.x.com/2/tweets";
  const oauth = { oauth_consumer_key: env.X_API_KEY, oauth_nonce: crypto.randomUUID().replace(/-/g, ""), oauth_signature_method: "HMAC-SHA1",
    oauth_timestamp: String(Math.floor(Date.now() / 1000)), oauth_token: env.X_ACCESS_TOKEN, oauth_version: "1.0" };
  const base = ["POST", rfc3986(url), rfc3986(Object.keys(oauth).sort().map((k) => `${rfc3986(k)}=${rfc3986(oauth[k])}`).join("&"))].join("&");
  oauth.oauth_signature = await hmacB64(`${rfc3986(env.X_API_SECRET)}&${rfc3986(env.X_ACCESS_SECRET)}`, base, "SHA-1");
  const header = `OAuth ${Object.keys(oauth).sort().map((k) => `${rfc3986(k)}="${rfc3986(oauth[k])}"`).join(", ")}`;
  try {
    await fetch(url, { method: "POST", headers: { Authorization: header, "Content-Type": "application/json" }, signal: AbortSignal.timeout(8000),
      body: JSON.stringify({ text, reply: { in_reply_to_tweet_id: tweetId } }) });
  } catch { /* dropped on purpose: X would reject a retry as a duplicate */ }
}

/* AZURE_HUB_SOURCE */

// Replaced with a content hash by build.mjs, so an older deploy's cached pages are never served after a newer one.
const BUILD_ID = "dev";
const PAGE_TTL = 300, PROFILE_TTL = 60; // seconds a page shell may be served from the edge cache


/* ---------- 24/7 monitoring and security alerts ----------
   A cron trigger (every 5 minutes) checks the site, database, Stripe and Discord, and posts to a Discord channel when
   something breaks, keeps failing, or recovers. Security events (bad webhook signatures, server errors) alert at most
   once every 10 minutes per type. Optional secrets: ALERT_WEBHOOK_URL (a Discord webhook) and HEARTBEAT_URL (a
   healthchecks.io style ping URL that also alerts you if this Worker stops running altogether). */
const MONITOR_COOLDOWN_MS = 600000;
const MONITOR_REMIND_MS = 3600000;
async function ensureMonitorTable(env) {
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS monitor_state (key TEXT PRIMARY KEY, status TEXT NOT NULL, since INTEGER NOT NULL, last_alert INTEGER NOT NULL DEFAULT 0, detail TEXT)").run();
}
async function sendAlert(env, level, title, detail) {
  console.error(`[${level}] ${title}: ${detail}`);
  const url = env.ALERT_WEBHOOK_URL || "";
  if (!/^https:\/\/(?:discord|discordapp)\.com\/api\/webhooks\/\d+\/[\w-]+$/.test(url)) return;
  const colors = { critical: 0xff3b3b, warning: 0xf5c95c, ok: 0x5fe3a1 };
  await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: "NASER Monitor", allowed_mentions: { parse: [] },
      embeds: [{ title: String(title).slice(0, 200), description: String(detail).slice(0, 1500), color: colors[level] ?? colors.warning, timestamp: new Date().toISOString() }] }),
    signal: AbortSignal.timeout(5000) }).catch(() => {});
}
async function securityEvent(env, type, detail) {
  try {
    if (!env.DB) return;
    await ensureMonitorTable(env);
    const key = `sec:${type}`, now = Date.now();
    const row = await env.DB.prepare("SELECT last_alert FROM monitor_state WHERE key = ?").bind(key).first();
    if (row && now - row.last_alert < MONITOR_COOLDOWN_MS) return;
    await env.DB.prepare("INSERT INTO monitor_state (key, status, since, last_alert, detail) VALUES (?, 'event', ?, ?, ?) ON CONFLICT(key) DO UPDATE SET last_alert = excluded.last_alert, detail = excluded.detail")
      .bind(key, now, now, String(detail).slice(0, 300)).run();
    await sendAlert(env, "warning", `Security alert: ${type}`, detail);
  } catch { /* alerting must never break a request */ }
}
// Stripe's error type/code/message without any key material, so an alert says why a call was refused.
const stripeWhy = (body) => body?.error ? ` (${[body.error.type, body.error.code, String(body.error.message || "").replace(/\b[rs]k_(?:live|test)_\w+/g, "[key]").slice(0, 110)].filter(Boolean).join(": ")})` : "";
async function monitorChecks(env, ctx) {
  const origin = env.SITE_ORIGIN || "https://www.naser.trade";
  const results = [];
  const check = async (name, fn) => {
    try { const detail = await fn(); results.push({ name, ok: true, detail: detail || "ok" }); }
    catch (error) { results.push({ name, ok: false, detail: String(error?.message || error).slice(0, 300) }); }
  };
  const page = async (path, needle) => {
    const response = await app.fetch(new Request(origin + path), env, ctx);
    if (response.status !== 200) throw new Error(`${path} returned ${response.status}`);
    if (needle && !(await response.text()).includes(needle)) throw new Error(`${path} is missing "${needle}"`);
    return `${path} 200`;
  };
  await check("Front page", () => page("/", "Newport News"));
  await check("Results", () => page("/azure-hub/results", "Results"));
  await check("Submit", () => page("/azure-hub/submit", "Business name"));
  await check("Memberships API", async () => {
    const response = await app.fetch(new Request(origin + "/api/me"), env, ctx);
    const data = await response.json().catch(() => ({}));
    if (response.status !== 200 || data.enabled !== true) throw new Error(`/api/me status ${response.status}, enabled=${data.enabled}`);
    return "enabled";
  });
  await check("Database", async () => { await env.DB.prepare("SELECT 1 AS ok").first(); });
  await check("Stripe", async () => {
    const response = await fetch("https://api.stripe.com/v1/prices/" + encodeURIComponent(membershipPrice(env)), { headers: { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}` }, signal: AbortSignal.timeout(8000) });
    const price = await response.json().catch(() => ({}));
    if (!response.ok || price.active !== true) throw new Error(`price check ${response.status}${stripeWhy(price)}`);
    if (price.livemode !== true) throw new Error("Stripe key is not in live mode");
  });
  await check("Stripe webhook", async () => {
    const response = await fetch("https://api.stripe.com/v1/webhook_endpoints?limit=20", { headers: { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}` }, signal: AbortSignal.timeout(8000) });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(`webhook list ${response.status}${stripeWhy(data)}`);
    const live = (data.data || []).filter((endpoint) => endpoint.status === "enabled" && /\/api\/stripe\/webhook$/.test(endpoint.url));
    if (!live.length) throw new Error("no enabled Stripe webhook points at /api/stripe/webhook");
    const events = new Set(live.flatMap((endpoint) => endpoint.enabled_events || []));
    const missing = ["customer.subscription.created", "customer.subscription.updated", "customer.subscription.deleted"].filter((type) => !events.has(type) && !events.has("*"));
    if (missing.length) throw new Error(`webhook is missing events: ${missing.join(", ")}`);
  });
  await check("Discord bot", async () => {
    const response = await fetch(`https://discord.com/api/v10/guilds/${env.DISCORD_GUILD_ID}`, { headers: { Authorization: `Bot ${env.DISCORD_BOT_TOKEN}` }, signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error(`Discord returned ${response.status}`);
  });
  return results;
}
async function runMonitor(env, ctx) {
  if (!env.DB) return;
  await ensureMonitorTable(env);
  const now = Date.now();
  const results = await monitorChecks(env, ctx);
  for (const result of results) {
    const key = `check:${result.name}`;
    const row = await env.DB.prepare("SELECT status, since, last_alert, detail FROM monitor_state WHERE key = ?").bind(key).first();
    const status = result.ok ? "ok" : "fail";
    if (!row) {
      await env.DB.prepare("INSERT INTO monitor_state (key, status, since, last_alert, detail) VALUES (?, ?, ?, ?, ?)").bind(key, status, now, status === "fail" ? now : 0, result.detail).run();
      if (status === "fail") await sendAlert(env, "critical", `DOWN: ${result.name}`, result.detail);
      continue;
    }
    if (row.status !== status) {
      await env.DB.prepare("UPDATE monitor_state SET status = ?, since = ?, last_alert = ?, detail = ? WHERE key = ?").bind(status, now, now, result.detail, key).run();
      if (status === "fail") await sendAlert(env, "critical", `DOWN: ${result.name}`, result.detail);
      else await sendAlert(env, "ok", `Recovered: ${result.name}`, `Back to normal after ${Math.max(1, Math.round((now - row.since) / 60000))} min.`);
    } else if (status === "fail" && row.detail !== result.detail && now - row.last_alert <= MONITOR_REMIND_MS) {
      // Same outage, newer detail (no extra alert): keep the stored reason current.
      await env.DB.prepare("UPDATE monitor_state SET detail = ? WHERE key = ?").bind(result.detail, key).run();
    } else if (status === "fail" && now - row.last_alert > MONITOR_REMIND_MS) {
      await env.DB.prepare("UPDATE monitor_state SET last_alert = ?, detail = ? WHERE key = ?").bind(now, result.detail, key).run();
      await sendAlert(env, "critical", `Still down: ${result.name}`, `${result.detail} (down for ${Math.round((now - row.since) / 60000)} min)`);
    }
  }
  const allOk = results.every((result) => result.ok);
  const heartbeat = env.HEARTBEAT_URL || "";
  if (/^https:\/\/[\w.-]+\/[\w\/-]+$/.test(heartbeat)) {
    await fetch(allOk ? heartbeat : `${heartbeat.replace(/\/$/, "")}/fail`, { signal: AbortSignal.timeout(5000) }).catch(() => {});
  }
  return results;
}

const app = {
  async scheduled(event, env, ctx) {
    // Every 5 minutes: health checks + alerts. Daily: refresh Verified PnL wallet snapshots.
    if (event.cron === "*/5 * * * *") ctx.waitUntil(runMonitor(env, ctx));
    else ctx.waitUntil(snapshotAllWallets(env));
  },

  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    // One canonical host: sign-in cookies and same-origin checks only work on SITE_ORIGIN.
    // ALIAS_HOSTS (comma-separated, e.g. "naser.com,www.naser.com") are other domains that also 308 to the canonical host,
    // keeping path and query, so search engines fold them into one brand. Empty or unset means no aliases (nothing changes).
    if (env.SITE_ORIGIN && path !== "/api/stripe/webhook" && path !== "/api/discord/interactions" && !path.startsWith("/api/bot/")) {
      const canonical = new URL(env.SITE_ORIGIN);
      const bare = canonical.hostname.replace(/^www\./, "");
      const aliases = String(env.ALIAS_HOSTS || "").toLowerCase().split(",").map((h) => h.trim()).filter(Boolean);
      if (url.hostname !== canonical.hostname && (url.hostname === bare || url.hostname === `www.${bare}` || aliases.includes(url.hostname))) {
        return new Response(null, { status: 308, headers: { Location: `${canonical.origin}${path}${url.search}` } });
      }
    }
    // Public community link. Never forward query parameters or request bodies to Discord.
    if (path === "/azure-hub/" || path === "/azure-hub/submit/" || path === "/azure-hub/results/" || path === "/azure-hub/featured/") {
      return redirect(path.replace(/\/$/, ""));
    }
    if (path === "/home" || path === "/guide" || path === "/ads" || path === "/verify") {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return new Response("Method not allowed", { status: 405, headers: { Allow: "GET, HEAD", "Cache-Control": "no-store" } });
      }
      return redirect("/");
    }
    if (path === "/join" || path === "/join/") {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return new Response("Method not allowed", { status: 405, headers: { Allow: "GET, HEAD", "Cache-Control": "no-store" } });
      }
      return new Response(null, { status: 302, headers: { Location: "https://discord.gg/6q2w4ks72c", "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } });
    }
    if (path === "/api/markets") {
      if (request.method !== "GET") return json({ error: "Method not allowed" }, 405);
      try { return await readMarkets(request, ctx); }
      catch { return json({ error: "Live market data unavailable" }, 503); }
    }
    if (path === "/api/feed" || path === "/api/admin/theses" || path === "/api/admin/sponsors") {
      try {
        if (path === "/api/feed") {
          if (request.method !== "GET") return json({ error: "Method not allowed" }, 405);
          return await readFeed(request, env, ctx);
        }
        if (request.method !== "PUT") return json({ error: "Method not allowed" }, 405);
        if (!(await authorized(request, env.FEED_WRITE_TOKEN))) return json({ error: "Unauthorized" }, 401);
        const item = await boundedJson(request).catch(() => null);
        if (!item || !idValid(item.id) || !epoch(item.updatedAt)) return json({ error: "Invalid payload" }, 400);
        const put = path === "/api/admin/theses" ? upsertThesis : upsertSponsor;
        return await put(env.DB, item) ? json({ ok: true }) : json({ error: "Invalid payload" }, 400);
      } catch {
        return json({ error: "Feed unavailable" }, 503);
      }
    }

    if (path.startsWith("/api/wallet/")) {
      try {
        return await walletRoute(request, env, path, ctx);
      } catch {
        return json({ error: "Wallet data unavailable, try again in a minute" }, 503);
      }
    }

    if (path === "/api/referrals/me") {
      if (request.method !== "GET") return json({ error: "Method not allowed" }, 405);
      try {
        const session = env.DB ? await sessionOf(request, env) : null;
        if (!session) return json({ error: "Sign in with Discord first" }, 401);
        const profile = await env.DB.prepare("SELECT uid FROM profiles WHERE discord_id = ?").bind(session.uid).first();
        const s = await env.DB.prepare(`SELECT COUNT(*) AS friends,
          COALESCE(SUM(CASE WHEN status = 'credited' THEN amount_cents END), 0) AS credited,
          COALESCE(SUM(CASE WHEN status = 'earned' THEN amount_cents END), 0) AS pending
          FROM referrals WHERE referrer_id = ? AND status != 'void'`).bind(session.uid).first();
        return json({ link: profile ? `${siteOrigin(request, env)}/i/${profile.uid}` : null, rewardCents: REFERRAL_CENTS,
          friends: s?.friends || 0, creditedCents: s?.credited || 0, pendingCents: s?.pending || 0 });
      } catch {
        return json({ error: "Referrals unavailable" }, 503);
      }
    }

    if (path === "/api/announcement") {
      if (request.method !== "GET") return json({ error: "Method not allowed" }, 405);
      try { return await readAnnouncement(env); } catch { return json({ announcement: null }); }
    }
    if (path === "/api/announcements") {
      if (request.method !== "GET") return json({ error: "Method not allowed" }, 405);
      try { return await readAnnouncements(env); } catch { return json({ announcements: [] }); }
    }

    if (path === "/api/staff-apply") {
      try {
        if (!env.DB || !env.SESSION_SECRET) return json({ error: "Staff applications are not set up yet" }, 503);
        return await staffApplyRoute(request, env);
      } catch { return json({ error: "Staff applications unavailable" }, 503); }
    }
    if (path === "/api/discord/interactions") {
      try { return await discordInteraction(request, env); } catch { return json({ error: "Bad request" }, 400); }
    }

    if (path === "/api/bot/telegram" || path === "/api/bot/facebook" || path === "/api/bot/x") {
      try {
        if (path === "/api/bot/telegram") return await telegramWebhook(request, env);
        if (path === "/api/bot/facebook") return await facebookWebhook(request, env, ctx);
        return await xWebhook(request, env, ctx);
      } catch { return json({ error: "Bad request" }, 400); }
    }

    if (path.startsWith("/api/staff/") && path !== "/api/staff/directory") {
      try {
        if (!env.DB || !env.SESSION_SECRET) return json({ error: "Staff dashboard is not set up yet" }, 503);
        return await staffRoute(request, env, path);
      } catch {
        return json({ error: "Staff dashboard unavailable" }, 503);
      }
    }

    if (path === "/api/me" || path === "/api/stripe/webhook" || path.startsWith("/auth/") || path.startsWith("/api/membership/") || path === "/api/account/delete") {
      try {
        return await membershipRoute(request, env, path);
      } catch (error) {
        ctx.waitUntil(securityEvent(env, "memberships-error", `Memberships route ${path} threw: ${String(error?.message || error).slice(0, 200)}`));
        return json({ error: "Memberships unavailable" }, 503);
      }
    }

    if (path === "/api/azure-hub/listings" || path === "/api/azure-hub/checkout/placeholder" || path === "/api/staff/directory") {
      try {
        return await azureHubRoute(request, env, path);
      } catch {
        return json({ error: "Directory unavailable" }, 503);
      }
    }

    if (path === "/api/profile" || path.startsWith("/api/profiles/") || path === "/api/profiles-wall" || path === "/api/profiles-available" || path.startsWith("/api/avatars/") || path === "/api/admin/profiles") {
      try {
        return path === "/api/admin/profiles" ? await hideProfile(request, env) : await profileRoute(request, env, path, ctx);
      } catch (error) {
        ctx.waitUntil(securityEvent(env, "profiles-error", `Profiles route ${path} threw: ${String(error?.message || error).slice(0, 200)}`));
        return json({ error: "Profiles unavailable" }, 503);
      }
    }

    // V30.5: members report a page. Sign-in is required (no anonymous spam); 5 reports a day, one open report per page each.
    if (path === "/api/reports") {
      if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
      if (request.headers.get("Origin") !== siteOrigin(request, env)) return json({ error: "Forbidden" }, 403);
      try {
        const session = env.DB ? await sessionOf(request, env) : null;
        if (!session) return json({ error: "Sign in with Discord to send a report." }, 401);
        const item = await boundedJson(request, 4096).catch(() => null);
        const handle = typeof item?.handle === "string" ? item.handle.trim().replace(/^@/, "").replace(/^.*\/u\//, "").replace(/\/$/, "").toLowerCase() : "";
        const reasons = ["impersonation", "scam", "harassment", "adult", "spam", "other"];
        if (!HANDLE.test(handle)) return json({ error: "Type the page name, like naser.trade/u/name." }, 400);
        if (!reasons.includes(item.reason)) return json({ error: "Pick what's wrong with the page." }, 400);
        const details = typeof item.details === "string" ? stripControl(item.details, true).trim().slice(0, 501) : "";
        if (details.length > 500) return json({ error: "Keep the details to 500 characters." }, 400);
        if (item.reason === "other" && details.length < 10) return json({ error: "Tell staff what's wrong (at least a short sentence)." }, 400);
        const evidence = typeof item.evidence === "string" ? item.evidence.trim() : "";
        if (evidence && !isHttps(evidence)) return json({ error: "Evidence must be a full https:// link." }, 400);
        const page = await env.DB.prepare("SELECT discord_id FROM profiles WHERE handle = ?").bind(handle).first();
        if (!page) return json({ error: `There's no page called ${handle}.` }, 404);
        if (page.discord_id === session.uid) return json({ error: "You can't report your own page." }, 400);
        const since = Date.now() - 86400000;
        const mine = await env.DB.prepare("SELECT COUNT(*) AS n, SUM(CASE WHEN handle = ? AND status = 'open' THEN 1 ELSE 0 END) AS same FROM reports WHERE reporter_id = ? AND created_at > ?")
          .bind(handle, session.uid, since).first();
        if ((mine?.same || 0) > 0) return json({ error: "You already reported this page. Staff will look at it." }, 409);
        if ((mine?.n || 0) >= 5) return json({ error: "You can send 5 reports a day. Open a ticket in the Discord for more." }, 429);
        await env.DB.prepare("INSERT INTO reports (id, handle, reason, details, evidence_url, reporter_id, reporter_name, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
          .bind(crypto.randomUUID(), handle, item.reason, details, evidence, session.uid, session.name, Date.now()).run();
        return json({ ok: true });
      } catch {
        return json({ error: "Reports are unavailable right now. Open a ticket in the Discord." }, 503);
      }
    }

    // Keep the old public UID 1 link working while the handle URL stays canonical.
    if (/^\/u\/uid\/1\/?$/i.test(path)) {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return new Response("Method not allowed", { status: 405, headers: { Allow: "GET, HEAD" } });
      }
      return new Response(null, { status: 302, headers: {
        Location: "/u/naser", "Cache-Control": "no-store",
      } });
    }
    const profilePage = /^\/u\/[A-Za-z0-9_]{3,20}\/?$/.test(path);
    // v25 invite links: naser.trade/i/<UID> remembers the inviter for 30 days and opens the hub's plans.
    const invite = /^[/]i[/]([0-9]{1,9})[/]?$/.exec(path);
    if (invite) {
      const uid = Number(invite[1]);
      const known = env.DB ? await env.DB.prepare("SELECT 1 AS one FROM profiles WHERE uid = ? AND hidden = 0 AND eligible = 1").bind(uid).first().catch(() => null) : null;
      return redirect(`${siteOrigin(request, env)}/`, known ? [setCookie("naser_ref", String(uid), 30 * 86400)] : []);
    }

    // The public front page is the Newport News directory. /home, /guide, /ads and /verify redirect above.
    const directoryHome = path === "/" || path === "/azure-hub";
    const hubPage = false;
    const asset = directoryHome ? pages["/azure-hub"] : profilePage ? pages["/profile.html"] : Object.hasOwn(pages, path) ? pages[path] : null;
    // Static files (CSS, JS, images, robots, sitemap) live in Workers Assets and are normally answered before this
    // Worker runs; this fallback only covers a request that reaches the Worker for one of them.
    if (!asset) return env.ASSETS ? env.ASSETS.fetch(request) : new Response("Page not found", { status: 404 });
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method not allowed", { status: 405, headers: { Allow: "GET, HEAD" } });
    }
    // The page shells (home, guide, legal pages, /u/*) are the same for everyone, so they are kept at the edge for a few
    // minutes instead of being rebuilt (and the profile card re-read from D1) on every visit. Browsers still revalidate.
    const cache = globalThis.caches?.default;
    const cacheable = cache && request.method === "GET" && (profilePage || directoryHome || LEGAL_PAGE_PATHS.has(path));
    const edgeKey = new Request(`https://cache.naser.internal/page/${BUILD_ID}${path.toLowerCase().replace(/\/$/, "") || "/"}`);
    let body = null;
    if (cacheable) {
      const hit = await cache.match(edgeKey).catch(() => null);
      if (hit) body = await hit.text();
    }
    if (body === null) {
      // Profile links unfurl with that person's name, bio, avatar and color (Discord, X, iMessage…).
      body = profilePage || hubPage ? await withProfileCard(asset.body, hubPage ? "/u/naser" : path, env) : asset.body;
      if (hubPage) {
        const origin = env.SITE_ORIGIN || "https://www.naser.trade";
        body = body.replace('<meta name="robots" content="noindex">', '<meta name="robots" content="index, follow">')
          .replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${origin}/">`)
          .replace(/(<meta property="og:url" content=")[^"]*(">)/, `$1${origin}/$2`);
        // The public homepage represents the service, not the owner's individual profile.
        const brandTitle = "Naser Services (NASER HQ) | Your own page. One link.";
        const brandDescription = "Naser Services (NASER HQ) is an online service for creating shareable profile pages with social links, gaming profiles and community roles.";
        const brandTags = [
          ["name", "description", brandDescription],
          ["property", "og:type", "website"], ["property", "og:site_name", "Naser Services"],
          ["property", "og:title", brandTitle], ["property", "og:description", brandDescription],
          ["property", "og:url", origin + "/"], ["property", "og:image", origin + "/hero.jpg"],
          ["name", "twitter:card", "summary_large_image"], ["name", "twitter:title", brandTitle],
          ["name", "twitter:description", brandDescription], ["name", "twitter:image", origin + "/hero.jpg"]
        ];
        for (const [attr, key] of brandTags) {
          body = body.replace(new RegExp('<meta\\s+' + attr + '="' + key + '"[^>]*>\\s*', "g"), "");
        }
        body = body.replace(/<title>[^<]*<\/title>/, "<title>" + escapeHtml(brandTitle) + "</title>")
          .replace("</head>", brandTags.map(([attr, key, value]) => '  <meta ' + attr + '="' + key + '" content="' + escapeHtml(value) + '">').join("\n") + "\n</head>");
        // When the profile card could not be built (no database, hidden profile) there is no canonical tag yet: add it.
        if (!/rel="canonical"/.test(body)) body = body.replace("</head>", `  <link rel="canonical" href="${origin}/">\n</head>`);
      }
      if (cacheable) {
        const store = cache.put(edgeKey, new Response(body, { headers: { "Content-Type": asset.type, "Cache-Control": `public, max-age=${profilePage || hubPage ? PROFILE_TTL : PAGE_TTL}` } })).catch(() => {});
        if (ctx?.waitUntil) ctx.waitUntil(store); else await store;
      }
    }
    return new Response(request.method === "HEAD" ? null : body, { headers: {
      "Content-Type": asset.type,
      "Cache-Control": hubPage || profilePage ? "no-cache" : "public, max-age=300",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      "Strict-Transport-Security": "max-age=31536000",
      "X-Frame-Options": "DENY",
      // Only this site's scripts (plus the Metricool tracker) run; no inline script, plugins or framing.
      // Inline styles are allowed because the page builder uses style attributes for its color swatches.
      "Content-Security-Policy": "default-src 'self'; script-src 'self' https://tracker.metricool.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
        "img-src 'self' data: https:; media-src 'self' https:; frame-src https://open.spotify.com https://w.soundcloud.com https://www.youtube-nocookie.com; connect-src 'self' https://tracker.metricool.com https://api.geckoterminal.com https://api.dexscreener.com; font-src 'self' https://fonts.gstatic.com; " +
        "object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests",
      "Cross-Origin-Opener-Policy": "same-origin",
      "X-Permitted-Cross-Domain-Policies": "none",
      "Permissions-Policy": "camera=(), microphone=(), geolocation=()"
    } });
  }
};
export default app;
