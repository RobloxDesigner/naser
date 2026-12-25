import { SESSION_COOKIE, STATE_COOKIE, SESSION_MS, clean, nowIso, newId, memberIdFor, redirect, readCookie, setCookie, sessionsReady, signValue, verifyValue, revokeSession, isSuspended } from "./lib.mjs";

export const PROVIDERS = {
  google: {
    label: "Google or YouTube",
    ready: (env) => Boolean(clean(env.GOOGLE_CLIENT_ID) && clean(env.GOOGLE_CLIENT_SECRET)),
    authorize(env, redirectUri, state) {
      const u = new URL("https://accounts.google.com/o/oauth2/v2/auth");
      u.search = new URLSearchParams({ client_id: clean(env.GOOGLE_CLIENT_ID), redirect_uri: redirectUri, response_type: "code", scope: "openid profile", state, prompt: "select_account" }).toString();
      return u.toString();
    },
    async identify(env, code, redirectUri, fetcher) {
      const tokenRes = await fetcher("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ code, client_id: clean(env.GOOGLE_CLIENT_ID), client_secret: clean(env.GOOGLE_CLIENT_SECRET), redirect_uri: redirectUri, grant_type: "authorization_code" })
      });
      if (!tokenRes.ok) return null;
      const token = await tokenRes.json();
      if (!token.access_token) return null;
      const me = await fetcher("https://openidconnect.googleapis.com/v1/userinfo", { headers: { authorization: "Bearer " + token.access_token } });
      if (!me.ok) return null;
      const info = await me.json();
      return info.sub ? { sub: String(info.sub), name: clean(info.name || info.given_name || "Google member", 60) } : null;
    }
  },
  apple: {
    label: "Apple",
    ready: (env) => Boolean(clean(env.APPLE_CLIENT_ID) && clean(env.APPLE_TEAM_ID) && clean(env.APPLE_KEY_ID) && clean(env.APPLE_PRIVATE_KEY, 4e3)),
    authorize(env, redirectUri, state) {
      const u = new URL("https://appleid.apple.com/auth/authorize");
      u.search = new URLSearchParams({ client_id: clean(env.APPLE_CLIENT_ID), redirect_uri: redirectUri, response_type: "code", response_mode: "query", state }).toString();
      return u.toString();
    },
    async identify(env, code, redirectUri, fetcher) {
      const secret = await appleClientSecret(env);
      if (!secret) return null;
      const tokenRes = await fetcher("https://appleid.apple.com/auth/token", {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ client_id: clean(env.APPLE_CLIENT_ID), client_secret: secret, code, grant_type: "authorization_code", redirect_uri: redirectUri })
      });
      if (!tokenRes.ok) return null;
      const token = await tokenRes.json();
      const claims = decodeJwtPayload(token.id_token);
      if (!claims || claims.iss !== "https://appleid.apple.com" || claims.aud !== clean(env.APPLE_CLIENT_ID) || !claims.sub) return null;
      return { sub: String(claims.sub), name: "Apple member" };
    }
  },
  meta: {
    label: "Facebook",
    ready: (env) => Boolean(clean(env.META_APP_ID) && clean(env.META_APP_SECRET)),
    authorize(env, redirectUri, state) {
      const u = new URL("https://www.facebook.com/v26.0/dialog/oauth");
      u.search = new URLSearchParams({ client_id: clean(env.META_APP_ID), redirect_uri: redirectUri, state, scope: "public_profile", response_type: "code" }).toString();
      return u.toString();
    },
    async identify(env, code, redirectUri, fetcher) {
      const t = new URL("https://graph.facebook.com/v26.0/oauth/access_token");
      t.search = new URLSearchParams({ client_id: clean(env.META_APP_ID), client_secret: clean(env.META_APP_SECRET), redirect_uri: redirectUri, code }).toString();
      const tokenRes = await fetcher(t.toString());
      if (!tokenRes.ok) return null;
      const token = await tokenRes.json();
      if (!token.access_token) return null;
      const me = await fetcher("https://graph.facebook.com/me?fields=id,name", { headers: { authorization: "Bearer " + token.access_token } });
      if (!me.ok) return null;
      const info = await me.json();
      return info.id ? { sub: String(info.id), name: clean(info.name || "Facebook member", 60) } : null;
    }
  },
  discord: {
    label: "Discord",
    ready: (env) => Boolean(clean(env.DISCORD_CLIENT_ID) && clean(env.DISCORD_CLIENT_SECRET)),
    authorize(env, redirectUri, state) {
      const u = new URL("https://discord.com/oauth2/authorize");
      u.search = new URLSearchParams({ client_id: clean(env.DISCORD_CLIENT_ID), redirect_uri: redirectUri, response_type: "code", scope: "identify", state, prompt: "none" }).toString();
      return u.toString();
    },
    async identify(env, code, redirectUri, fetcher) {
      const tokenRes = await fetcher("https://discord.com/api/oauth2/token", {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ client_id: clean(env.DISCORD_CLIENT_ID), client_secret: clean(env.DISCORD_CLIENT_SECRET), grant_type: "authorization_code", code, redirect_uri: redirectUri })
      });
      if (!tokenRes.ok) return null;
      const token = await tokenRes.json();
      if (!token.access_token) return null;
      const me = await fetcher("https://discord.com/api/users/@me", { headers: { authorization: "Bearer " + token.access_token } });
      if (!me.ok) return null;
      const info = await me.json();
      return info.id ? { sub: String(info.id), name: clean(info.global_name || info.username || "Discord member", 60) } : null;
    }
  },
  tiktok: {
    label: "TikTok",
    ready: (env) => Boolean(clean(env.TIKTOK_CLIENT_KEY) && clean(env.TIKTOK_CLIENT_SECRET)),
    authorize(env, redirectUri, state) {
      const u = new URL("https://www.tiktok.com/v2/auth/authorize/");
      u.search = new URLSearchParams({ client_key: clean(env.TIKTOK_CLIENT_KEY), redirect_uri: redirectUri, state, scope: "user.info.basic", response_type: "code" }).toString();
      return u.toString();
    },
    async identify(env, code, redirectUri, fetcher) {
      const tokenRes = await fetcher("https://open.tiktokapis.com/v2/oauth/token/", {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ client_key: clean(env.TIKTOK_CLIENT_KEY), client_secret: clean(env.TIKTOK_CLIENT_SECRET), code, grant_type: "authorization_code", redirect_uri: redirectUri })
      });
      if (!tokenRes.ok) return null;
      const token = await tokenRes.json();
      if (!token.access_token || !token.open_id) return null;
      const me = await fetcher("https://open.tiktokapis.com/v2/user/info/?fields=open_id,display_name", { headers: { authorization: "Bearer " + token.access_token } });
      let name = "TikTok member";
      if (me.ok) {
        const info = await me.json();
        name = clean(info?.data?.user?.display_name || name, 60);
      }
      return { sub: String(token.open_id), name };
    }
  }
};
export function readyProviders(env) {
  return Object.entries(PROVIDERS).filter(([, p]) => p.ready(env)).map(([id, p]) => ({ id, label: p.label }));
}
function callbackUrl(request, provider) {
  return new URL(request.url).origin + "/hq/auth/" + provider + "/callback";
}
function b64urlJson(obj) {
  return btoa(JSON.stringify(obj)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function decodeJwtPayload(jwt) {
  const parts = String(jwt || "").split(".");
  if (parts.length !== 3 || !/^[A-Za-z0-9_-]+$/.test(parts[1])) return null;
  try {
    const s = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(s + "===".slice((s.length + 3) % 4)));
  } catch {
    return null;
  }
}
async function appleClientSecret(env) {
  try {
    const pem = clean(env.APPLE_PRIVATE_KEY, 4e3).replace(/\\n/g, "\n").replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
    const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
    const key = await crypto.subtle.importKey("pkcs8", der, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
    const now = Math.floor(Date.now() / 1e3);
    const head = b64urlJson({ alg: "ES256", kid: clean(env.APPLE_KEY_ID) });
    const body = b64urlJson({ iss: clean(env.APPLE_TEAM_ID), iat: now, exp: now + 300, aud: "https://appleid.apple.com", sub: clean(env.APPLE_CLIENT_ID) });
    const sig = new Uint8Array(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, new TextEncoder().encode(head + "." + body)));
    let bin = "";
    for (const b of sig) bin += String.fromCharCode(b);
    return head + "." + body + "." + btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  } catch {
    return "";
  }
}
const NEXT_PATHS = /^\/(hq(\/[a-z0-9/_-]*)?)?$/;
function safeNext(value) {
  const v = clean(value, 120);
  return NEXT_PATHS.test(v) ? v : "/hq/dashboard";
}
export async function startSignIn(request, env, provider) {
  const p = PROVIDERS[provider];
  if (!p || !p.ready(env) || !await sessionsReady(env) || !env.DB) return redirect("/hq/signin?error=unavailable");
  const nonce = newId("st");
  const next = safeNext(new URL(request.url).searchParams.get("next"));
  const stateToken = await signValue(env, provider + "|" + nonce + "|" + next, Date.now() + 10 * 60 * 1e3);
  return redirect(p.authorize(env, callbackUrl(request, provider), nonce), { "set-cookie": setCookie(STATE_COOKIE, stateToken, 600) });
}
export async function finishSignIn(request, env, provider, fetcher = fetch) {
  const p = PROVIDERS[provider];
  const url = new URL(request.url);
  const clearState = setCookie(STATE_COOKIE, "", 0);
  if (!p || !p.ready(env) || !env.DB) return redirect("/hq/signin?error=unavailable", { "set-cookie": clearState });
  const saved = await verifyValue(env, readCookie(request, STATE_COOKIE));
  const [savedProvider, savedNonce, next] = saved.split("|");
  const code = clean(url.searchParams.get("code"), 2e3);
  if (!saved || savedProvider !== provider || savedNonce !== url.searchParams.get("state") || !code) {
    return redirect("/hq/signin?error=failed", { "set-cookie": clearState });
  }
  let who = null;
  try {
    who = await p.identify(env, code, callbackUrl(request, provider), fetcher);
  } catch {
    who = null;
  }
  if (!who) return redirect("/hq/signin?error=failed", { "set-cookie": clearState });
  let row = await env.DB.prepare("SELECT id, created_at FROM hq_members WHERE provider = ? AND provider_sub = ?").bind(provider, who.sub).first();
  if (!row) {
    const id = await memberIdFor(env, provider, who.sub);
    if (await isSuspended(env, id)) return redirect("/hq/signin?error=suspended", { "set-cookie": clearState });
    const createdAt = nowIso();
    await env.DB.prepare("INSERT INTO hq_members (id, provider, provider_sub, display_name, created_at) VALUES (?, ?, ?, ?, ?)").bind(id, provider, who.sub, who.name, createdAt).run();
    row = { id, created_at: createdAt };
  } else {
    await env.DB.prepare("UPDATE hq_members SET display_name = ? WHERE id = ?").bind(who.name, row.id).run();
  }
  if (await isSuspended(env, row.id)) return redirect("/hq/signin?error=suspended", { "set-cookie": clearState });
  const session = await signValue(env, `${row.id}|${row.created_at}`, Date.now() + SESSION_MS);
  const headers = new Headers({ location: safeNext(next), "cache-control": "no-store" });
  headers.append("set-cookie", clearState);
  headers.append("set-cookie", setCookie(SESSION_COOKIE, session, Math.floor(SESSION_MS / 1e3)));
  return new Response(null, { status: 303, headers });
}
export async function signOut(request, env) {
  const clear = { "set-cookie": setCookie(SESSION_COOKIE, "", 0) };
  try {
    await revokeSession(request, env);
  } catch (err) {
    console.error("sign-out failed", err);
    return redirect("/hq/signin?error=signout", clear);
  }
  return redirect("/", clear);
}
