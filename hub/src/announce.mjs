var MAX_BODY_BYTES = 900;
var MAX_TITLE_CHARS = 80;
var MAX_PAYLOAD_BYTES = 1024;
var LIST_LIMIT = 20;
var encoder = new TextEncoder();
var byteLength = (s) => encoder.encode(s).length;
var csv = (v) => String(v || "").split(",").map((x) => x.trim()).filter(Boolean);
function hexToBytes(hex) {
  const clean4 = String(hex || "").trim();
  if (!/^[0-9a-fA-F]+$/.test(clean4) || clean4.length % 2) return null;
  const out = new Uint8Array(clean4.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(clean4.slice(i * 2, i * 2 + 2), 16);
  return out;
}
async function verifyDiscordSignature(publicKeyHex, signatureHex, timestamp, rawBody) {
  const key = hexToBytes(publicKeyHex);
  const sig = hexToBytes(signatureHex);
  if (!key || key.length !== 32 || !sig || sig.length !== 64 || !timestamp) return false;
  try {
    const cryptoKey = await crypto.subtle.importKey("raw", key, { name: "Ed25519" }, false, ["verify"]);
    return await crypto.subtle.verify({ name: "Ed25519" }, cryptoKey, sig, encoder.encode(timestamp + rawBody));
  } catch {
    return false;
  }
}
var MAX_TIMESTAMP_AGE_SECONDS = 300;
function timestampIsFresh(timestamp, nowMs = Date.now()) {
  if (!/^\d{9,12}$/.test(String(timestamp || ""))) return false;
  return Math.abs(nowMs / 1e3 - Number(timestamp)) <= MAX_TIMESTAMP_AGE_SECONDS;
}
var json = (data, status = 200, extra = {}) => new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", ...extra } });
var ephemeral = (content) => json({ type: 4, data: { content, flags: 64, allowed_mentions: { parse: [] } } });
function cleanText(s) {
  return String(s || "").replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").replace(/\n{3,}/g, "\n\n").trim();
}
function relayPayload(a) {
  return JSON.stringify({ id: a.id, t: a.title || "", b: a.body, at: a.createdAt });
}
function optionValue(options, name) {
  const o = (options || []).find((x) => x && x.name === name);
  return o ? o.value : void 0;
}
function isAllowed(interaction, env) {
  const user = interaction.member?.user || interaction.user || {};
  const guildId = interaction.guild_id || "";
  const guilds = csv(env.ANNOUNCE_GUILD_IDS);
  if (!guildId) return { ok: false, why: "Use /announce inside the server, not in a DM." };
  if (guilds.length && !guilds.includes(guildId)) return { ok: false, why: "/announce isn't turned on for this server." };
  const users = csv(env.ANNOUNCE_USER_IDS || env.OWNER_DISCORD_IDS);
  if (user.id && users.includes(user.id)) return { ok: true, user };
  const roles = csv(env.ANNOUNCE_ROLE_IDS);
  const memberRoles = Array.isArray(interaction.member?.roles) ? interaction.member.roles : [];
  if (roles.length && guilds.length && memberRoles.some((r) => roles.includes(r))) return { ok: true, user };
  return { ok: false, why: "Only the owner and approved staff can use /announce." };
}
async function saveAnnouncement(env, a) {
  await env.DB.prepare(
    "INSERT OR IGNORE INTO site_announcements (id, title, body, author_id, author_name, guild_id, created_at, hidden) VALUES (?, ?, ?, ?, ?, ?, ?, 0)"
  ).bind(a.id, a.title, a.body, a.authorId, a.authorName, a.guildId, a.createdAt).run();
}
async function listAnnouncements(env, limit = LIST_LIMIT) {
  if (!env?.DB) return [];
  try {
    const { results } = await env.DB.prepare(
      "SELECT id, title, body, author_name, created_at FROM site_announcements WHERE hidden = 0 ORDER BY created_at DESC LIMIT ?"
    ).bind(limit).all();
    return (results || []).map((r) => ({ id: r.id, title: r.title || "", body: r.body, author: r.author_name, createdAt: r.created_at }));
  } catch {
    return [];
  }
}
async function handleAnnounce(interaction, env) {
  const gate = isAllowed(interaction, env);
  if (!gate.ok) return ephemeral(gate.why);
  if (!env.DB) return ephemeral("The site's database isn't connected, so nothing was posted.");
  const options = interaction.data?.options || [];
  const body = cleanText(optionValue(options, "message"));
  const title = cleanText(optionValue(options, "title")).replace(/\n/g, " ");
  if (!body) return ephemeral("Add a message to post.");
  if (title.length > MAX_TITLE_CHARS) return ephemeral(`Keep the title to ${MAX_TITLE_CHARS} characters.`);
  if (byteLength(body) > MAX_BODY_BYTES) {
    return ephemeral(`That message is ${byteLength(body)} bytes. Keep it under ${MAX_BODY_BYTES} bytes (about ${MAX_BODY_BYTES} plain letters) so it also fits in-game later.`);
  }
  const a = {
    id: String(interaction.id),
    title,
    body,
    authorId: gate.user.id || "",
    authorName: gate.user.global_name || gate.user.username || "NASER staff",
    guildId: interaction.guild_id || "",
    createdAt: Date.now()
  };
  if (byteLength(relayPayload(a)) > MAX_PAYLOAD_BYTES) return ephemeral("That title and message together are too long. Shorten one of them.");
  try {
    await saveAnnouncement(env, a);
  } catch {
    return ephemeral("Saving failed, so nothing was posted. Try again in a minute.");
  }
  const origin = String(env.SITE_ORIGIN || "https://www.naser.trade").replace(/\/+$/, "");
  return ephemeral(`Posted to ${origin}/announcements`);
}
async function handleInteractions(request, env) {
  if (request.method !== "POST") return new Response("Method Not Allowed", { status: 405, headers: { allow: "POST" } });
  const signature = request.headers.get("x-signature-ed25519") || "";
  const timestamp = request.headers.get("x-signature-timestamp") || "";
  const raw = await request.text();
  if (!await verifyDiscordSignature(env.DISCORD_PUBLIC_KEY, signature, timestamp, raw)) {
    return new Response("invalid request signature", { status: 401 });
  }
  if (!timestampIsFresh(timestamp)) return new Response("stale request", { status: 401 });
  let interaction;
  try {
    interaction = JSON.parse(raw);
  } catch {
    return new Response("bad request", { status: 400 });
  }
  if (interaction.type === 1) return json({ type: 1 });
  if (interaction.type === 2 && interaction.data?.name === "announce") return handleAnnounce(interaction, env);
  return ephemeral("That command isn't handled here yet.");
}
var escapeHtml = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
function linkify(escaped) {
  return escaped.replace(/https:\/\/((?:[a-z0-9-]+\.)*naser\.trade)(\/[^\s<&]*)?/gi, (m, host, path = "", offset, all) => {
    const next = all.charAt(offset + m.length);
    if (!path && /[a-z0-9.@-]/i.test(next) && !/^\.(\s|$)/.test(all.slice(offset + m.length, offset + m.length + 2))) return m;
    const trimmed = (host + path).replace(/[.,;:!?)\]]+$/, "");
    const tail = (host + path).slice(trimmed.length);
    return `<a href="https://${trimmed}">https://${trimmed}</a>${tail}`;
  });
}
var fmtDate = (ms) => new Date(ms).toLocaleString("en-US", { timeZone: "America/New_York", dateStyle: "medium", timeStyle: "short" }) + " ET";
function renderItems(items) {
  if (!items.length) return '<p class="ann-empty">No announcements yet.</p>';
  return '<ol class="ann-list">' + items.map((a, i) => {
    const body = linkify(escapeHtml(a.body)).replace(/\n/g, "<br>");
    return `<li class="ann-item${i === 0 ? " latest" : ""}"><time datetime="${new Date(a.createdAt).toISOString()}">${i === 0 ? "Latest &middot; " : ""}${escapeHtml(fmtDate(a.createdAt))}</time>${a.title ? `<h3>${escapeHtml(a.title)}</h3>` : ""}<p>${body}</p></li>`;
  }).join("") + "</ol>";
}
var ANN_CSS = `<style>.ann-list{list-style:none;margin:0;padding:0;display:grid;gap:14px}.ann-item{padding:22px;border:1px solid var(--line,#263036);background:rgba(17,21,24,.8)}.ann-item.latest{border-color:var(--acid,#d8f36b)}.ann-item time{display:block;font-family:'DM Mono',monospace;font-size:.7rem;color:var(--muted,#9aa8a5);letter-spacing:.08em;margin-bottom:10px}.ann-item h3{margin:0 0 8px;font-size:1.15rem}.ann-item p{margin:0;color:var(--muted,#9aa8a5);line-height:1.6;overflow-wrap:anywhere}.ann-item a{color:var(--aqua,#79e6d3)}.ann-empty{color:var(--muted,#9aa8a5)}.ann-more{margin-top:18px;display:inline-block;font-family:'DM Mono',monospace;font-size:.78rem;color:var(--text,#eef3f1)}</style>`;
function homeSection(items) {
  return `    <section id="announcements" class="shell legal" aria-labelledby="announcements-title"><div class="section-head"><div><p class="eyebrow">FROM THE DISCORD</p><h2 id="announcements-title">Latest<br><em>announcements</em></h2></div><p class="section-note">Posted by NASER staff<br>with /announce.</p></div>${ANN_CSS}${renderItems(items)}<a class="ann-more" href="/announcements">All announcements &rarr;</a></section>
`;
}
function announcementsPage(items) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="Announcements from NASER and Naser LLC.">
  <title>Announcements | Naser</title>
  <link rel="stylesheet" href="/styles.css">
  ${ANN_CSS}
</head>
<body>
  <div class="grain" aria-hidden="true"></div>
  <header class="shell site-header">
    <a class="brand" href="/" aria-label="Naser home"><span class="brand-mark">N</span><span>Naser</span></a>
    <nav aria-label="Primary navigation"><a href="/#projects">Projects</a><a href="/directory">Directory</a><a href="/#about">About</a><a href="/#legal">Legal</a></nav>
  </header>
  <main class="shell legal">
    <p class="eyebrow">FROM THE DISCORD</p>
    <h1>Announce&shy;ments</h1>
    ${renderItems(items)}
  </main>
  <footer class="shell site-footer"><span>&copy; 2026 NASER LLC</span><span>BUILT IN PUBLIC</span></footer>
</body>
</html>
`;
}
export { ANN_CSS, MAX_BODY_BYTES, MAX_PAYLOAD_BYTES, MAX_TITLE_CHARS, announcementsPage, cleanText, escapeHtml, handleInteractions, homeSection, listAnnouncements, relayPayload };
