// Staff control. Rank math is pure and tested on its own.
// staffControlRoute runs inside the Worker and uses that file's session, Discord, and database helpers.

export const DESTRUCTIVE = new Set(["kick", "ban", "unban", "timeout", "role-add", "role-remove", "hide", "unhide"]);
const WINDOW_MS = 5 * 60 * 1000;
const MAX_ACTIONS = 30;
const MAX_DESTRUCTIVE = 8;

function adminBit(role) {
  try { return (BigInt(role?.permissions || 0) & 8n) === 8n; } catch { return false; }
}

export function standingOf(roles, heldIds, accountOwner) {
  if (accountOwner) return { level: "owner", position: 100000 };
  const held = new Set(heldIds || []);
  let best = null;
  let highest = 0;
  for (const role of roles || []) {
    if (!held.has(role.id) || role.managed) continue;
    const position = Number(role.position) || 0;
    if (position > highest) highest = position;
    const name = String(role.name || "").trim();
    let level = null;
    if (/^(owner|co[- ]?owner)$/i.test(name)) level = "owner";
    else if (/^(admin|administrator)$/i.test(name) || adminBit(role)) level = "admin";
    else if (/^(staff|mod|moderator|head mod|helper|support)$/i.test(name)) level = "staff";
    if (!level) continue;
    const ranked = level === "owner" ? 100000 : position;
    if (!best || ranked > best.position) best = { level, position: ranked };
  }
  if (best?.level === "owner") return best;
  if (best) return { level: best.level, position: Math.max(best.position, highest) };
  return { level: "member", position: highest };
}

export function canActOn(actor, target) {
  if (!actor || !target || actor.level === "member") return false;
  return actor.position > target.position;
}

export function canAssignRole(actor, role) {
  if (!actor || actor.level === "member" || !role || role.managed || role.name === "@everyone") return false;
  return actor.position > (Number(role.position) || 0);
}

async function rolesOf(env) {
  const response = await discordApi(env, `/guilds/${env.DISCORD_GUILD_ID}/roles`);
  if (!response.ok) throw new Error("Discord roles are unavailable");
  const roles = await response.json();
  return Array.isArray(roles) ? roles : [];
}

async function memberRoles(env, discordId) {
  const response = await discordApi(env, `/guilds/${env.DISCORD_GUILD_ID}/members/${discordId}`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error("Discord member is unavailable");
  const member = await response.json();
  return Array.isArray(member.roles) ? member.roles : [];
}

async function standingFor(env, discordId) {
  const roles = await rolesOf(env);
  const held = await memberRoles(env, discordId);
  return { roles, held, standing: standingOf(roles, held || [], isOwner(env, discordId)) };
}

async function audit(env, actor, action, target, detail, ok) {
  await env.DB.prepare(`INSERT INTO staff_audit (at, actor_id, actor_name, actor_level, action, target, detail, ok)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).bind(Date.now(), actor.id, String(actor.name || "").slice(0, 40), actor.standing.level, action, String(target || "").slice(0, 80), String(detail || "").slice(0, 160), ok ? 1 : 0).run();
}

async function setting(env, key) {
  const row = await env.DB.prepare("SELECT value FROM bot_settings WHERE key = ?").bind(key).first();
  return row?.value ?? "";
}

async function saveSetting(env, key, value) {
  await env.DB.prepare(`INSERT INTO bot_settings (key, value, updated_at) VALUES (?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`).bind(key, value, Date.now()).run();
}

export async function disabledCommandNames(env) {
  try {
    const raw = await setting(env, "disabled");
    const list = JSON.parse(raw || "[]");
    return Array.isArray(list) ? list.filter((name) => typeof name === "string") : [];
  } catch { return []; }
}

async function recentCounts(env, actorId) {
  const since = Date.now() - WINDOW_MS;
  const row = await env.DB.prepare(`SELECT COUNT(*) AS n, SUM(CASE WHEN action IN ('kick','ban','unban','timeout','role-add','role-remove','hide','unhide') AND ok = 1 THEN 1 ELSE 0 END) AS hard
    FROM staff_audit WHERE actor_id = ? AND at > ?`).bind(actorId, since).first();
  return { n: row?.n || 0, hard: row?.hard || 0 };
}

function slashOptions(data) {
  const out = {};
  for (const option of data?.options || []) out[option.name] = option.value;
  return out;
}

export async function staffControlRoute(request, env) {
  const session = await sessionOf(request, env);
  if (!session) return json({ error: "Sign in with Discord first." }, 401);
  const loaded = await standingFor(env, session.uid);
  if (loaded.standing.level === "member") return json({ error: "Staff only." }, 403);
  const actor = { id: session.uid, name: session.name, standing: loaded.standing, roles: loaded.roles };

  if (request.method === "GET") {
    const disabled = new Set(await disabledCommandNames(env));
    const commands = (typeof BOT_COMMANDS === "undefined" ? [] : BOT_COMMANDS).map((command) => ({ name: command.name, about: command.about, enabled: !disabled.has(command.name) }));
    let username = null;
    if (env.DISCORD_BOT_TOKEN) {
      try {
        const me = await discordApi(env, "/users/@me");
        if (me.ok) username = (await me.json()).username || null;
      } catch { username = null; }
    }
    const step = await stepUpOf(request, env, session.uid);
    const body = {
      level: actor.standing.level,
      stepUp: Boolean(step),
      mfa: Boolean(step?.mfa),
      commands,
      bot: { configured: Boolean(env.DISCORD_BOT_TOKEN), username, status: await setting(env, "status") },
      roles: loaded.roles.filter((role) => role.name !== "@everyone" && !role.managed).map((role) => ({
        name: String(role.name).slice(0, 40), position: Number(role.position) || 0, assignable: canAssignRole(actor.standing, role)
      })).sort((a, b) => b.position - a.position),
      spotlight: await setting(env, "spotlight")
    };
    if (actor.standing.level === "owner") {
      const { results } = await env.DB.prepare(`SELECT id, at, actor_name AS actor, actor_level AS level, action, target, detail, ok
        FROM staff_audit ORDER BY id DESC LIMIT 40`).all();
      body.audit = results || [];
    }
    return json(body);
  }

  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
  if (request.headers.get("Origin") !== siteOrigin(request, env)) return json({ error: "Forbidden" }, 403);
  const item = await boundedJson(request, 4096).catch(() => null);
  if (!item || typeof item !== "object") return json({ error: "Invalid payload" }, 400);
  const counts = await recentCounts(env, actor.id);
  if (counts.n >= MAX_ACTIONS || (DESTRUCTIVE.has(item.action) && counts.hard >= MAX_DESTRUCTIVE)) {
    await audit(env, actor, "rate-limit", item.action || "", "too many staff actions", 0);
    return json({ error: "Too many staff actions. Wait a few minutes." }, 429);
  }
  const steppedUp = Boolean(await stepUpOf(request, env, session.uid));
  const result = await performStaffAction(env, actor, item, { steppedUp, via: "web" });
  return json(result.body, result.status);
}

export async function performStaffAction(env, actor, item, opts = {}) {
  const action = String(item?.action || "");
  const fail = async (status, error, target = "", detail = error) => {
    await audit(env, actor, action || "unknown", target, detail, 0);
    return { status, body: { error, stepUp: status === 403 && /sign in again/i.test(error) } };
  };
  if (DESTRUCTIVE.has(action) && !opts.steppedUp) return fail(403, "Sign in again with Discord to do this.");
  const handle = String(item.handle || "").toLowerCase();
  const reason = typeof item.reason === "string" ? stripControl(item.reason, false).trim().slice(0, 80) : "";

  if (action === "bot-status") {
    const status = typeof item.status === "string" ? stripControl(item.status, false).trim().slice(0, 80) : "";
    if (!status) return fail(400, "Write a status line.");
    await saveSetting(env, "status", status);
    await audit(env, actor, action, "", status, 1);
    return { status: 200, body: { ok: true, status } };
  }
  if (action === "bot-commands") {
    const known = new Set((typeof BOT_COMMANDS === "undefined" ? [] : BOT_COMMANDS).map((command) => command.name));
    const disabled = Array.isArray(item.disabled) ? item.disabled.filter((name) => known.has(name)) : null;
    if (!disabled) return fail(400, "Send the commands to turn off.");
    await saveSetting(env, "disabled", JSON.stringify(disabled));
    await audit(env, actor, action, "", disabled.join(",") || "all on", 1);
    return { status: 200, body: { ok: true, disabled } };
  }
  if (action === "spotlight") {
    if (handle && !HANDLE.test(handle)) return fail(400, "Unknown page.");
    if (!handle) {
      await saveSetting(env, "spotlight", "");
      await audit(env, actor, action, "", "cleared", 1);
      return { status: 200, body: { ok: true, spotlight: "" } };
    }
    const page = await env.DB.prepare(`SELECT p.handle FROM profiles p JOIN community_prefs c ON c.discord_id = p.discord_id
      WHERE p.handle = ? AND p.hidden = 0 AND p.eligible = 1 AND c.spotlight = 1`).bind(handle).first();
    if (!page) return fail(404, "That page has not opted in to Link of the day.", handle);
    await saveSetting(env, "spotlight", handle);
    await audit(env, actor, action, handle, "pinned", 1);
    return { status: 200, body: { ok: true, spotlight: handle } };
  }

  const page = HANDLE.test(handle) ? await env.DB.prepare("SELECT discord_id, handle FROM profiles WHERE handle = ?").bind(handle).first() : null;
  const targetId = /^\d{15,25}$/.test(String(item.targetId || "")) ? String(item.targetId) : page?.discord_id;
  if (!targetId) return fail(404, "Unknown member.", handle);
  if (targetId === actor.id) return fail(400, "You can't do that to your own account.", handle || targetId);
  const targetHeld = await memberRoles(env, targetId);
  const target = standingOf(actor.roles, targetHeld || [], isOwner(env, targetId));
  if (!canActOn(actor.standing, target)) return fail(403, "You can't act on someone with an equal or higher role.", handle || targetId);

  if (action === "hide" || action === "unhide") {
    if (!page) return fail(404, "Unknown page.", handle);
    await env.DB.prepare("UPDATE profiles SET hidden = ? WHERE handle = ?").bind(action === "hide" ? 1 : 0, page.handle).run();
    await audit(env, actor, action, page.handle, reason, 1);
    return { status: 200, body: { ok: true, handle: page.handle, hidden: action === "hide" } };
  }

  const guild = env.DISCORD_GUILD_ID;
  if (action === "timeout") {
    const minutes = Number(item.minutes);
    if (![10, 60, 1440].includes(minutes)) return fail(400, "Timeout for 10 minutes, 1 hour, or 1 day.", targetId);
    if (!targetHeld) return fail(404, "That person is not in the Discord server.", targetId);
    const until = new Date(Date.now() + minutes * 60000).toISOString();
    const response = await discordApi(env, `/guilds/${guild}/members/${targetId}`, { method: "PATCH", body: JSON.stringify({ communication_disabled_until: until }) });
    if (!response.ok) return fail(502, "Discord did not apply the timeout.", targetId, `Discord ${response.status}`);
    await audit(env, actor, action, handle || targetId, `${minutes}m ${reason}`.trim(), 1);
    return { status: 200, body: { ok: true } };
  }
  if (action === "kick") {
    if (!targetHeld) return fail(404, "That person is not in the Discord server.", targetId);
    const response = await discordApi(env, `/guilds/${guild}/members/${targetId}`, { method: "DELETE" });
    if (!response.ok && response.status !== 204) return fail(502, "Discord did not kick that member.", targetId, `Discord ${response.status}`);
    await audit(env, actor, action, handle || targetId, reason, 1);
    return { status: 200, body: { ok: true } };
  }
  if (action === "ban" || action === "unban") {
    const path = `/guilds/${guild}/bans/${targetId}`;
    const response = await discordApi(env, path, action === "ban"
      ? { method: "PUT", body: JSON.stringify({ delete_message_seconds: 0 }) }
      : { method: "DELETE" });
    if (!response.ok && response.status !== 204) return fail(502, "Discord did not update that ban.", targetId, `Discord ${response.status}`);
    await audit(env, actor, action, handle || targetId, reason, 1);
    return { status: 200, body: { ok: true } };
  }
  if (action === "role-add" || action === "role-remove") {
    const roleName = typeof item.role === "string" ? item.role.trim() : "";
    const role = actor.roles.find((entry) => String(entry.name).toLowerCase() === roleName.toLowerCase());
    if (!role) return fail(404, "Unknown role.", roleName);
    if (!canAssignRole(actor.standing, role)) return fail(403, "That role is at or above your level.", role.name);
    if (!targetHeld) return fail(404, "That person is not in the Discord server.", targetId);
    const response = await discordApi(env, `/guilds/${guild}/members/${targetId}/roles/${role.id}`, { method: action === "role-add" ? "PUT" : "DELETE" });
    if (!response.ok && response.status !== 204) return fail(502, "Discord did not change that role.", role.name, `Discord ${response.status}`);
    await audit(env, actor, action, handle || targetId, role.name, 1);
    return { status: 200, body: { ok: true, role: role.name } };
  }
  return fail(400, "Unknown action.");
}

export async function staffSlash(env, user, data) {
  const name = String(data?.name || "");
  const map = { staffkick: "kick", staffban: "ban", stafftimeout: "timeout", staffrole: "role", stafflog: "log" };
  if (!map[name]) return null;
  const loaded = await standingFor(env, user.id);
  const actor = { id: user.id, name: user.username, standing: loaded.standing, roles: loaded.roles };
  if (actor.standing.level === "member") return { content: "Staff only." };
  if (name === "stafflog") {
    if (actor.standing.level !== "owner") return { content: "Only the owner can read the audit log." };
    const { results } = await env.DB.prepare("SELECT actor_name, action, target, ok FROM staff_audit ORDER BY id DESC LIMIT 5").all();
    const lines = (results || []).map((row) => `${row.ok ? "ok" : "no"} ${row.action} ${row.target} (${row.actor_name})`);
    return { content: lines.length ? lines.join("\n") : "No staff actions yet." };
  }
  const counts = await recentCounts(env, actor.id);
  if (counts.n >= MAX_ACTIONS) return { content: "Too many staff actions. Wait a few minutes." };
  const options = slashOptions(data);
  let action = map[name];
  if (name === "staffrole") action = options.op === "remove" ? "role-remove" : "role-add";
  const targetId = String(options.user || "");
  const page = /^\d{15,25}$/.test(targetId) ? await env.DB.prepare("SELECT handle FROM profiles WHERE discord_id = ?").bind(targetId).first() : null;
  const result = await performStaffAction(env, actor, {
    action, targetId, handle: page?.handle || "", role: options.role || "", minutes: Number(options.minutes), reason: options.reason || ""
  }, { steppedUp: true, via: "slash" });
  return { content: result.body.error || "Done." };
}

async function stepUpOf(request, env, uid) {
  if (!env.SESSION_SECRET) return null;
  const raw = readCookies(request).naser_stepup;
  const [body, signature] = (raw || "").split(".");
  if (!body || !signature || !safeEqual(signature, await hmacHex(env.SESSION_SECRET, body))) return null;
  try {
    const step = JSON.parse(b64uDecode(body));
    return step.uid === uid && step.exp > Date.now() ? step : null;
  } catch { return null; }
}
