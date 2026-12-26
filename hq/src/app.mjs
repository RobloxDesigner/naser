import { networkPage, networkApi, invitePage } from "./network.mjs";
import { squareStatusRoute, isSquareOwner } from "./square.mjs";
import { esc, clean, nowIso, newId, html, json, redirect, sameOrigin, sessionsReady, currentMember, isSuspended, isAdmin, clientIp, allow, safeUrl, SQUARE_HOSTS, PLAY_HOSTS, readForm } from "./lib.mjs";
import { PROVIDERS, readyProviders, startSignIn, finishSignIn, signOut } from "./auth.mjs";
import { COMPANY, OWNER_BADGES, coordsFor } from "./data.mjs";
import { badge, layout, notice, stories, coin, ownerPanel, announcementCard, businessCard, stars } from "./pages.mjs";
import { brandLogo } from "./icons.mjs";
import { privacyPage, deleteAccountPage, postDeleteAccount } from "./account.mjs";
import { directoryPage, listFormPage, listSubmit, promotePage, liveQuests, questCard, questsPage, verifyPage, sitemap } from "./directory.mjs";
import { profilePage } from "./profile.mjs";

const HOUR = 60 * 60 * 1e3;
const DAY = 24 * HOUR;
const LISTING_COLS = "id, business_name, category, neighborhood, city, website_url, description, maps_url, source";
async function listings(env, category = "") {
  if (!env.DB) return [];
  const sql = `SELECT ${LISTING_COLS} FROM directory_listings WHERE status = 'approved' AND sample = 0` + (category ? " AND category = ?" : "") + " ORDER BY business_name LIMIT 200";
  const stmt = category ? env.DB.prepare(sql).bind(category) : env.DB.prepare(sql);
  return (await stmt.all()).results || [];
}
async function listing(env, id) {
  if (!env.DB) return null;
  return env.DB.prepare(`SELECT ${LISTING_COLS} FROM directory_listings WHERE id = ? AND status = 'approved' AND sample = 0`).bind(id).first();
}
async function announcements(env, limit = 20) {
  if (!env.DB) return [];
  try {
    return (await env.DB.prepare("SELECT id, title, body, author_name, created_at FROM site_announcements WHERE hidden = 0 ORDER BY created_at DESC LIMIT ?").bind(limit).all()).results || [];
  } catch {
    return [];
  }
}
async function profileFor(env, listingId) {
  const row = await env.DB.prepare("SELECT listing_id, owner_member_id, services, square_link FROM hq_business_profiles WHERE listing_id = ?").bind(listingId).first();
  const suspended = await isSuspended(env, row?.owner_member_id);
  let services = [];
  try {
    services = row ? JSON.parse(row.services || "[]") : [];
  } catch {
    services = [];
  }
  return { owner: row?.owner_member_id || "", services: Array.isArray(services) ? services.slice(0, 20) : [], square: suspended ? "" : row?.square_link || "", suspended };
}
async function verifiedMember(env, memberId) {
  if (!memberId) return null;
  return env.DB.prepare("SELECT entity_name, entity_state, recommended FROM hq_verifications WHERE member_id = ? AND status = 'approved' AND member_id NOT IN (SELECT member_id FROM hq_suspensions) ORDER BY reviewed_at DESC LIMIT 1").bind(memberId).first();
}
function page(opts) {
  return html(layout(opts), { scriptSrc: opts.scriptSrc || "" });
}
function back(path, key, value) {
  const u = new URL(path, "https://x");
  u.searchParams.set(key, value);
  return redirect(u.pathname + u.search);
}
function mapsLink(b) {
  if (b.maps_url && /^https:\/\/(www\.)?google\.com\/maps|^https:\/\/maps\.google\.com|^https:\/\/maps\.app\.goo\.gl/.test(b.maps_url)) return b.maps_url;
  return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(`${b.business_name} ${b.neighborhood || ""} ${b.city || "Newport News"} VA`);
}
async function homePage(request, env, member) {
  const [items, biz] = await Promise.all([announcements(env, 4), listings(env)]);
  const feed = items.length ? items.map(announcementCard).join("") : `<article class="card post"><p>No announcements yet.</p></article>`;
  const quests = liveQuests();
  const areas = new Map();
  for (const b of biz) if (b.neighborhood) areas.set(b.neighborhood, (areas.get(b.neighborhood) || 0) + 1);
  const areaCoins = [...areas].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 6).map(([name, count], i) => coin({ face: esc(name[0].toUpperCase()), tone: "c" + (i + 1), label: name, sub: count + (count === 1 ? " business" : " businesses"), href: "/directory?q=" + encodeURIComponent(name) })).join("");
  const main = `<section class="show">
  <div><h2>Newport News does business here</h2>
  <p>Find local businesses, read and write reviews, and message the owner.</p>
  <div class="row"><a class="btn" href="/directory">Find a business</a>${member ? `<a class="btn steel" href="/hq/dashboard">My business</a>` : `<a class="btn steel" href="/hq/signin">Sign in</a>`}</div></div>
  <div class="stage" data-hero><img src="/hq/static/n.svg" alt="Metal letter N between a red and a green ship light" width="400" height="360"></div>
</section>
${quests.map((q) => questCard(q)).join("")}
${areaCoins ? `<h2 class="sec">Around town</h2><section class="coins" aria-label="Neighborhoods">${areaCoins}</section>` : ""}
<h2 class="sec">Latest announcements</h2>
${feed}
<p><a href="/hq/announcements">All announcements</a></p>
<h2 class="sec">Local businesses</h2>
<div class="grid">${biz.slice(0, 6).map((b) => businessCard(b)).join("")}</div>
<div class="row"><a class="btn ghost" href="/directory">See all ${biz.length} businesses</a><a class="btn ghost" href="/directory/promote">Sponsor a business</a><a class="btn ghost" href="/directory/quests">Sponsored quests</a></div>
<h2 class="sec">Follow Naser LLC</h2>
${stories()}
<h2 class="sec">Projects</h2>
<div class="grid">
  <a class="card biz" href="https://hospital.naser.trade/"><span class="biz-cat">Roblox game</span><strong>Hospital Siege</strong><span class="small">Team-based Roblox game, in private testing.</span></a>
  <a class="card biz" href="/home#profile"><span class="biz-cat">Naser Hub</span><strong>Build your page</strong><span class="small">Make your own creator page on Naser Hub.</span></a>
  <a class="card biz" href="/guide"><span class="biz-cat">Help</span><strong>Guide</strong><span class="small">How NASER HQ and Naser Hub work.</span></a>
</div>`;
  return page({ title: "Home", active: "/", member, main, right: ownerPanel(), notice: notice(new URL(request.url)), path: "/hq/feed", scripts: ["/hq/static/hero.js?v=1"] });
}
async function announcementsPage(request, env, member) {
  const items = await announcements(env, 50);
  return page({ title: "Announcements", path: "/hq/announcements", active: "/hq/announcements", member, main: items.map(announcementCard).join("") || "<p>No announcements yet.</p>", right: ownerPanel() });
}
function mapPage(request, env, member) {
  const main = `<section class="card">
  <p>Spin the globe and tap a dot to open that business's page. Dots show the business's area, not a street address.</p>
  <div id="globe" class="globe" role="img" aria-label="Spinning globe with NASER HQ businesses marked"><canvas id="globe-canvas" width="640" height="640"></canvas></div>
  <ul id="globe-list" class="globe-list" aria-label="Businesses on the map"></ul>
</section>
<section class="card">
  <h2>Find a business anywhere in the world</h2>
  <form class="row" method="get" action="https://www.google.com/maps/search/" target="_blank" rel="noopener">
    <input type="hidden" name="api" value="1">
    <label class="grow"><span class="sr">Business and place</span><input name="query" maxlength="120" required placeholder="Coffee in Tokyo, plumbers in Newport News\u2026"></label>
    <button class="btn" type="submit">Search Google Maps</button>
  </form>
  <p class="small muted">Worldwide search opens Google Maps in a new tab.</p>
</section>`;
  return html(layout({ title: "World business map", active: "/hq/map", member, main, scripts: ["/hq/static/land.js?v=3", "/hq/static/globe.js?v=3"], path: "/hq/map" }));
}
async function businessPage(request, env, member, id) {
  const b = await listing(env, id);
  if (!b) return null;
  const url = new URL(request.url);
  const [profile, reviewsRes] = await Promise.all([
    profileFor(env, b.id),
    env.DB.prepare("SELECT r.id, r.rating, r.body, r.created_at, r.member_id, m.display_name FROM hq_reviews r LEFT JOIN hq_members m ON m.id = r.member_id WHERE r.listing_id = ? AND r.status = 'visible' ORDER BY r.created_at DESC LIMIT 50").bind(b.id).all()
  ]);
  const reviews = reviewsRes.results || [];
  const avg = reviews.length ? reviews.reduce((s, r) => s + Number(r.rating), 0) / reviews.length : 0;
  const ownerVerified = await verifiedMember(env, profile.owner);
  const services = profile.services.length ? `<ul class="svc">${profile.services.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>` : `<p class="muted">The owner hasn't added services yet.</p>`;
  const reviewList = reviews.map((r) => `<article class="review"><div>${stars(r.rating)} <strong>${esc(r.display_name || "Member")}</strong> <span class="muted small">${esc(String(r.created_at).slice(0, 10))}</span></div>${r.body ? `<p class="pre">${esc(r.body)}</p>` : ""}${member && member.id !== r.member_id ? `<form method="post" action="/hq/report" class="inline"><input type="hidden" name="kind" value="review"><input type="hidden" name="target" value="${esc(r.id)}"><input type="hidden" name="back" value="/hq/b/${esc(b.id)}"><button class="link" type="submit">Report</button></form>` : ""}</article>`).join("") || `<p class="muted">No reviews yet.</p>`;
  const reviewForm = member ? `<form method="post" action="/hq/b/${esc(b.id)}/review" class="stack"><label>Rating <select name="rating" required><option value="5">5 stars</option><option value="4">4 stars</option><option value="3">3 stars</option><option value="2">2 stars</option><option value="1">1 star</option></select></label><label>Your review <textarea name="body" maxlength="600" rows="3" placeholder="What was it like?"></textarea></label><button class="btn" type="submit">Post review</button></form>` : `<p><a class="btn ghost" href="/hq/signin?next=${encodeURIComponent("/hq/b/" + b.id)}">Sign in to write a review</a></p>`;
  let messageBox;
  if (!profile.owner) messageBox = `<p class="small muted">This business hasn't been claimed by its owner yet.${member ? ` Are you the owner? <a href="/hq/dashboard?claim=${encodeURIComponent(b.id)}">Claim it</a>.` : ""}</p>`;
  else if (profile.suspended) messageBox = `<p class="small muted">This business can't take messages right now.</p>`;
  else if (!member) messageBox = `<p><a class="btn ghost" href="/hq/signin?next=${encodeURIComponent("/hq/b/" + b.id)}">Sign in to message the owner</a></p>`;
  else if (member.id === profile.owner) messageBox = `<p class="small">You own this listing. <a href="/hq/dashboard">Edit it in your dashboard</a>.</p>`;
  else messageBox = `<form method="post" action="/hq/b/${esc(b.id)}/message" class="stack"><label>Message the owner <textarea name="body" maxlength="1000" rows="3" required></textarea></label><button class="btn" type="submit">Send message</button></form>`;
  const pay = safeUrl(profile.square, SQUARE_HOSTS);
  const main = `<section class="card bizhead">
  <span class="biz-cat">${esc(b.category)}</span>
  <h2>${esc(b.business_name)} ${ownerVerified ? badge("Verified business", "Owner verified by Naser LLC staff") : ""} ${ownerVerified?.recommended ? badge("Recommended", "Owner has a Google Play developer page") : ""}</h2>
  <p class="muted">${esc(b.neighborhood || "")}${b.neighborhood ? " \xB7 " : ""}${esc(b.city || "Newport News")}, Virginia</p>
  ${b.description ? `<p>${esc(b.description)}</p>` : ""}
  <p>${reviews.length ? `${stars(avg)} ${avg.toFixed(1)} from ${reviews.length} review${reviews.length === 1 ? "" : "s"}` : "No reviews yet"}</p>
  <div class="row">
    ${b.website_url && safeUrl(b.website_url) ? `<a class="btn" href="${esc(safeUrl(b.website_url))}" rel="noopener noreferrer nofollow" target="_blank">Website</a>` : ""}
    <a class="btn ghost" href="${esc(mapsLink(b))}" rel="noopener noreferrer" target="_blank">Open in Google Maps</a>
    ${pay ? `<a class="btn ghost" href="${esc(pay)}" rel="noopener noreferrer nofollow" target="_blank">Pay with Square</a>` : ""}
  </div>
  ${b.source === "public" ? `<p class="small muted">Added from public listings. Not submitted by the business.</p>` : ""}
</section>
<section class="card"><h2>Services</h2>${services}</section>
<section class="card"><h2>Message</h2>${messageBox}</section>
<section class="card"><h2>Reviews</h2>${reviewForm}${reviewList}</section>`;
  return page({ title: b.business_name, active: "/directory", member, main, notice: notice(url), right: ownerPanel(), path: "/hq/b/" + b.id, description: (b.description || b.business_name) + " \xB7 NASER HQ local directory" });
}
async function verifiedPage(request, env, member) {
  const rows = (await env.DB.prepare("SELECT v.entity_name, v.entity_state, v.recommended, m.display_name FROM hq_verifications v JOIN hq_members m ON m.id = v.member_id WHERE v.status = 'approved' AND v.member_id NOT IN (SELECT member_id FROM hq_suspensions) ORDER BY v.reviewed_at DESC LIMIT 100").all()).results || [];
  const main = `<section class="card">
  <h2>Verified members</h2>
  <p>Members with a verified badge showed Naser LLC staff a public state business registration, and staff checked it by hand. Members with a Google Play developer page also get a Recommended tag.</p>
  <div class="row"><a class="btn" href="/hq/apply">Apply for a verified badge</a></div>
</section>
<section class="card"><h3>Naser LLC</h3><div class="badges">${OWNER_BADGES.map((b) => badge(b.label, b.detail)).join("")}</div></section>
${rows.map((r) => `<section class="card"><strong>${esc(r.display_name)}</strong> ${badge("Verified business")} ${r.recommended ? badge("Recommended") : ""}<div class="small muted">${esc(r.entity_name)} \xB7 ${esc(r.entity_state)}</div></section>`).join("") || `<p class="muted">No member badges yet.</p>`}`;
  return page({ title: "Verified members", active: "/hq/verified", member, main, right: ownerPanel(), path: "/hq/verified" });
}
async function applyPage(request, env, member) {
  if (!member) return redirect("/hq/signin?next=/hq/apply");
  const mine = await env.DB.prepare("SELECT entity_name, status, created_at FROM hq_verifications WHERE member_id = ? ORDER BY created_at DESC LIMIT 5").bind(member.id).all();
  const history = (mine.results || []).map((r) => `<li>${esc(r.entity_name)}: ${esc(r.status)} (${esc(String(r.created_at).slice(0, 10))})</li>`).join("");
  const main = `<section class="card">
  <h2>Apply for a verified badge</h2>
  <p>Your business must be registered with a state government, for example an LLC or corporation. Give us the public registry page so staff can check it.</p>
  <p class="note warn"><strong>Don't send tax documents or ID numbers.</strong> Never enter an EIN, Social Security number, or a photo of an ID or tax letter. NASER HQ doesn't collect them.</p>
  <form method="post" action="/hq/apply" class="stack">
    <label>Registered business name <input name="entity_name" maxlength="120" required></label>
    <label>State where it's registered <input name="entity_state" maxlength="40" required placeholder="Virginia"></label>
    <label>Link to its page on the state's public business registry <input name="registry_url" type="url" maxlength="300" required placeholder="https://"></label>
    <label>Business website (optional) <input name="website_url" type="url" maxlength="300" placeholder="https://"></label>
    <label>Google Business Profile or other public listing (optional) <input name="profile_url" type="url" maxlength="300" placeholder="https://"></label>
    <label>Google Play developer page, for the Recommended tag (optional) <input name="play_url" type="url" maxlength="300" placeholder="https://play.google.com/store/apps/dev?id=\u2026"></label>
    <button class="btn" type="submit">Send application</button>
  </form>
</section>
${history ? `<section class="card"><h3>Your applications</h3><ul>${history}</ul></section>` : ""}`;
  return page({ title: "Get verified", active: "/hq/verified", member, main, notice: notice(new URL(request.url)) });
}
async function signinPage(request, env, member) {
  const url = new URL(request.url);
  const next = clean(url.searchParams.get("next"), 120);
  const ready = await sessionsReady(env) ? readyProviders(env) : [];
  const buttons = ready.map((p) => `<a class="btn steel" href="/hq/auth/${p.id}${next ? "?next=" + encodeURIComponent(next) : ""}">${brandLogo(p.id)}Continue with ${esc(p.label)}</a>`).join("");
  const main = `<section class="card signin">
  <h2>Sign in to NASER HQ</h2>
  ${member ? `<p>You're signed in as ${esc(member.display_name)}. <a href="/hq/dashboard">Go to your dashboard</a>.</p>` : ""}
  <div class="stack">${buttons || `<p>Sign-in is being set up and isn't open yet. You can still browse everything.</p>`}</div>
  <p class="small muted">NASER HQ is for ages 13 and up. It keeps your name and a sign-in ID from the provider, and never sees your password. See <a href="/hq/privacy">your privacy on NASER HQ</a> and the <a href="/terms">terms</a>.</p>
</section>`;
  return page({ title: "Sign in", active: "", member, main, notice: notice(url) });
}
async function messagesPage(request, env, member) {
  if (!member) return redirect("/hq/signin?next=/hq/messages");
  const url = new URL(request.url);
  const threads = (await env.DB.prepare(
    `SELECT t.id, t.listing_id, t.updated_at, CASE WHEN t.member_a = ?1 THEN t.member_b ELSE t.member_a END AS other_id, m.display_name AS other_name, d.business_name
       FROM hq_threads t
       JOIN hq_members m ON m.id = CASE WHEN t.member_a = ?1 THEN t.member_b ELSE t.member_a END
       LEFT JOIN directory_listings d ON d.id = t.listing_id
      WHERE t.member_a = ?1 OR t.member_b = ?1 ORDER BY t.updated_at DESC LIMIT 50`
  ).bind(member.id).all()).results || [];
  const openId = clean(url.searchParams.get("t"), 60);
  const open = threads.find((t) => t.id === openId) || null;
  const list = threads.map((t) => `<a class="thread${open && t.id === open.id ? " on" : ""}" href="/hq/messages?t=${encodeURIComponent(t.id)}"><span class="av">${esc(String(t.other_name || "?").slice(0, 2).toUpperCase())}</span><span><strong>${esc(t.other_name || "Member")}</strong><span class="small muted">${t.business_name ? esc(t.business_name) : "Direct message"}</span></span></a>`).join("") || `<p class="muted">No messages yet. Open a business page to message its owner.</p>`;
  let convo = `<p class="muted">Pick a conversation.</p>`;
  if (open) {
    const msgs = (await env.DB.prepare("SELECT id, sender_id, body, created_at FROM hq_messages WHERE thread_id = ? ORDER BY created_at ASC LIMIT 200").bind(open.id).all()).results || [];
    const blocked = await env.DB.prepare("SELECT 1 AS x FROM hq_blocks WHERE (blocker_id = ? AND blocked_id = ?) OR (blocker_id = ? AND blocked_id = ?)").bind(member.id, open.other_id, open.other_id, member.id).first();
    convo = `<div class="msgs">${msgs.map((m) => `<div class="msg${m.sender_id === member.id ? " mine" : ""}"><p class="pre">${esc(m.body)}</p><span class="small muted">${esc(String(m.created_at).slice(0, 16).replace("T", " "))} UTC</span>${m.sender_id !== member.id ? `<form method="post" action="/hq/report" class="inline"><input type="hidden" name="kind" value="message"><input type="hidden" name="target" value="${esc(m.id)}"><input type="hidden" name="back" value="/hq/messages?t=${esc(open.id)}"><button class="link" type="submit">Report</button></form>` : ""}</div>`).join("")}</div>
${blocked ? `<p class="muted">Messaging is blocked in this conversation.</p>` : `<form method="post" action="/hq/messages/send" class="row"><input type="hidden" name="thread" value="${esc(open.id)}"><label class="grow"><span class="sr">Message</span><textarea name="body" maxlength="1000" rows="2" required></textarea></label><button class="btn" type="submit">Send</button></form>
<form method="post" action="/hq/messages/block" class="inline"><input type="hidden" name="member" value="${esc(open.other_id)}"><input type="hidden" name="back" value="/hq/messages?t=${esc(open.id)}"><button class="link" type="submit">Block ${esc(open.other_name || "this member")}</button></form>`}
<form method="post" action="/hq/report" class="inline"><input type="hidden" name="kind" value="member"><input type="hidden" name="target" value="${esc(open.other_id)}"><input type="hidden" name="back" value="/hq/messages?t=${esc(open.id)}"><button class="link" type="submit">Report ${esc(open.other_name || "this member")}</button></form>`;
  }
  const main = `<div class="inbox"><nav class="threads" aria-label="Conversations">${list}</nav><section class="convo card">${convo}</section></div>
<p class="small muted">Messages are private between the two of you. Naser LLC staff only look at a message if it's reported.</p>`;
  return page({ title: "Messages", active: "/hq/messages", member, main, notice: notice(url) });
}
async function dashboardPage(request, env, member) {
  if (!member) return redirect("/hq/signin?next=/hq/dashboard");
  const url = new URL(request.url);
  const owned = (await env.DB.prepare(`SELECT p.listing_id, p.services, p.square_link, d.business_name FROM hq_business_profiles p JOIN directory_listings d ON d.id = p.listing_id WHERE p.owner_member_id = ?`).bind(member.id).all()).results || [];
  const claims = (await env.DB.prepare("SELECT c.listing_id, c.status, d.business_name FROM hq_claims c LEFT JOIN directory_listings d ON d.id = c.listing_id WHERE c.member_id = ? ORDER BY c.created_at DESC LIMIT 20").bind(member.id).all()).results || [];
  const verified = await verifiedMember(env, member.id);
  const all = await listings(env);
  const claimFor = clean(url.searchParams.get("claim"), 80);
  const ownedCards = owned.map((o) => {
    let services = [];
    try {
      services = JSON.parse(o.services || "[]");
    } catch {
      services = [];
    }
    return `<section class="card"><h3><a href="/hq/b/${esc(o.listing_id)}">${esc(o.business_name)}</a></h3>
<form method="post" action="/hq/dashboard/profile" class="stack"><input type="hidden" name="listing_id" value="${esc(o.listing_id)}">
<label>Services, one per line <textarea name="services" rows="5" maxlength="2000">${esc(services.join("\n"))}</textarea></label>
<label>Square payment link (optional) <input name="square_link" type="url" maxlength="300" value="${esc(o.square_link)}" placeholder="https://square.link/u/\u2026"></label>
<button class="btn" type="submit">Save</button></form></section>`;
  }).join("");
  const options = all.map((b) => `<option value="${esc(b.id)}"${b.id === claimFor ? " selected" : ""}>${esc(b.business_name)}</option>`).join("");
  const admin = isAdmin(env, member) ? `<section class="card"><h3>Staff</h3><p><a class="btn" href="/hq/admin">Open the staff review screen</a></p></section>` : "";
  const main = `<section class="card">
  <h2>${esc(member.display_name || "Member")} ${verified ? badge("Verified business") : ""} ${verified?.recommended ? badge("Recommended") : ""}</h2>
  <p class="small muted">Signed in with ${esc(PROVIDERS[member.provider]?.label || member.provider)}. Member ID: <code>${esc(member.id)}</code></p>
  <div class="row"><a class="btn ghost" href="/hq/messages">Messages</a>${verified ? "" : `<a class="btn ghost" href="/hq/apply">Get verified</a>`}<form method="post" action="/hq/signout" class="inline"><button class="btn ghost" type="submit">Sign out</button></form></div>
  <p class="small"><a href="/hq/privacy">Your privacy on NASER HQ</a> \xB7 <a href="/hq/account/delete">Delete my account</a></p>
</section>
${admin}
<h2 class="sec">Your businesses</h2>
${ownedCards || `<p class="muted">You don't own a listing here yet.</p>`}
<section class="card"><h3>Claim your business</h3>
<p class="small">Staff check every claim before you can edit a listing. Tell us how to confirm you're the owner, for example a phone number or email on the business website.</p>
<form method="post" action="/hq/claim" class="stack"><label>Business <select name="listing_id" required>${options}</select></label><label>How we can confirm it's yours <textarea name="note" maxlength="300" rows="2" required></textarea></label><button class="btn" type="submit">Send claim</button></form>
${claims.length ? `<ul class="small">${claims.map((c) => `<li>${esc(c.business_name || c.listing_id)}: ${esc(c.status)}</li>`).join("")}</ul>` : ""}
<p class="small muted">Not listed yet? <a href="/directory/list">List your business free</a>.</p></section>`;
  return page({ title: "My business dashboard", active: "/hq/dashboard", member, main, notice: notice(url) });
}
function reportCard(r) {
  const what = { review: "Review", message: "Message", member: "Member" }[r.kind];
  const button = (value, label, ghost = true) => `<button class="btn${ghost ? " ghost" : ""}" name="decision" value="${value}" type="submit">${label}</button>`;
  return `<section class="card"><strong>${what}</strong> by ${esc(r.about_name || "a deleted member")}
${r.content ? `<p class="pre">${esc(r.content)}</p>` : ""}<p class="small muted">Reason: ${esc(r.reason || "none given")}</p>
<form method="post" action="/hq/admin/decide" class="row"><input type="hidden" name="kind" value="report"><input type="hidden" name="id" value="${esc(r.id)}">
${r.kind === "member" ? "" : button("approve", "Hide it", false)}${r.about_id ? button("suspend", r.kind === "member" ? "Suspend member" : "Hide and suspend member") : ""}${button("reject", "No action")}</form></section>`;
}
async function adminPage(request, env, member) {
  if (!isAdmin(env, member)) return member ? redirect("/hq/dashboard?error=forbidden") : redirect("/hq/signin?next=/hq/admin");
  const [claims, vers, reports, suspended] = await Promise.all([
    env.DB.prepare("SELECT c.id, c.note, c.created_at, d.business_name, m.display_name FROM hq_claims c LEFT JOIN directory_listings d ON d.id = c.listing_id LEFT JOIN hq_members m ON m.id = c.member_id WHERE c.status = 'pending' ORDER BY c.created_at LIMIT 50").all(),
    env.DB.prepare("SELECT v.*, m.display_name FROM hq_verifications v LEFT JOIN hq_members m ON m.id = v.member_id WHERE v.status = 'pending' ORDER BY v.created_at LIMIT 50").all(),
    env.DB.prepare(
      `SELECT r.id, r.kind, r.reason, CASE r.kind WHEN 'member' THEN r.target_id ELSE m.id END AS about_id, m.display_name AS about_name, COALESCE(rv.body, ms.body, '') AS content
         FROM hq_reports r
         LEFT JOIN hq_reviews rv ON r.kind = 'review' AND rv.id = r.target_id
         LEFT JOIN hq_messages ms ON r.kind = 'message' AND ms.id = r.target_id
         LEFT JOIN hq_members m ON m.id = CASE r.kind WHEN 'review' THEN rv.member_id WHEN 'message' THEN ms.sender_id ELSE r.target_id END
        WHERE r.status = 'open' ORDER BY r.created_at LIMIT 50`
    ).all(),
    env.DB.prepare("SELECT s.member_id, s.created_at, m.display_name FROM hq_suspensions s LEFT JOIN hq_members m ON m.id = s.member_id ORDER BY s.created_at DESC LIMIT 50").all()
  ]);
  const decide = (kind, id, extra = "") => `<form method="post" action="/hq/admin/decide" class="row"><input type="hidden" name="kind" value="${kind}"><input type="hidden" name="id" value="${esc(id)}">${extra}<button class="btn" name="decision" value="approve" type="submit">Approve</button><button class="btn ghost" name="decision" value="reject" type="submit">Reject</button></form>`;
  const link = (u) => safeUrl(u) ? `<a href="${esc(safeUrl(u))}" rel="noopener noreferrer nofollow" target="_blank">${esc(u)}</a>` : "none";
  const main = `${isSquareOwner(env,member)?'<section class="card"><h2>Square connection</h2><p>Read-only merchant, location and checkout-link verification.</p><a class="btn" href="/hq/admin/square-status">Check Square API</a></section>':""}<h2 class="sec">Business claims</h2>
${(claims.results || []).map((c) => `<section class="card"><strong>${esc(c.display_name)}</strong> claims <strong>${esc(c.business_name)}</strong><p class="pre small">${esc(c.note)}</p>${decide("claim", c.id)}</section>`).join("") || "<p class='muted'>None waiting.</p>"}
<h2 class="sec">Verification applications</h2>
${(vers.results || []).map((v) => `<section class="card"><strong>${esc(v.display_name)}</strong>: ${esc(v.entity_name)} (${esc(v.entity_state)})<ul class="small"><li>Registry: ${link(v.registry_url)}</li><li>Website: ${link(v.website_url)}</li><li>Public listing: ${link(v.profile_url)}</li><li>Google Play: ${link(v.play_url)}</li></ul><p class="small">Check that the registry page is on the state's own website and shows an active entity with this name.</p>${decide("verification", v.id, v.play_url ? `<label class="small"><input type="checkbox" name="recommended" value="1"> Recommended (Google Play page checked)</label>` : "")}</section>`).join("") || "<p class='muted'>None waiting.</p>"}
<h2 class="sec">Reports</h2>
${(reports.results || []).map(reportCard).join("") || "<p class='muted'>None open.</p>"}
<h2 class="sec">Suspended members</h2>
${(suspended.results || []).map((s) => `<section class="card"><strong>${esc(s.display_name || "Member")}</strong> <span class="small muted">since ${esc(String(s.created_at).slice(0, 10))}</span><form method="post" action="/hq/admin/decide" class="row"><input type="hidden" name="kind" value="suspension"><input type="hidden" name="id" value="${esc(s.member_id)}"><button class="btn ghost" name="decision" value="lift" type="submit">Lift suspension</button></form></section>`).join("") || "<p class='muted'>None.</p>"}`;
  return page({ title: "Staff review", active: "", member, main, notice: notice(new URL(request.url)) });
}
async function postReview(request, env, member, id) {
  const b = await listing(env, id);
  if (!b) return null;
  const back0 = "/hq/b/" + encodeURIComponent(b.id);
  const form = await readForm(request);
  const rating = Number(form?.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return back(back0, "error", "invalid");
  if (!await allow(env, "review:" + member.id, 10, DAY)) return back(back0, "error", "limit");
  const profile = await profileFor(env, b.id);
  if (profile.owner === member.id) return back(back0, "error", "forbidden");
  const res = await env.DB.prepare("INSERT OR IGNORE INTO hq_reviews (id, listing_id, member_id, rating, body, created_at) VALUES (?, ?, ?, ?, ?, ?)").bind(newId("r"), b.id, member.id, rating, clean(form.body, 600), nowIso()).run();
  return back(back0, res.meta?.changes ? "ok" : "error", res.meta?.changes ? "review" : "duplicate");
}
async function isBlocked(env, a, b) {
  return Boolean(await env.DB.prepare("SELECT 1 AS x FROM hq_blocks WHERE (blocker_id = ? AND blocked_id = ?) OR (blocker_id = ? AND blocked_id = ?)").bind(a, b, b, a).first());
}
async function addMessage(env, threadId, senderId, body) {
  const now = nowIso();
  await env.DB.prepare("INSERT INTO hq_messages (id, thread_id, sender_id, body, created_at) VALUES (?, ?, ?, ?, ?)").bind(newId("msg"), threadId, senderId, body, now).run();
  await env.DB.prepare("UPDATE hq_threads SET updated_at = ? WHERE id = ?").bind(now, threadId).run();
}
async function postStartMessage(request, env, member, id) {
  const b = await listing(env, id);
  if (!b) return null;
  const back0 = "/hq/b/" + encodeURIComponent(b.id);
  const form = await readForm(request);
  const body = clean(form?.body, 1e3);
  if (!body) return back(back0, "error", "invalid");
  const profile = await profileFor(env, b.id);
  if (!profile.owner || profile.suspended) return back(back0, "error", "notowner");
  if (profile.owner === member.id) return back(back0, "error", "forbidden");
  if (await isBlocked(env, member.id, profile.owner)) return back(back0, "error", "blocked");
  if (!await allow(env, "msg:" + member.id, 30, HOUR) || !await allow(env, "newthread:" + member.id, 10, DAY)) return back(back0, "error", "limit");
  const [a, z] = [member.id, profile.owner].sort();
  let t = await env.DB.prepare("SELECT id FROM hq_threads WHERE member_a = ? AND member_b = ? AND listing_id = ?").bind(a, z, b.id).first();
  if (!t) {
    t = { id: newId("t") };
    await env.DB.prepare("INSERT INTO hq_threads (id, member_a, member_b, listing_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)").bind(t.id, a, z, b.id, nowIso(), nowIso()).run();
  }
  await addMessage(env, t.id, member.id, body);
  return redirect("/hq/messages?t=" + encodeURIComponent(t.id) + "&ok=sent");
}
async function postSend(request, env, member) {
  const form = await readForm(request);
  const threadId = clean(form?.thread, 60);
  const body = clean(form?.body, 1e3);
  const t = await env.DB.prepare("SELECT id, member_a, member_b FROM hq_threads WHERE id = ?").bind(threadId).first();
  if (!t || t.member_a !== member.id && t.member_b !== member.id) return redirect("/hq/messages?error=forbidden");
  const backTo = "/hq/messages?t=" + encodeURIComponent(t.id);
  if (!body) return back(backTo, "error", "invalid");
  const other = t.member_a === member.id ? t.member_b : t.member_a;
  if (await isBlocked(env, member.id, other)) return back(backTo, "error", "blocked");
  if (!await allow(env, "msg:" + member.id, 30, HOUR)) return back(backTo, "error", "limit");
  await addMessage(env, t.id, member.id, body);
  return back(backTo, "ok", "sent");
}
function safeBack(value, fallback) {
  const v = clean(value, 160);
  return /^\/hq\/[A-Za-z0-9/_?=&.-]*$/.test(v) && !v.includes("//") ? v : fallback;
}
async function sharesThread(env, a, b) {
  return Boolean(await env.DB.prepare("SELECT 1 AS x FROM hq_threads WHERE (member_a = ? AND member_b = ?) OR (member_a = ? AND member_b = ?)").bind(a, b, b, a).first());
}
async function postBlock(request, env, member) {
  const form = await readForm(request);
  const other = clean(form?.member, 60);
  const backTo = safeBack(form?.back, "/hq/messages");
  if (!other || other === member.id) return back(backTo, "error", "invalid");
  if (!await sharesThread(env, member.id, other)) return back(backTo, "error", "forbidden");
  await env.DB.prepare("INSERT OR IGNORE INTO hq_blocks (blocker_id, blocked_id, created_at) VALUES (?, ?, ?)").bind(member.id, other, nowIso()).run();
  return back(backTo, "ok", "blocked");
}
async function postReport(request, env, member) {
  const form = await readForm(request);
  const kind = clean(form?.kind, 20);
  const target = clean(form?.target, 60);
  const backTo = safeBack(form?.back, "/hq/dashboard");
  if (!["review", "message", "member"].includes(kind) || !target) return back(backTo, "error", "invalid");
  if (kind === "message") {
    const ok = await env.DB.prepare("SELECT 1 AS x FROM hq_messages m JOIN hq_threads t ON t.id = m.thread_id WHERE m.id = ? AND (t.member_a = ? OR t.member_b = ?)").bind(target, member.id, member.id).first();
    if (!ok) return back(backTo, "error", "forbidden");
  }
  if (kind === "member" && !await sharesThread(env, member.id, target)) return back(backTo, "error", "forbidden");
  if (!await allow(env, "report:" + member.id, 20, DAY)) return back(backTo, "error", "limit");
  await env.DB.prepare("INSERT INTO hq_reports (id, reporter_id, kind, target_id, reason, created_at) VALUES (?, ?, ?, ?, ?, ?)").bind(newId("rp"), member.id, kind, target, clean(form.reason, 300), nowIso()).run();
  return back(backTo, "ok", "reported");
}
async function postClaim(request, env, member) {
  const form = await readForm(request);
  const b = await listing(env, clean(form?.listing_id, 80));
  const note = clean(form?.note, 300);
  if (!b || !note) return redirect("/hq/dashboard?error=invalid");
  if (!await allow(env, "claim:" + member.id, 5, DAY)) return redirect("/hq/dashboard?error=limit");
  const res = await env.DB.prepare("INSERT OR IGNORE INTO hq_claims (id, listing_id, member_id, note, created_at) VALUES (?, ?, ?, ?, ?)").bind(newId("c"), b.id, member.id, note, nowIso()).run();
  return redirect(res.meta?.changes ? "/hq/dashboard?ok=claim" : "/hq/dashboard?error=duplicate");
}
async function postProfile(request, env, member) {
  const form = await readForm(request);
  const listingId = clean(form?.listing_id, 80);
  const row = await env.DB.prepare("SELECT owner_member_id FROM hq_business_profiles WHERE listing_id = ?").bind(listingId).first();
  if (!row || row.owner_member_id !== member.id) return redirect("/hq/dashboard?error=forbidden");
  const services = String(form.services || "").split(/\r?\n/).map((s) => clean(s, 80)).filter(Boolean).slice(0, 20);
  const square = safeUrl(form.square_link, SQUARE_HOSTS);
  if (square === null) return redirect("/hq/dashboard?error=invalid");
  await env.DB.prepare("UPDATE hq_business_profiles SET services = ?, square_link = ?, updated_at = ? WHERE listing_id = ?").bind(JSON.stringify(services), square || "", nowIso(), listingId).run();
  return redirect("/hq/dashboard?ok=saved");
}
async function postApply(request, env, member) {
  const form = await readForm(request);
  const name = clean(form?.entity_name, 120);
  const state = clean(form?.entity_state, 40);
  const registry = safeUrl(form?.registry_url);
  const website = safeUrl(form?.website_url);
  const profile = safeUrl(form?.profile_url);
  const play = safeUrl(form?.play_url, PLAY_HOSTS);
  const all = [name, state, form?.registry_url, form?.website_url, form?.profile_url, form?.play_url].join(" ");
  if (/\b\d{2}-?\d{7}\b|\b\d{3}-?\d{2}-?\d{4}\b/.test(all)) return redirect("/hq/apply?error=invalid");
  if (!name || !state || !registry || website === null || profile === null || play === null) return redirect("/hq/apply?error=invalid");
  if (!await allow(env, "apply:" + member.id, 3, DAY)) return redirect("/hq/apply?error=limit");
  const pending = await env.DB.prepare("SELECT 1 AS x FROM hq_verifications WHERE member_id = ? AND status = 'pending'").bind(member.id).first();
  if (pending) return redirect("/hq/apply?error=duplicate");
  await env.DB.prepare("INSERT INTO hq_verifications (id, member_id, entity_name, entity_state, registry_url, website_url, profile_url, play_url, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)").bind(newId("v"), member.id, name, state, registry, website || "", profile || "", play || "", nowIso()).run();
  return redirect("/hq/apply?ok=applied");
}
async function reportedMember(env, report) {
  // Checked when the report was sent. The account may be deleted by now, and can still be suspended.
  if (report.kind === "member") return report.target_id;
  if (report.kind === "review") return (await env.DB.prepare("SELECT member_id FROM hq_reviews WHERE id = ?").bind(report.target_id).first())?.member_id || "";
  return (await env.DB.prepare("SELECT sender_id FROM hq_messages WHERE id = ?").bind(report.target_id).first())?.sender_id || "";
}
async function postDecide(request, env, member) {
  if (!isAdmin(env, member)) return redirect("/hq/dashboard?error=forbidden");
  const form = await readForm(request);
  const kind = clean(form?.kind, 20);
  const id = clean(form?.id, 60);
  const approve = form?.decision === "approve";
  const now = nowIso();
  if (kind === "claim") {
    const c = await env.DB.prepare("SELECT listing_id, member_id FROM hq_claims WHERE id = ? AND status = 'pending'").bind(id).first();
    if (!c) return redirect("/hq/admin?error=invalid");
    await env.DB.prepare("UPDATE hq_claims SET status = ?, reviewed_at = ? WHERE id = ?").bind(approve ? "approved" : "rejected", now, id).run();
    if (approve) {
      await env.DB.prepare("INSERT INTO hq_business_profiles (listing_id, owner_member_id, updated_at) VALUES (?, ?, ?) ON CONFLICT(listing_id) DO UPDATE SET owner_member_id = excluded.owner_member_id, updated_at = excluded.updated_at").bind(c.listing_id, c.member_id, now).run();
    }
  } else if (kind === "verification") {
    const res = await env.DB.prepare("UPDATE hq_verifications SET status = ?, recommended = ?, reviewed_at = ? WHERE id = ? AND status = 'pending'").bind(approve ? "approved" : "rejected", approve && form.recommended === "1" ? 1 : 0, now, id).run();
    if (!res.meta?.changes) return redirect("/hq/admin?error=invalid");
  } else if (kind === "report") {
    const r = await env.DB.prepare("SELECT kind, target_id FROM hq_reports WHERE id = ? AND status = 'open'").bind(id).first();
    const suspend = form?.decision === "suspend";
    if (!r) return redirect("/hq/admin?error=invalid");
    if (suspend) {
      const about = await reportedMember(env, r);
      if (!about || isAdmin(env, { id: about })) return redirect("/hq/admin?error=invalid");
      await env.DB.prepare("INSERT OR IGNORE INTO hq_suspensions (member_id, suspended_by, created_at) VALUES (?, ?, ?)").bind(about, member.id, now).run();
    }
    if ((approve || suspend) && r.kind === "review") await env.DB.prepare("UPDATE hq_reviews SET status = 'hidden' WHERE id = ?").bind(r.target_id).run();
    if ((approve || suspend) && r.kind === "message") await env.DB.prepare("UPDATE hq_messages SET body = '[Removed by Naser LLC staff]' WHERE id = ?").bind(r.target_id).run();
    await env.DB.prepare("UPDATE hq_reports SET status = 'closed' WHERE id = ?").bind(id).run();
    // Reports kept after an account was deleted go once staff have decided.
    await env.DB.prepare("DELETE FROM hq_reports WHERE id = ? AND kind = 'member' AND target_id NOT IN (SELECT id FROM hq_members)").bind(id).run();
  } else if (kind === "suspension" && form?.decision === "lift") {
    await env.DB.prepare("DELETE FROM hq_suspensions WHERE member_id = ?").bind(id).run();
  } else {
    return redirect("/hq/admin?error=invalid");
  }
  return redirect("/hq/admin?ok=decided");
}
const WRITE_ROUTES = [
  [/^\/hq\/b\/([A-Za-z0-9_-]{1,80})\/review$/, postReview],
  [/^\/hq\/b\/([A-Za-z0-9_-]{1,80})\/message$/, postStartMessage],
  [/^\/hq\/messages\/send$/, postSend],
  [/^\/hq\/messages\/block$/, postBlock],
  [/^\/hq\/report$/, postReport],
  [/^\/hq\/claim$/, postClaim],
  [/^\/hq\/account\/delete$/, postDeleteAccount],
  [/^\/hq\/dashboard\/profile$/, postProfile],
  [/^\/hq\/apply$/, postApply],
  [/^\/hq\/admin\/decide$/, postDecide]
];
export async function handleHq(request, env, fetcher = fetch) {
  const url = new URL(request.url);
  const path = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, "") : url.pathname;
  const method = request.method;
  const isRead = method === "GET" || method === "HEAD";
  if (path === "/auth/discord" && isRead) return redirect("/hq/signin?next=/hq/dashboard");
  if (isRead) {
    if (path === "/local-directory" || path === "/hq/businesses") return redirect("/directory" + url.search);
    if (path === "/brand/verification" || path === "/brand/verfication") return new Response(null, { status: 301, headers: { location: "/verify" } });
    if (path === "/business-sign-in") return redirect("/hq/signin");
    if (path === "/hq/sponsor") return redirect("/directory/promote");
    if (path === "/quests" || path === "/hq/quests") return redirect("/directory/quests");
    if (path === "/sitemap.xml") return sitemap();
    if (path === "/support" || path === "/help" || path === "/contact") return redirect("/report");
    if (path === "/build" || path === "/build-your-page" || path === "/my-page") return redirect("/home#profile");
    if (path === "/hub" || path === "/opportunities") return redirect("/");
    if (path === "/updates" || path === "/changelog") return redirect("/hq/announcements");
  }
  if (isRead && path === "/") return networkPage();
  if (isRead && path === "/hq/api/network") return networkApi(env);
  if (isRead && path === "/hq/admin/square-status") return squareStatusRoute(request, env, fetcher);
  const invite = /^\/hq\/invite\/([a-z-]+)$/.exec(path);
  if (isRead && invite) return invitePage(invite[1]);
  const OWN = ["/", "/hq", "/directory", "/directory/list", "/directory/promote", "/directory/quests", "/verify", "/u/naser"];
  if (!OWN.includes(path) && !path.startsWith("/hq/")) return null;
  if (path === "/hq") return redirect("/");
  if (path === "/hq/api/places" && isRead) {
    const biz2 = await listings(env);
    const places = biz2.map((b) => {
      const [lat, lng] = coordsFor(b);
      return { id: b.id, name: b.business_name, category: b.category, area: b.neighborhood || b.city, lat, lng };
    });
    places.unshift({ id: "", name: COMPANY.name + " \xB7 NASER HQ", category: "Home base", area: COMPANY.city, lat: 37.0871, lng: -76.473 });
    return json({ places }, 200, { "cache-control": "public, max-age=300" });
  }
  const authStart = /^\/hq\/auth\/(google|apple|meta|discord|tiktok)$/.exec(path);
  if (authStart && isRead) return startSignIn(request, env, authStart[1]);
  const authBack = /^\/hq\/auth\/(google|apple|meta|discord|tiktok)\/callback$/.exec(path);
  if (authBack && isRead) return finishSignIn(request, env, authBack[1], fetcher);
  if (!env.DB) return html("<!doctype html><title>NASER HQ</title><p>NASER HQ is being set up. Please try again soon.</p>", { status: 503 });
  const member = await currentMember(request, env);
  if (method === "POST") {
    if (!sameOrigin(request)) return json({ ok: false, error: "Cross-site request refused." }, 403);
    if (path === "/directory/list") return listSubmit(request, env, member);
    if (path === "/hq/signout") return signOut(request, env);
    for (const [re, fn] of WRITE_ROUTES) {
      const m = re.exec(path);
      if (!m) continue;
      if (!member) return redirect("/hq/signin?error=signin");
      if (!await allow(env, "w:" + clientIp(request), 120, HOUR)) return redirect("/hq/dashboard?error=limit");
      const res = await (m[1] ? fn(request, env, member, m[1]) : fn(request, env, member));
      return res || new Response("Not found", { status: 404 });
    }
    return null;
  }
  if (!isRead) return null;
  if (path === "/hq/feed") return homePage(request, env, member);
  if (path === "/directory") return directoryPage(request, env, member);
  if (path === "/directory/list") return listFormPage(request, env, member);
  if (path === "/directory/promote") return promotePage(request, env, member);
  if (path === "/directory/quests") return questsPage(request, env, member);
  if (path === "/verify") return verifyPage(request, env, member);
  if (path === "/u/naser") return profilePage(request, env, member);
  if (path === "/hq/announcements") return announcementsPage(request, env, member);
  if (path === "/hq/map") return redirect("/#network");
  if (path === "/hq/verified") return verifiedPage(request, env, member);
  if (path === "/hq/apply") return applyPage(request, env, member);
  if (path === "/hq/signin") return signinPage(request, env, member);
  if (path === "/hq/messages") return messagesPage(request, env, member);
  if (path === "/hq/dashboard") return dashboardPage(request, env, member);
  if (path === "/hq/privacy") return privacyPage(member);
  if (path === "/hq/account/delete") return deleteAccountPage(request, member);
  if (path === "/hq/admin") return adminPage(request, env, member);
  const biz = /^\/hq\/b\/([A-Za-z0-9_-]{1,80})$/.exec(path);
  if (biz) return await businessPage(request, env, member, biz[1]) || html(layout({ title: "Not found", member, main: "<p>That business isn't listed. <a href='/directory'>See local businesses</a>.</p>" }), { status: 404 });
  return html(layout({ title: "Not found", member, main: "<p>That page doesn't exist. <a href='/'>Go home</a>.</p>" }), { status: 404 });
}

