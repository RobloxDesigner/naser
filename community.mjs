// Community lobby. Pure checks at the top are safe to import in tests.
// The route below runs inside the Worker (build.mjs pastes this file into worker.mjs)
// and uses that file's json, sessionOf, staffLevel, stripControl, and HANDLE.

export const CHAT_MAX = 280;
export const KUDOS_MAX = 80;
export const POLL_QUESTION_MAX = 120;
export const POLL_OPTION_MAX = 40;
export const BURST_KINDS = ["confetti", "hype", "fire", "gg"];
export const REPORT_REASONS = ["harassment", "spam", "links", "adult", "other"];
const PRESENCE_MS = 120000;
const PRESENCE_WRITE_MS = 75000;
const PRESENCE_CAP = 80;
const BURST_GLOBAL_CAP = 24;
const HYPE_WINDOW_MS = 15 * 60000;
const MESSAGE_WINDOW = 40;

const PROFANITY = ["fuck", "shit", "bitch", "asshole", "dick", "cock", "pussy", "cunt", "nigger", "nigga", "faggot", "fag", "retard", "slut", "whore", "porn", "nude", "nudes", "nsfw", "sex"];
const LINK_RE = /(?:https?:\/\/|www\d*\.|discord\.gg\/|discord\.com\/invite\/|t\.me\/|naser\.trade\b|\b[a-z0-9][a-z0-9-]{1,}\.(?:com|net|org|gg|io|xyz|me|link|app|tv|co|ru|ly)\b|\bdot\s+(?:com|gg|net|org|io)\b)/i;

export function normalizeChat(value) {
  return String(value).normalize("NFKC").toLowerCase()
    .replace(/[@4]/g, "a")
    .replace(/3/g, "e")
    .replace(/[!1|]/g, "i")
    .replace(/0/g, "o")
    .replace(/[5$]/g, "s")
    .replace(/7/g, "t")
    .replace(/[^a-z]+/g, " ")
    .trim();
}

export function findProfanity(value) {
  const spaced = normalizeChat(value);
  if (!spaced) return null;
  const tokens = new Set(spaced.split(/\s+/));
  for (const word of PROFANITY) if (tokens.has(word)) return word;
  const collapsed = spaced.replace(/ /g, "");
  for (const word of PROFANITY) if (word.length >= 4 && collapsed.includes(word)) return word;
  return null;
}

export function hasLink(value) {
  return LINK_RE.test(String(value));
}

export function checkText(value, max) {
  if (typeof value !== "string") return "Type a message.";
  const text = value.trim();
  if (!text) return "Type a message.";
  if ([...text].length > max) return `Keep it to ${max} characters.`;
  if (hasLink(text)) return "Links stay off the lobby. Open someone's page from Visit a member.";
  if (findProfanity(text)) return "That isn't allowed here. NASER community is 13+.";
  return null;
}

export function hypeScore(parts) {
  const messages = Number(parts.messages) || 0;
  const bursts = Number(parts.bursts) || 0;
  const kudos = Number(parts.kudos) || 0;
  const votes = Number(parts.votes) || 0;
  const here = Number(parts.here) || 0;
  const raw = messages * 4 + bursts * 2 + kudos * 5 + votes * 3 + Math.min(here, 40);
  return Math.max(0, Math.min(100, raw));
}

export function spotlightPick(rows, now) {
  if (!rows?.length) return null;
  const day = Math.floor(Number(now) / 86400000);
  const index = Number((BigInt(day) * 1103515245n + 12345n) % BigInt(rows.length));
  return rows[index];
}

// One lobby. WebSocket hibernation fans out events. D1 is the record; if this
// binding is missing, the HTTP routes still work and browsers poll.
export class CommunityRoom {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env;
  }

  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname.endsWith("/broadcast") && request.method === "POST") {
      const payload = await request.text();
      let sent = 0;
      for (const socket of this.ctx.getWebSockets()) {
        try { socket.send(payload); sent += 1; } catch { /* already gone */ }
      }
      return Response.json({ ok: true, sent });
    }
    if (url.pathname.endsWith("/count") && request.method === "GET") {
      return Response.json({ sockets: this.ctx.getWebSockets().length });
    }
    if (request.headers.get("Upgrade") !== "websocket") return new Response("Expected WebSocket", { status: 426 });
    if (this.ctx.getWebSockets().length >= 150) {
      return Response.json({ error: "The live room is full. This page will keep checking.", poll: true }, { status: 503 });
    }
    const pair = new WebSocketPair();
    this.ctx.acceptWebSocket(pair[1]);
    return new Response(null, { status: 101, webSocket: pair[0] });
  }

  async webSocketMessage() { /* receive-only: chat is posted over HTTP so filters always run */ }
  async webSocketClose() {}
  async webSocketError() {}
}

function roomStub(env) {
  if (!env.COMMUNITY?.idFromName || !env.COMMUNITY?.get) return null;
  try { return env.COMMUNITY.get(env.COMMUNITY.idFromName("lobby")); } catch { return null; }
}

async function fanout(env, event) {
  const stub = roomStub(env);
  if (!stub) return;
  await stub.fetch("https://community.internal/broadcast", { method: "POST", body: JSON.stringify(event) }).catch(() => {});
}

function setupError(error) {
  const missing = /no such table: community_/.test(String(error?.message || error));
  return json({
    error: missing
      ? "Community tables are not in this database yet. Apply migrations/0015_community.sql."
      : "Community is unavailable. This page will keep checking.",
    poll: true
  }, 503);
}

function cleanLine(value, max, multiline) {
  if (typeof value !== "string") return "";
  return stripControl(value, multiline).trim().replace(/\n{3,}/g, "\n\n").slice(0, max);
}

function publicMessage(row) {
  const handle = HANDLE.test(row.handle) ? row.handle : "";
  return {
    id: row.id,
    handle,
    name: cleanLine(row.display_name, 40, false) || "Member",
    body: cleanLine(row.body, CHAT_MAX, true),
    at: row.created_at
  };
}

async function countOf(env, sql, ...args) {
  const row = await env.DB.prepare(sql).bind(...args).first();
  return row?.n || 0;
}

async function memberOf(env, session, writing) {
  if (!session) return { error: json({ error: "Sign in with Discord first." }, 401) };
  const profile = await env.DB.prepare("SELECT uid, discord_id, handle, display_name, eligible, hidden FROM profiles WHERE discord_id = ?").bind(session.uid).first();
  if (!profile || !profile.eligible) return { error: json({ error: "You need a NASER HQ member page to use community." }, 403) };
  if (profile.hidden) return { error: json({ error: "Your page is hidden, so community posting is off." }, 403) };
  if (!writing) return { profile };
  const ban = await env.DB.prepare("SELECT until_at FROM community_bans WHERE discord_id = ?").bind(session.uid).first();
  if (ban && (ban.until_at == null || ban.until_at > Date.now())) return { error: json({ error: "You are banned from community chat." }, 403) };
  const mute = await env.DB.prepare("SELECT until_at FROM community_mutes WHERE discord_id = ?").bind(session.uid).first();
  if (mute && mute.until_at > Date.now()) {
    return { error: json({ error: "You are muted.", mutedUntil: mute.until_at }, 403), profile };
  }
  return { profile };
}

async function activity(env, since) {
  return {
    messages: await countOf(env, "SELECT COUNT(*) AS n FROM community_messages WHERE created_at > ? AND deleted_at IS NULL", since),
    bursts: await countOf(env, "SELECT COUNT(*) AS n FROM community_bursts WHERE created_at > ?", since),
    kudos: await countOf(env, "SELECT COUNT(*) AS n FROM community_kudos WHERE created_at > ?", since),
    votes: await countOf(env, "SELECT COUNT(*) AS n FROM community_votes WHERE created_at > ?", since)
  };
}

async function presenceCount(env, now) {
  const since = now - PRESENCE_MS;
  return {
    here: await countOf(env, "SELECT COUNT(*) AS n FROM community_presence WHERE seen_at > ?", since),
    members: await countOf(env, "SELECT COUNT(DISTINCT discord_id) AS n FROM community_presence WHERE seen_at > ? AND discord_id IS NOT NULL", since)
  };
}

async function currentPoll(env, session) {
  const poll = await env.DB.prepare("SELECT id, question, options, ends_at, closed FROM community_polls ORDER BY id DESC LIMIT 1").first();
  if (!poll) return null;
  const closed = Boolean(poll.closed) || poll.ends_at <= Date.now();
  let options = [];
  try { options = JSON.parse(poll.options); } catch { options = []; }
  if (!Array.isArray(options)) options = [];
  const { results } = await env.DB.prepare("SELECT option_index AS idx, COUNT(*) AS n FROM community_votes WHERE poll_id = ? GROUP BY option_index").bind(poll.id).all();
  const counts = options.map(() => 0);
  for (const row of results || []) if (counts[row.idx] != null) counts[row.idx] = row.n;
  let voted = null;
  if (session) {
    const vote = await env.DB.prepare("SELECT option_index AS idx FROM community_votes WHERE poll_id = ? AND discord_id = ?").bind(poll.id, session.uid).first();
    if (vote) voted = vote.idx;
  }
  return {
    id: poll.id,
    question: cleanLine(poll.question, POLL_QUESTION_MAX, false),
    options: options.map((option) => cleanLine(String(option), POLL_OPTION_MAX, false)),
    counts,
    endsAt: poll.ends_at,
    closed,
    voted
  };
}

async function spotlightOf(env, now) {
  try {
    const pin = await env.DB.prepare("SELECT value FROM bot_settings WHERE key = 'spotlight'").first();
    if (pin?.value && HANDLE.test(pin.value)) {
      const pinned = await env.DB.prepare("SELECT handle, display_name AS name, substr(bio, 1, 160) AS bio FROM profiles WHERE handle = ? AND hidden = 0 AND eligible = 1").bind(pin.value).first();
      if (pinned) return { handle: pinned.handle, name: cleanLine(pinned.name, 40, false) || pinned.handle, bio: cleanLine(pinned.bio || "", 160, true), pinned: true };
    }
  } catch { /* spotlight pin is optional until migration 0016 */ }
  const { results } = await env.DB.prepare(`SELECT p.uid, p.handle, p.display_name AS name, substr(p.bio, 1, 160) AS bio
    FROM profiles p JOIN community_prefs c ON c.discord_id = p.discord_id
    WHERE c.spotlight = 1 AND p.hidden = 0 AND p.eligible = 1 ORDER BY p.uid`).all();
  const row = spotlightPick(results || [], now);
  if (!row || !HANDLE.test(row.handle)) return null;
  return { handle: row.handle, name: cleanLine(row.name, 40, false) || row.handle, bio: cleanLine(row.bio || "", 160, true) };
}

async function liveState(env, session) {
  const now = Date.now();
  const since = now - HYPE_WINDOW_MS;
  const [presence, parts, poll, spotlight] = await Promise.all([
    presenceCount(env, now),
    activity(env, since),
    currentPoll(env, session),
    spotlightOf(env, now)
  ]);
  const { results } = await env.DB.prepare(`SELECT id, handle, display_name, body, created_at FROM community_messages
    WHERE deleted_at IS NULL ORDER BY id DESC LIMIT ?`).bind(MESSAGE_WINDOW).all();
  const burstSince = now - 20000;
  const bursts = await env.DB.prepare("SELECT id, kind, created_at AS at FROM community_bursts WHERE created_at > ? ORDER BY id ASC LIMIT 12").bind(burstSince).all();
  let sockets = 0;
  const stub = roomStub(env);
  if (stub) {
    try { sockets = (await (await stub.fetch("https://community.internal/count")).json()).sockets || 0; } catch { sockets = 0; }
  }
  return {
    here: Math.max(presence.here, sockets),
    members: presence.members,
    hype: hypeScore({ ...parts, here: Math.max(presence.here, sockets) }),
    messages: (results || []).map(publicMessage).reverse(),
    bursts: (bursts.results || []).filter((row) => BURST_KINDS.includes(row.kind)),
    poll,
    spotlight,
    pollMs: 4000
  };
}

async function pruneCommunity(env, now) {
  const row = await env.DB.prepare("SELECT updated_at FROM community_signal WHERE id = 1").first();
  if (row && now - row.updated_at < 600000) return;
  const updated = await env.DB.prepare("UPDATE community_signal SET updated_at = ? WHERE id = 1 AND updated_at = ?").bind(now, row?.updated_at ?? 0).run();
  if (!updated?.meta?.changes) return;
  await env.DB.prepare("DELETE FROM community_messages WHERE created_at < ?").bind(now - 14 * 86400000).run();
  await env.DB.prepare("DELETE FROM community_bursts WHERE created_at < ?").bind(now - 86400000).run();
  await env.DB.prepare("DELETE FROM community_presence WHERE seen_at < ?").bind(now - 3600000).run();
  await env.DB.prepare("DELETE FROM community_mutes WHERE until_at < ?").bind(now).run();
  await env.DB.prepare("DELETE FROM community_bans WHERE until_at IS NOT NULL AND until_at < ?").bind(now).run();
}

async function requireOrigin(request, env) {
  if (request.headers.get("Origin") !== siteOrigin(request, env)) return json({ error: "Forbidden" }, 403);
  return null;
}

async function readItem(request) {
  const item = await boundedJson(request, 4096).catch(() => null);
  if (!item || typeof item !== "object" || Array.isArray(item)) return null;
  return item;
}

async function punishable(env, level, targetId) {
  if (isOwner(env, targetId) || (await staffLevel(env, targetId))) return level === "owner";
  return true;
}

export async function communityForget(env, discordId) {
  if (!env.DB || !discordId) return;
  await env.DB.prepare("UPDATE community_messages SET display_name = 'Deleted member', handle = '', discord_id = 'deleted' WHERE discord_id = ?").bind(discordId).run();
  await env.DB.prepare("DELETE FROM community_kudos WHERE from_id = ? OR to_id = ?").bind(discordId, discordId).run();
  await env.DB.prepare("DELETE FROM community_prefs WHERE discord_id = ?").bind(discordId).run();
  await env.DB.prepare("DELETE FROM community_presence WHERE discord_id = ?").bind(discordId).run();
  await env.DB.prepare("DELETE FROM community_votes WHERE discord_id = ?").bind(discordId).run();
  await env.DB.prepare("UPDATE community_reports SET reporter_id = 'deleted' WHERE reporter_id = ?").bind(discordId).run();
}

export async function communityRoute(request, env, path) {
  const url = new URL(request.url);
  const session = await sessionOf(request, env);

  if (path.includes("/dm")) return json({ error: "Private messages are off. Community chat is one public lobby." }, 404);

  if (path === "/api/community/ws") {
    const stub = roomStub(env);
    if (!stub) return json({ error: "Live updates are off. This page will keep checking.", poll: true }, 503);
    try { return await stub.fetch(request); } catch { return json({ error: "Live updates are off. This page will keep checking.", poll: true }, 503); }
  }

  if (path === "/api/community/live" && request.method === "GET") {
    const state = await liveState(env, session);
    return json(state);
  }

  if (path === "/api/community/me" && request.method === "GET") {
    if (!session) return json({ signedIn: false, staff: false });
    const profile = await env.DB.prepare("SELECT handle, eligible, hidden FROM profiles WHERE discord_id = ?").bind(session.uid).first();
    const prefs = await env.DB.prepare("SELECT discover, spotlight FROM community_prefs WHERE discord_id = ?").bind(session.uid).first();
    const mute = await env.DB.prepare("SELECT until_at FROM community_mutes WHERE discord_id = ?").bind(session.uid).first();
    const ban = await env.DB.prepare("SELECT until_at FROM community_bans WHERE discord_id = ?").bind(session.uid).first();
    const level = await staffLevel(env, session.uid);
    let openReports = 0;
    if (level) openReports = await countOf(env, `SELECT COUNT(*) AS n FROM community_reports r
      JOIN community_messages m ON m.id = r.message_id WHERE m.deleted_at IS NULL`);
    return json({
      signedIn: true,
      handle: profile && HANDLE.test(profile.handle) ? profile.handle : "",
      eligible: Boolean(profile?.eligible) && !profile?.hidden,
      staff: Boolean(level),
      level: level || null,
      discover: Boolean(prefs?.discover),
      spotlight: Boolean(prefs?.spotlight),
      mutedUntil: mute && mute.until_at > Date.now() ? mute.until_at : null,
      banned: Boolean(ban && (ban.until_at == null || ban.until_at > Date.now())),
      openReports
    });
  }

  if (path === "/api/community/discover" && request.method === "GET") {
    const offset = Math.max(0, Math.min(200, Number(url.searchParams.get("offset")) || 0));
    const { results } = await env.DB.prepare(`SELECT p.handle, p.display_name AS name, substr(p.bio, 1, 140) AS bio
      FROM profiles p JOIN community_prefs c ON c.discord_id = p.discord_id
      WHERE c.discover = 1 AND p.hidden = 0 AND p.eligible = 1
      ORDER BY p.updated_at DESC LIMIT 12 OFFSET ?`).bind(offset).all();
    const people = (results || []).filter((row) => HANDLE.test(row.handle)).map((row) => ({
      handle: row.handle,
      name: cleanLine(row.name, 40, false) || row.handle,
      bio: cleanLine(row.bio || "", 140, true)
    }));
    return json({ people });
  }

  if (path === "/api/community/random" && request.method === "GET") {
    const row = await env.DB.prepare(`SELECT p.handle, p.display_name AS name FROM profiles p
      JOIN community_prefs c ON c.discord_id = p.discord_id
      WHERE c.discover = 1 AND p.hidden = 0 AND p.eligible = 1 ORDER BY RANDOM() LIMIT 1`).first();
    if (!row || !HANDLE.test(row.handle)) return json({ profile: null });
    return json({ profile: { handle: row.handle, name: cleanLine(row.name, 40, false) || row.handle } });
  }

  if (path === "/api/community/kudos" && request.method === "GET") {
    const handle = String(url.searchParams.get("handle") || "").toLowerCase();
    if (!HANDLE.test(handle)) return json({ error: "Unknown page." }, 400);
    const target = await env.DB.prepare("SELECT discord_id, hidden, eligible FROM profiles WHERE handle = ?").bind(handle).first();
    if (!target || target.hidden || !target.eligible) return json({ total: 0, items: [] });
    const total = await countOf(env, "SELECT COUNT(*) AS n FROM community_kudos WHERE to_id = ?", target.discord_id);
    const { results } = await env.DB.prepare(`SELECT k.note, k.created_at AS at, p.handle, p.display_name AS name, p.hidden
      FROM community_kudos k LEFT JOIN profiles p ON p.discord_id = k.from_id
      WHERE k.to_id = ? ORDER BY k.created_at DESC LIMIT 12`).bind(target.discord_id).all();
    const items = (results || []).map((row) => ({
      handle: row.hidden || !HANDLE.test(row.handle || "") ? "" : row.handle,
      name: row.hidden || !row.name ? "Member" : cleanLine(row.name, 40, false),
      note: cleanLine(row.note || "", KUDOS_MAX, false),
      at: row.at
    }));
    return json({ total, items });
  }

  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const forbidden = await requireOrigin(request, env);
  if (forbidden) return forbidden;
  const item = await readItem(request);
  if (!item) return json({ error: "Invalid payload" }, 400);

  if (path === "/api/community/here") {
    const token = String(item.token || "");
    if (!/^[a-f0-9]{16,64}$/.test(token)) return json({ error: "Bad presence token." }, 400);
    const now = Date.now();
    const existing = await env.DB.prepare("SELECT seen_at FROM community_presence WHERE token = ?").bind(token).first();
    const presence = await presenceCount(env, now);
    if (!existing && presence.here >= PRESENCE_CAP) return json({ ...presence, capped: true, hype: hypeScore({ ...(await activity(env, now - HYPE_WINDOW_MS)), here: presence.here }) });
    if (existing && now - existing.seen_at < PRESENCE_WRITE_MS) {
      return json({ ...presence, hype: hypeScore({ ...(await activity(env, now - HYPE_WINDOW_MS)), here: presence.here }) });
    }
    const discordId = session ? session.uid : null;
    await env.DB.prepare(`INSERT INTO community_presence (token, discord_id, seen_at) VALUES (?, ?, ?)
      ON CONFLICT(token) DO UPDATE SET discord_id = excluded.discord_id, seen_at = excluded.seen_at`).bind(token, discordId, now).run();
    const next = await presenceCount(env, now);
    return json({ ...next, hype: hypeScore({ ...(await activity(env, now - HYPE_WINDOW_MS)), here: next.here }) });
  }

  if (path === "/api/community/prefs") {
    const gate = await memberOf(env, session, false);
    if (gate.error) return gate.error;
    if (typeof item.discover !== "boolean" || typeof item.spotlight !== "boolean") return json({ error: "Choose yes or no for each option." }, 400);
    const now = Date.now();
    await env.DB.prepare(`INSERT INTO community_prefs (discord_id, discover, spotlight, updated_at) VALUES (?, ?, ?, ?)
      ON CONFLICT(discord_id) DO UPDATE SET discover = excluded.discover, spotlight = excluded.spotlight, updated_at = excluded.updated_at`)
      .bind(session.uid, Number(item.discover), Number(item.spotlight), now).run();
    return json({ ok: true, discover: item.discover, spotlight: item.spotlight });
  }

  if (path === "/api/community/messages") {
    const gate = await memberOf(env, session, true);
    if (gate.error) return gate.error;
    const body = cleanLine(item.body, CHAT_MAX + 1, true);
    const problem = checkText(body, CHAT_MAX);
    if (problem) return json({ error: problem }, 400);
    const now = Date.now();
    const fast = await countOf(env, "SELECT COUNT(*) AS n FROM community_messages WHERE discord_id = ? AND created_at > ?", session.uid, now - 5000);
    if (fast) return json({ error: "Wait a few seconds before another message." }, 429);
    const recent = await countOf(env, "SELECT COUNT(*) AS n FROM community_messages WHERE discord_id = ? AND created_at > ?", session.uid, now - 300000);
    if (recent >= 8) return json({ error: "That's enough for a few minutes." }, 429);
    await env.DB.prepare("INSERT INTO community_messages (discord_id, handle, display_name, body, created_at) VALUES (?, ?, ?, ?, ?)")
      .bind(session.uid, gate.profile.handle, cleanLine(gate.profile.display_name, 40, false) || gate.profile.handle, body, now).run();
    const row = await env.DB.prepare("SELECT id, handle, display_name, body, created_at FROM community_messages WHERE discord_id = ? ORDER BY id DESC LIMIT 1").bind(session.uid).first();
    await pruneCommunity(env, now).catch(() => {});
    const parts = await activity(env, now - HYPE_WINDOW_MS);
    const presence = await presenceCount(env, now);
    const message = publicMessage(row);
    await fanout(env, { type: "message", message, hype: hypeScore({ ...parts, here: presence.here }), here: presence.here });
    return json({ ok: true, message });
  }

  if (path === "/api/community/report") {
    const gate = await memberOf(env, session, false);
    if (gate.error) return gate.error;
    const messageId = Number(item.messageId);
    if (!Number.isInteger(messageId) || messageId < 1) return json({ error: "Unknown message." }, 400);
    if (!REPORT_REASONS.includes(item.reason)) return json({ error: "Pick what's wrong." }, 400);
    const message = await env.DB.prepare("SELECT id, discord_id, deleted_at FROM community_messages WHERE id = ?").bind(messageId).first();
    if (!message || message.deleted_at) return json({ error: "That message is already gone." }, 404);
    if (message.discord_id === session.uid) return json({ error: "You can't report your own message." }, 400);
    const day = await countOf(env, "SELECT COUNT(*) AS n FROM community_reports WHERE reporter_id = ? AND created_at > ?", session.uid, Date.now() - 86400000);
    if (day >= 8) return json({ error: "You can send 8 chat reports a day." }, 429);
    const inserted = await env.DB.prepare("INSERT OR IGNORE INTO community_reports (id, message_id, reporter_id, reason, created_at) VALUES (?, ?, ?, ?, ?)")
      .bind(crypto.randomUUID(), messageId, session.uid, item.reason, Date.now()).run();
    if (!inserted?.meta?.changes) return json({ error: "You already reported this message." }, 409);
    const reports = await countOf(env, "SELECT COUNT(*) AS n FROM community_reports WHERE message_id = ?", messageId);
    if (reports >= 3) {
      await env.DB.prepare("UPDATE community_messages SET deleted_at = ?, deleted_by = 'reports' WHERE id = ? AND deleted_at IS NULL").bind(Date.now(), messageId).run();
      await fanout(env, { type: "delete", id: messageId });
    }
    return json({ ok: true });
  }

  if (path === "/api/community/moderate") {
    if (!session) return json({ error: "Sign in with Discord first." }, 401);
    const level = await staffLevel(env, session.uid);
    if (!level) return json({ error: "Staff only." }, 403);
    const action = item.action;
    const now = Date.now();
    if (action === "delete") {
      const messageId = Number(item.messageId);
      if (!Number.isInteger(messageId) || messageId < 1) return json({ error: "Unknown message." }, 400);
      const changed = await env.DB.prepare("UPDATE community_messages SET deleted_at = ?, deleted_by = ? WHERE id = ? AND deleted_at IS NULL").bind(now, session.uid, messageId).run();
      if (!changed?.meta?.changes) return json({ error: "That message is already gone." }, 404);
      await fanout(env, { type: "delete", id: messageId });
      return json({ ok: true });
    }
    const handle = String(item.handle || "").toLowerCase();
    if (!HANDLE.test(handle)) return json({ error: "Unknown page." }, 400);
    const target = await env.DB.prepare("SELECT discord_id FROM profiles WHERE handle = ?").bind(handle).first();
    if (!target) return json({ error: "Unknown page." }, 404);
    if (target.discord_id === session.uid) return json({ error: "You can't do that to your own account." }, 400);
    if (!await punishable(env, level, target.discord_id)) return json({ error: "Only the owner can mute or ban staff." }, 403);
    const reason = cleanLine(item.reason, 80, false);
    if (reason && checkText(reason, 80)) return json({ error: "That note isn't allowed." }, 400);
    if (action === "mute") {
      const minutes = Number(item.minutes);
      if (![10, 60, 1440].includes(minutes)) return json({ error: "Mute for 10 minutes, 1 hour, or 1 day." }, 400);
      await env.DB.prepare(`INSERT INTO community_mutes (discord_id, until_at, by_id, reason) VALUES (?, ?, ?, ?)
        ON CONFLICT(discord_id) DO UPDATE SET until_at = excluded.until_at, by_id = excluded.by_id, reason = excluded.reason`)
        .bind(target.discord_id, now + minutes * 60000, session.uid, reason).run();
      return json({ ok: true, action, handle });
    }
    if (action === "unmute") {
      await env.DB.prepare("DELETE FROM community_mutes WHERE discord_id = ?").bind(target.discord_id).run();
      return json({ ok: true, action, handle });
    }
    if (action === "ban") {
      const minutes = Number(item.minutes);
      if (![0, 60, 1440, 10080].includes(minutes)) return json({ error: "Ban for 1 hour, 1 day, 7 days, or until staff lifts it." }, 400);
      const until = minutes === 0 ? null : now + minutes * 60000;
      await env.DB.prepare(`INSERT INTO community_bans (discord_id, until_at, by_id, reason, created_at) VALUES (?, ?, ?, ?, ?)
        ON CONFLICT(discord_id) DO UPDATE SET until_at = excluded.until_at, by_id = excluded.by_id, reason = excluded.reason, created_at = excluded.created_at`)
        .bind(target.discord_id, until, session.uid, reason, now).run();
      return json({ ok: true, action, handle });
    }
    if (action === "unban") {
      await env.DB.prepare("DELETE FROM community_bans WHERE discord_id = ?").bind(target.discord_id).run();
      return json({ ok: true, action, handle });
    }
    return json({ error: "Unknown action." }, 400);
  }

  if (path === "/api/community/kudos") {
    const gate = await memberOf(env, session, true);
    if (gate.error) return gate.error;
    const handle = String(item.handle || "").toLowerCase();
    if (!HANDLE.test(handle)) return json({ error: "Unknown page." }, 400);
    const note = cleanLine(item.note, KUDOS_MAX + 1, false);
    if (note) {
      const problem = checkText(note, KUDOS_MAX);
      if (problem) return json({ error: problem }, 400);
    }
    const target = await env.DB.prepare("SELECT discord_id, hidden, eligible FROM profiles WHERE handle = ?").bind(handle).first();
    if (!target || target.hidden || !target.eligible) return json({ error: "That page can't take shoutouts." }, 404);
    if (target.discord_id === session.uid) return json({ error: "You can't shout out your own page." }, 400);
    const now = Date.now();
    const dupe = await countOf(env, "SELECT COUNT(*) AS n FROM community_kudos WHERE from_id = ? AND to_id = ? AND created_at > ?", session.uid, target.discord_id, now - 86400000);
    if (dupe) return json({ error: "You already sent a shoutout to this page today." }, 409);
    const daily = await countOf(env, "SELECT COUNT(*) AS n FROM community_kudos WHERE from_id = ? AND created_at > ?", session.uid, now - 86400000);
    if (daily >= 10) return json({ error: "You can send 10 shoutouts a day." }, 429);
    await env.DB.prepare("INSERT INTO community_kudos (from_id, to_id, note, created_at) VALUES (?, ?, ?, ?)").bind(session.uid, target.discord_id, note, now).run();
    return json({ ok: true });
  }

  if (path === "/api/community/burst") {
    const gate = await memberOf(env, session, true);
    if (gate.error) return gate.error;
    if (!BURST_KINDS.includes(item.kind)) return json({ error: "Unknown reaction." }, 400);
    const now = Date.now();
    const mine = await countOf(env, "SELECT COUNT(*) AS n FROM community_bursts WHERE discord_id = ? AND created_at > ?", session.uid, now - 20000);
    if (mine) return json({ error: "Wait a moment before another reaction." }, 429);
    const global = await countOf(env, "SELECT COUNT(*) AS n FROM community_bursts WHERE created_at > ?", now - 60000);
    const presence = await presenceCount(env, now);
    if (global >= BURST_GLOBAL_CAP) {
      return json({ ok: true, dropped: true, hype: hypeScore({ ...(await activity(env, now - HYPE_WINDOW_MS)), here: presence.here }) });
    }
    await env.DB.prepare("INSERT INTO community_bursts (kind, discord_id, created_at) VALUES (?, ?, ?)").bind(item.kind, session.uid, now).run();
    const row = await env.DB.prepare("SELECT id, kind, created_at AS at FROM community_bursts WHERE discord_id = ? ORDER BY id DESC LIMIT 1").bind(session.uid).first();
    const hype = hypeScore({ ...(await activity(env, now - HYPE_WINDOW_MS)), here: presence.here });
    await fanout(env, { type: "burst", burst: row, hype });
    return json({ ok: true, burst: row, hype });
  }

  if (path === "/api/community/poll") {
    if (!session) return json({ error: "Sign in with Discord first." }, 401);
    const level = await staffLevel(env, session.uid);
    if (!level) return json({ error: "Staff only." }, 403);
    if (item.close === true) {
      await env.DB.prepare("UPDATE community_polls SET closed = 1 WHERE closed = 0").run();
      await fanout(env, { type: "poll", poll: await currentPoll(env, session) });
      return json({ ok: true });
    }
    const question = cleanLine(item.question, POLL_QUESTION_MAX + 1, false);
    const problem = checkText(question, POLL_QUESTION_MAX);
    if (problem) return json({ error: problem }, 400);
    const options = Array.isArray(item.options) ? item.options.map((option) => cleanLine(option, POLL_OPTION_MAX + 1, false)) : [];
    if (options.length < 2 || options.length > 4) return json({ error: "Give 2 to 4 choices." }, 400);
    for (const option of options) {
      const optionProblem = checkText(option, POLL_OPTION_MAX);
      if (optionProblem) return json({ error: optionProblem }, 400);
    }
    const minutes = Number(item.minutes);
    if (![10, 30, 60].includes(minutes)) return json({ error: "Run the poll for 10, 30, or 60 minutes." }, 400);
    const now = Date.now();
    await env.DB.prepare("UPDATE community_polls SET closed = 1 WHERE closed = 0").run();
    await env.DB.prepare("INSERT INTO community_polls (question, options, created_by, created_at, ends_at) VALUES (?, ?, ?, ?, ?)")
      .bind(question, JSON.stringify(options), session.uid, now, now + minutes * 60000).run();
    const poll = await currentPoll(env, session);
    await fanout(env, { type: "poll", poll });
    return json({ ok: true, poll });
  }

  if (path === "/api/community/vote") {
    const gate = await memberOf(env, session, true);
    if (gate.error) return gate.error;
    const option = Number(item.option);
    const poll = await env.DB.prepare("SELECT id, options, ends_at, closed FROM community_polls WHERE closed = 0 ORDER BY id DESC LIMIT 1").first();
    if (!poll || poll.ends_at <= Date.now()) return json({ error: "There's no open poll." }, 404);
    let options = [];
    try { options = JSON.parse(poll.options); } catch { options = []; }
    if (!Number.isInteger(option) || option < 0 || option >= options.length) return json({ error: "Pick one of the choices." }, 400);
    const inserted = await env.DB.prepare("INSERT OR IGNORE INTO community_votes (poll_id, discord_id, option_index, created_at) VALUES (?, ?, ?, ?)")
      .bind(poll.id, session.uid, option, Date.now()).run();
    if (!inserted?.meta?.changes) return json({ error: "You already voted." }, 409);
    const next = await currentPoll(env, session);
    await fanout(env, { type: "poll", poll: next });
    return json({ ok: true, poll: next });
  }

  return json({ error: "Not found" }, 404);
}
