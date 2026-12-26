import { esc, html } from "./lib.mjs";
import { OFFICIAL_ACCOUNTS, COMPANY, NOT_AFFILIATED, OWNER_BADGES, AREAS, HUB_LINKS } from "./data.mjs";
import { icon, brandLogo } from "./icons.mjs";

export const CHECK = '<svg class="ck" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="11" fill="currentColor"/><path d="M7 12.5l3.2 3.2 7.3-7.3" fill="none" stroke="#06131c" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const MESSAGES = {
  ok: {
    review: "Thanks. Your review is posted.",
    sent: "Message sent.",
    blocked: "Blocked. They can't message you anymore.",
    reported: "Thanks. Naser LLC staff will look at your report.",
    claim: "Claim sent. Naser LLC staff will check it and get back to you here.",
    saved: "Saved.",
    listed: "Thanks. Your listing was sent and will show once Naser LLC checks it.",
    applied: "Application sent. Staff check it by hand, usually within a few days.",
    decided: "Decision saved.",
    deleted: "Your NASER HQ account and its data are deleted."
  },
  error: {
    signin: "Sign in first.",
    unavailable: "That sign-in isn't turned on yet.",
    failed: "Sign-in didn't finish. Please try again.",
    invalid: "Some details were missing or not valid. Please check and try again.",
    limit: "Too many tries. Please wait a while and try again.",
    blocked: "You can't message this member.",
    notowner: "This business hasn't been claimed by its owner yet, so it can't take messages.",
    forbidden: "That isn't available to your account.",
    duplicate: "You already did that.",
    signout: "You're signed out in this browser, but we couldn't end the session on our side. If someone else may have used your account, contact Support.",
    suspended: "This account is suspended. If you think that's a mistake, contact Support."
  }
};
export function badge(label, title = "") {
  return `<span class="badge" title="${esc(title || label)}">${CHECK}${esc(label)}</span>`;
}
function initials(text) {
  return esc(String(text || "?").replace(/^@/, "").slice(0, 2).toUpperCase());
}
function srv(href, title, face, on = false) {
  return `<a class="srv${on ? " on" : ""}" href="${href}" title="${title}" aria-label="${title}"${on ? ' aria-current="page"' : ""}>${face}</a>`;
}
export function layout({ title, active = "/", member = null, main, right = "", scripts = [], notice: notice2 = "", path = "", description = "" }) {
  const desc = description || "NASER HQ by Naser LLC: announcements, local businesses, a world business map, verified members and messages.";
  const canonical = path ? "https://naser.trade" + path : "";
  const areas = AREAS.map((a) => `<a class="area${a.path === active ? " on" : ""}" href="${a.path}"${a.path === active ? ' aria-current="page"' : ""}><span class="hash">#</span>${esc(a.name)}</a>`).join("");
  const hub = HUB_LINKS.map((l) => `<a href="${l.href}">${esc(l.label)}</a>`).join("");
  const who = member ? `<a class="me" href="/hq/dashboard"><span class="av">${initials(member.display_name)}</span><span>${esc(member.display_name || "Member")}</span></a>` : `<a class="me" href="/hq/signin"><span class="av">+</span><span>Sign in</span></a>`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)} \xB7 NASER HQ</title>
<meta name="description" content="${esc(desc)}">
${canonical ? `<link rel="canonical" href="${esc(canonical)}"><meta property="og:url" content="${esc(canonical)}">` : `<meta name="robots" content="noindex">`}
<meta property="og:type" content="website"><meta property="og:site_name" content="NASER HQ \xB7 Naser LLC"><meta property="og:title" content="${esc(title)} \xB7 NASER HQ"><meta property="og:description" content="${esc(desc)}">
<link rel="icon" href="/hq/static/icon.svg?v=2" type="image/svg+xml">
<meta name="theme-color" content="#0c0d0e">
<link rel="stylesheet" href="/hq/static/hq.css?v=6">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<div class="app">
  <nav class="rail" aria-label="Spaces">
    ${srv("/", "NASER HQ", "N", active === "/")}
    ${srv("/hq/map", "World business map", icon("globe"), active === "/hq/map")}
    ${srv("/directory", "Local businesses", "757", active.startsWith("/directory"))}
    ${srv("/hq/messages", "Messages", icon("inbox"), active === "/hq/messages")}
    ${srv("https://hospital.naser.trade/", "Hospital Siege", "HS")}
    ${srv("/home", "Naser Hub", "Hub")}
  </nav>
  <aside class="side" id="side" aria-label="Areas">
    <div class="side-head"><strong>NASER HQ</strong><span>by ${esc(COMPANY.name)}</span></div>
    <p class="side-label">Areas</p>
    ${areas}
    <p class="side-label">Naser Hub</p>
    <div class="hub-links">${hub}</div>
    <div class="side-foot">${who}</div>
  </aside>
  <main id="main" class="main">
    <header class="topbar"><button class="menu" type="button" aria-controls="side" aria-expanded="false" data-menu aria-label="Menu">\u2630</button><h1>${esc(title)}</h1></header>
    ${notice2}
    ${main}
    <footer class="foot">
      <div class="foot-links">${hub}<a href="/directory">Local directory</a><a href="/verify">Verify</a><a href="/report">Report a concern</a></div>
      <p>${esc(COMPANY.name)} \xB7 ${esc(COMPANY.city)} \xB7 Registered in ${esc(COMPANY.state)}, effective ${esc(COMPANY.registeredOn)}.</p>
    </footer>
  </main>
  ${right ? `<aside class="panel" aria-label="About">${right}</aside>` : ""}
</div>
<nav class="tabs" aria-label="Quick tabs">
  ${[["/", "Home", "home"], ["/hq/map", "Map", "map"], ["/directory", "Local", "local"], ["/hq/messages", "Inbox", "inbox"], ["/hq/dashboard", "Me", "me"]].map(([href, label, name]) => {
    const on = href === "/" ? active === "/" : active.startsWith(href);
    return `<a href="${href}"${on ? ' class="on" aria-current="page"' : ""}>${icon(name)}${label}</a>`;
  }).join("")}
</nav>
<script src="/hq/static/hq.js?v=3" defer><\/script>
${scripts.map((s) => `<script src="${esc(s)}" defer><\/script>`).join("")}
</body>
</html>`;
}
export function notice(url) {
  const ok = MESSAGES.ok[url.searchParams.get("ok")];
  const err = MESSAGES.error[url.searchParams.get("error")];
  if (ok) return `<p class="note ok" role="status">${esc(ok)}</p>`;
  if (err) return `<p class="note err" role="alert">${esc(err)}</p>`;
  return "";
}
export function coin({ face, tone, label, sub = "", href = "", title = "" }) {
  const inner = `<span class="disc ${tone}" aria-hidden="true">${face}</span><span>${esc(label)}</span>${sub ? `<span class="muted small">${esc(sub)}</span>` : ""}`;
  if (!href) return `<div class="coin"${title ? ` title="${esc(title)}"` : ""}>${inner}</div>`;
  return `<a class="coin" href="${esc(href)}"${href.startsWith("http") ? ' rel="noopener noreferrer" target="_blank"' : ""}>${inner}</a>`;
}
export function stories() {
  return `<section class="coins" aria-label="Official accounts">${OFFICIAL_ACCOUNTS.map((a) => coin({ face: brandLogo(a.id) || initials(a.label), tone: "b-" + a.id, label: a.label, sub: a.handle, href: a.url, title: a.note })).join("")}</section>`;
}
export function ownerPanel() {
  return `<div class="card prof">
  <div class="cover"></div>
  <div class="prof-body">
    <span class="av xl">N</span>
    <h2><a href="/u/naser">Naser</a></h2>
    <p class="muted">Founder of ${esc(COMPANY.name)} \xB7 Public figure</p>
    <div class="badges">${OWNER_BADGES.map((b) => badge(b.label, b.detail)).join("")}</div>
    <p class="small">${esc(COMPANY.name)} is registered with the ${esc(COMPANY.registrar)}, effective ${esc(COMPANY.registeredOn)}. Anyone can look it up in the <a href="${esc(COMPANY.registryUrl)}" rel="noopener noreferrer" target="_blank">state's public business search</a>.</p>
    <ul class="facts small">${COMPANY.phone ? `<li><strong>Phone</strong> <a href="${esc(COMPANY.phoneHref)}">${esc(COMPANY.phone)}</a></li>` : ""}<li><strong>Hours</strong> ${esc(COMPANY.hours)}</li><li><strong>Website</strong> ${esc(COMPANY.website)}</li><li><strong>Based in</strong> ${esc(COMPANY.city)}</li></ul>
    <p class="small muted">${esc(COMPANY.name)} (naser.trade) is not affiliated with similarly named companies such as ${esc(NOT_AFFILIATED.join(", "))}.</p>
  </div>
</div>
<div class="card">
  <h3>Official accounts</h3>
  <ul class="acct">${OFFICIAL_ACCOUNTS.map((a) => `<li><strong>${esc(a.label)}</strong> ${a.url ? `<a href="${esc(a.url)}"${a.url.startsWith("http") ? ' rel="noopener noreferrer" target="_blank"' : ""}>${esc(a.handle)}</a>` : esc(a.handle)} <span class="muted">${esc(a.note)}</span></li>`).join("")}</ul>
  <p class="small muted">Accounts not on this list aren't run by Naser LLC. Report fakes through <a href="/report">Support</a>.</p>
</div>`;
}
export function announcementCard(a) {
  const when = a.created_at ? new Date(Number(a.created_at)).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "America/New_York" }) : "";
  return `<article class="card post">
  <header class="post-head"><span class="av">N</span><div><strong>${esc(a.author_name || "NASER HQ")}</strong> ${badge("Owner \xB7 Verified staff")}<div class="muted small">#announcements \xB7 ${esc(when)}</div></div></header>
  ${a.title ? `<h3>${esc(a.title)}</h3>` : ""}
  <p class="pre">${esc(a.body)}</p>
</article>`;
}
export function businessCard(b, extra = "") {
  return `<a class="card biz" href="/hq/b/${encodeURIComponent(b.id)}">
  <span class="biz-cat">${esc(b.category)}</span>
  <strong>${esc(b.business_name)}</strong>
  <span class="muted small">${esc(b.neighborhood || b.city)}</span>
  ${b.description ? `<span class="small">${esc(b.description)}</span>` : ""}
  ${extra}
</a>`;
}
export function stars(n) {
  const v = Math.max(0, Math.min(5, Math.round(Number(n) || 0)));
  return `<span class="stars" aria-label="${v} out of 5 stars">${"\u2605".repeat(v)}${"\u2606".repeat(5 - v)}</span>`;
}
