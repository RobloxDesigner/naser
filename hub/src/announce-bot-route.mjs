import { MAX_BODY_BYTES, MAX_PAYLOAD_BYTES, MAX_TITLE_CHARS, cleanText, relayPayload } from "./announce.mjs";
var encoder2 = new TextEncoder();
var byteLength2 = (s) => encoder2.encode(s).length;
var csv2 = (v) => String(v || "").split(",").map((x) => x.trim()).filter(Boolean);
var SNOWFLAKE = /^\d{15,25}$/;
var MAX_REQUEST_BYTES = 8 * 1024;
var json2 = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
async function sameSecret(given, expected) {
  if (typeof given !== "string" || typeof expected !== "string" || expected.length < 32) return false;
  const [a, b] = await Promise.all([given, expected].map((s) => crypto.subtle.digest("SHA-256", encoder2.encode(s))));
  const x = new Uint8Array(a), y = new Uint8Array(b);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}
async function handleBotAnnouncement(request, env) {
  if (!env.ANNOUNCE_BOT_KEY) return json2({ ok: false, error: "not found" }, 404);
  if (request.method !== "POST") return new Response("Method Not Allowed", { status: 405, headers: { allow: "GET, HEAD, POST" } });
  const auth = request.headers.get("authorization") || "";
  const token = auth.match(/^Bearer\s+(.+)$/i)?.[1]?.trim() || "";
  if (!await sameSecret(token, env.ANNOUNCE_BOT_KEY)) return json2({ ok: false, error: "unauthorized" }, 401);
  if (!(request.headers.get("content-type") || "").includes("application/json")) return json2({ ok: false, error: "send JSON" }, 415);
  if (!env.DB) return json2({ ok: false, error: "The site's database isn't connected, so nothing was posted." }, 503);
  const raw = await request.text();
  if (byteLength2(raw) > MAX_REQUEST_BYTES) return json2({ ok: false, error: "too large" }, 413);
  let a;
  try {
    a = JSON.parse(raw);
  } catch {
    return json2({ ok: false, error: "bad JSON" }, 400);
  }
  if (!a || typeof a !== "object") return json2({ ok: false, error: "bad JSON" }, 400);
  const id = String(a.id || "");
  const authorId = String(a.authorId || "");
  const guildId = String(a.guildId || "");
  if (!SNOWFLAKE.test(id) || !SNOWFLAKE.test(authorId) || !SNOWFLAKE.test(guildId)) return json2({ ok: false, error: "id, authorId and guildId must be Discord IDs" }, 400);
  const users = csv2(env.ANNOUNCE_USER_IDS || env.OWNER_DISCORD_IDS);
  const guilds = csv2(env.ANNOUNCE_GUILD_IDS);
  const staffGuild = String(env.ANNOUNCE_BOT_STAFF_GUILD || "").trim();
  const roleOk = a.viaRole === true && (csv2(env.ANNOUNCE_ROLE_IDS).length > 0 && guilds.length > 0 || SNOWFLAKE.test(staffGuild) && guildId === staffGuild);
  if (guilds.length && !guilds.includes(guildId)) return json2({ ok: false, error: "/announce isn't turned on for this server." }, 403);
  if (!users.includes(authorId) && !roleOk) return json2({ ok: false, error: "Only the owner and approved staff can use /announce." }, 403);
  const body = cleanText(a.body);
  const title = cleanText(a.title).replace(/\n/g, " ");
  if (!body) return json2({ ok: false, error: "Add a message to post." }, 400);
  if (title.length > MAX_TITLE_CHARS) return json2({ ok: false, error: `Keep the title to ${MAX_TITLE_CHARS} characters.` }, 400);
  if (byteLength2(body) > MAX_BODY_BYTES) return json2({ ok: false, error: `Keep the message under ${MAX_BODY_BYTES} bytes.` }, 400);
  const item = {
    id,
    title,
    body,
    authorId,
    guildId,
    authorName: cleanText(a.authorName).replace(/\n/g, " ").slice(0, 80) || "NASER staff",
    createdAt: Date.now()
  };
  if (byteLength2(relayPayload(item)) > MAX_PAYLOAD_BYTES) return json2({ ok: false, error: "That title and message together are too long. Shorten one of them." }, 400);
  try {
    await env.DB.prepare(
      "INSERT OR IGNORE INTO site_announcements (id, title, body, author_id, author_name, guild_id, created_at, hidden) VALUES (?, ?, ?, ?, ?, ?, ?, 0)"
    ).bind(item.id, item.title, item.body, item.authorId, item.authorName, item.guildId, item.createdAt).run();
  } catch {
    return json2({ ok: false, error: "Saving failed, so nothing was posted. Try again in a minute." }, 500);
  }
  const origin = String(env.SITE_ORIGIN || "https://www.naser.trade").replace(/\/+$/, "");
  return json2({ ok: true, url: `${origin}/announcements` });
}
export { handleBotAnnouncement };
