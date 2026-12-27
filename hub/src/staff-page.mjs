import { hubName, hubMetadata, hubIcons } from "./hub-brand.mjs";
import { harbor } from "./harbor.mjs";
import { STAFF_CSS } from "./staff-style.mjs";
import { STAFF_JS } from "./staff-client.mjs";

const icons = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  tasks: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="m8 12 3 3 5-6"/>',
  list: '<path d="M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5"/>',
  board: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16m6-16v16"/>',
  links: '<path d="m10 14 4-4m-1 7-2 2A5 5 0 0 1 4 12l3-3a5 5 0 0 1 7 0m-4 6a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2"/>',
  inbox: '<path d="m3 12 3-8h12l3 8v7H3zM3 12h5l2 3h4l2-3h5"/>',
  globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  directory: '<rect x="5" y="3" width="15" height="18" rx="2"/><path d="M3 7h4m-4 5h4m-4 5h4m4-10h5m-5 4h4"/>',
  arrow: '<path d="M5 19 19 5M6 5h13v13"/>',
  panel: '<rect x="2.5" y="4" width="19" height="16" rx="2"/><path d="M9 4v16"/>',
  right: '<path d="m9 6 6 6-6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  search: '<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  logout: '<path d="M10 4H4v16h6m0-8h11m-5-5 5 5-5 5"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/>',
  pin: '<path d="M20 10q0 5-8 12-8-7-8-12a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  done: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  flag: '<path d="M5 21V4q3-2 7 0t7 0v10q-3 2-7 0t-7 0"/>',
  filter: '<path d="M3 7h3m5 0h10M3 17h10m5 0h3"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>',
  sort: '<path d="M7 20V4L3 8m4-4 4 4m6-4v16l4-4m-4 4-4-4"/>',
  close: '<path d="m5 5 14 14M5 19 19 5"/>',
  trash: '<path d="M3 6h18m-12 0V3h6v3M5 6l1 15h12l1-15m-9 4v7m4-7v7"/>',
  copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V3H4v13h1"/>',
  edit: '<path d="m4 16-1 5 5-1L21 7l-4-4zM14 6l4 4"/>',
  refresh: '<path d="M20 10a8 8 0 1 0-1 7m1-13v6h-6"/>',
  lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M7 10V7a5 5 0 0 1 10 0v3"/>'
};
const icon = (name) => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const symbols = `<svg width="0" height="0" aria-hidden="true" class="symbols"><defs>${Object.entries(icons).map(([name, shape]) =>
  `<symbol id="i-${name}" viewBox="0 0 24 24">${shape}</symbol>`).join("")}</defs></svg>`;
const brand = `<a class="brand" href="/admin/staff">
  <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true"><rect width="36" height="36" rx="10" fill="#6354e7"/>
    <path fill="#fff" d="M6 28 10 8h5l7 11 2-11h6l-4 20h-5l-7-11-2 11z"/></svg>
  <span>${hubName}<small>Naser LLC</small></span></a>`;

const projects = {
  web: ["Web Studio", "Custom websites and promo cards for Newport News and Hampton Roads businesses.", "/admin/requests", "Review requests"],
  directory: ["757 Directory", "Local business listings, sponsored spots and personal creator pages.", "/admin/directory", "Manage directory"],
  siege: ["Hospital Siege", "Roblox v0.35 is in private beta. Only approved playtesters have access.", "https://hospital.naser.trade/", "Development site"],
  roleplay: ["County Roleplay", "Rensselaer County Roleplay Server on Roblox. Coordinate sessions in the server’s own Discord.", "https://discord.gg/hpcKMK5PN", "Roleplay Discord"],
  hq: ["NASER HQ", "Community announcements, creator networking and playtest updates.", "https://discord.gg/CYS5uqkunY", "Open Discord"],
  studio: ["Naser LLC", "Independent web studio, community hub and game development workspace in Newport News, Virginia.", "https://naser.trade/", "Naser Trade"]
};
const resources = {
  "Naser Trade": [
    ["Official website", "naser.trade", "https://naser.trade/"],
    ["Website quotes", "Request a quote", "/website"],
    ["757 directory", "Business listings", "/directory"],
    ["Creator pages", "Build a page", "/build"],
    ["Announcements", "Latest updates", "/announcements"],
  ],
  "Discord & Roblox": [
    ["NASER HQ", "Discord · dev.naser", "https://discord.gg/CYS5uqkunY"],
    ["Hospital Siege", "v0.35 · Private beta", "https://hospital.naser.trade/"],
    ["Rensselaer County Roleplay", "Discord server", "https://discord.gg/hpcKMK5PN"],
    ["Roblox", "DeveloperNaser", "https://www.roblox.com/users/9781784676/profile"],
    ["Roblox group", "backyards studios", "https://www.roblox.com/communities/784391705"]
  ],
  "Social accounts": [
    ["Instagram", "@757naserllc", "https://www.instagram.com/757naserllc/"],
    ["TikTok", "@nasertrade", "https://www.tiktok.com/@nasertrade"],
    ["TikTok", "@dev.naser", "https://www.tiktok.com/@dev.naser"]
  ]
};
const external = 'target="_blank" rel="noopener noreferrer"';
const accountLinks = Object.entries(resources).map(([name, links]) => `<section class="links card"><h2>${name}</h2>${
  links.map(([label, detail, url]) => `<div><a href="${url}" ${external}><span>${label}<small>${detail}</small></span>${icon("arrow")}</a>
    <button class="plain copy" title="Copy link" aria-label="Copy ${label} link for ${detail}">${icon("copy")}</button></div>`).join("")}</section>`).join("");

const login = `<main class="login"><section class="card">${brand}
  <h1>Owner sign-in</h1>
  <p>Sign in to manage tasks for Naser LLC.</p>
  <form id="login" method="post" action="/api/admin/login">
    <label>Owner password<input type="password" name="password" autocomplete="current-password" required></label>
    <button class="primary">${icon("lock")}Sign in</button>
    <p role="alert" id="login-error"></p>
  </form><a href="/">Back to naser.trade</a>
</section></main>`;

const sidebar = `<aside id="nav">
  <div class="brand-row">${brand}<button class="plain" id="close-nav" aria-label="Close menu">${icon("close")}</button></div>
  <nav aria-label="Workspace">
    <h2>Workspace</h2>
    <a href="#dashboard">${icon("grid")} Dashboard</a>
    <a href="#tasks">${icon("tasks")} All tasks <span class="count" id="total"></span></a>
    <a href="#links">${icon("links")} Official links</a>
    <h2>Projects</h2>
    ${Object.entries(projects).map(([id, [name, description, url, action]]) =>
      `<a href="#${id}" data-description="${description}" data-url="${url}" data-action="${action}"><i class="dot ${id}"></i>${name}</a>`).join("")}
    <h2>Management</h2>
    <a href="/admin/requests">${icon("inbox")} Requests${icon("arrow")}</a>
    <a href="/admin/directory">${icon("directory")} Directory${icon("arrow")}</a>
  </nav>
  <div class="foot"><a href="https://naser.trade/" ${external}>${icon("globe")} naser.trade${icon("arrow")}</a>
    <div class="profile"><b>N</b><span>dev.naser<small>Owner</small></span>
      <button class="plain" id="logout" aria-label="Sign out" title="Sign out">${icon("logout")}</button>
    </div>
  </div>
</aside><button id="shade" hidden tabindex="-1" aria-label="Close navigation"></button>`;

const metrics = [
  ["open", "Open tasks", "tasks"], ["in_progress", "In progress", "clock"],
  ["high", "High priority", "flag"], ["done", "Completed", "done"]
];
const dashboard = `<section id="overview">
  <div class="welcome">${harbor}
    <div><p>${icon("calendar")} <span id="date"></span><span class="location">${icon("pin")}Newport News, VA</span></p>
    <h1 id="greeting">Welcome, Naser</h1>
    <p id="summary">Loading your tasks…</p></div>
  </div>
  <div class="metrics">${metrics.map(([key, label, symbol]) => `
    <button class="card metric ${key}" data-metric="${key}" aria-pressed="false">
      <span class="tile">${icon(symbol)}</span><span>${label}<strong>–</strong></span>
    </button>`).join("")}</div>
</section>`;

const list = `<section class="card" id="work">
  <header><h2>Task list</h2><span id="matches" class="count" aria-live="polite"></span>
    <div class="tools">
      <button id="copy-list" title="Copy the visible task titles, projects, priorities and statuses" disabled>${icon("copy")}Copy list</button>
      <button id="filters" aria-expanded="false" aria-controls="filter-bar">${icon("filter")}Filter</button>
      <label class="sort">${icon("sort")}Sort<select id="sort" aria-label="Sort tasks">
        <option value="new">Newest first</option><option value="priority">Priority</option><option value="due">Due date</option>
        <option value="project">Project</option><option value="name">Task name</option><option value="recent">Recently updated</option>
      </select></label>
      <div class="switch"><button data-mode="list" aria-label="List view" title="List view" aria-pressed="true">${icon("list")}</button>
        <button data-mode="board" aria-label="Board view" title="Board view" aria-pressed="false">${icon("board")}</button></div>
    </div>
  </header>
  <div id="filter-bar" hidden>
    <select id="project" aria-label="Filter by project"><option value="">All projects</option></select>
    <select id="priority" aria-label="Filter by priority"><option value="">All priorities</option></select>
    <select id="status" aria-label="Filter by status"><option value="">All statuses</option><option value="open">Open tasks</option></select>
    <select id="due" aria-label="Filter by due date"><option value="">Any due date</option><option value="late">Overdue</option><option value="today">Due today</option><option value="scheduled">Scheduled</option><option value="none">No due date</option></select>
    <button id="reset">Clear filters</button>
  </div>
  <div id="results"></div>
</section>`;

const suggestions = `<section class="card" id="suggestions" aria-labelledby="suggestion-heading" hidden>
  <header><h2 id="suggestion-heading">Suggested next steps</h2>
    <p class="timing">${icon("clock")}<span id="checked"></span> · Every 30 minutes</p>
  </header>
  <div id="ideas"></div>
  <p class="timing" id="inbox-status" hidden><span></span> <a href="/dashboard#dashboard-inbox">Open creator inbox</a></p>
</section>
<p class="timing" id="sync" hidden>${icon("refresh")}<span id="refreshed"></span> · Every 30 minutes</p>`;

const editor = `<dialog id="editor" aria-labelledby="heading">
  <form id="form" method="dialog">
    <header><h2 id="heading">New task</h2><button class="plain" type="button" id="close" aria-label="Close">${icon("close")}</button></header>
    <label>Task name<input name="title" maxlength="120" required placeholder="What needs to be done?" autofocus></label>
    <label>Project<select name="project" required></select></label>
    <div class="pair"><label>Status<select name="status"></select></label><label>Priority<select name="priority"></select></label></div>
    <div class="pair"><label>Assignee<input name="assignee" placeholder="Unassigned" maxlength="80"></label>
    <label>Due date<input name="dueDate" type="date" max="9999-12-31"></label></div>
    <label>Notes<textarea name="notes" rows="4" placeholder="Add details or next steps" maxlength="2000"></textarea></label>
    <a id="project-link" ${external}></a>
    <p id="form-error" role="alert"></p>
    <footer><button id="delete" type="button">${icon("trash")}Delete</button>
      <button id="cancel" type="button">Cancel</button><button class="primary" id="save">Create task</button></footer>
  </form>
</dialog>`;

const staff = `<a class="skip" href="#main">Skip to tasks</a>${sidebar}
<main id="main" tabindex="-1">
  <div class="topbar">
    <button class="plain" id="toggle" title="Toggle navigation" aria-label="Toggle navigation" aria-controls="nav">${icon("panel")}</button>
    <div class="crumb">${hubName} ${icon("right")}<b id="current">Dashboard</b></div>
    <label class="search">${icon("search")}<input id="search" aria-label="Search tasks" placeholder="Search tasks…" type="search"><kbd>/</kbd></label>
    <button class="plain" id="refresh" aria-label="Refresh tasks" title="Refresh tasks">${icon("refresh")}</button>
    <button class="primary" id="add">${icon("plus")}New task</button>
  </div>
  <div class="content">
    ${dashboard}
    <section id="intro" hidden><div><h1></h1><p></p></div><a ${external}></a></section>
    <div id="resources" hidden>${accountLinks}</div>
    <p id="error" role="alert"></p>
    ${list}
    ${suggestions}
  </div>
</main>${editor}<div id="toast" role="status"></div>`;

// The standalone route lives alongside the current creator site. Keep the
// original integrated build's management links intact on older deployments.
const standaloneStaff = staff
  .replace('<h2>Workspace</h2>','<h2>Workspace</h2><a href="/admin/staff/team">Team messages</a>')
  .replaceAll('"/admin/requests"', '"/dashboard#dashboard-inbox"')
  .replaceAll('"/admin/directory"', '"/directory"')
  .replaceAll('"/website"', '"/u/naser#services-section"')
  .replaceAll('"/build"', '"/home#profile"')
  .replaceAll('"/announcements"', '"/home#updates"')
  .replaceAll('https://discord.gg/CYS5uqkunY', 'https://discord.gg/QGa6YaYdp')
  .replace('Manage directory', 'Open directory');
const standaloneLogin = login.replace('"/api/admin/login"', '"/admin/staff/login"');

export function staffPage(request, authorized, scoped = false) {
  const content = scoped ? (authorized ? standaloneStaff : standaloneLogin) : (authorized ? staff : login);
  const page = `<!doctype html><html lang="en"><head>
    <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${hubName} · ${authorized ? "Dashboard" : "Owner sign-in"}</title>${hubMetadata}
    ${scoped ? hubIcons : '<link rel="icon" href="/favicon.svg">'}
    <link rel="stylesheet" href="${scoped ? "/admin/staff" : ""}/staff-hub.css">
    <script defer src="${scoped ? "/admin/staff" : "/js"}/staff-hub.js"></script>
  </head><body>${symbols}${content}<noscript>Enable JavaScript to use ${hubName}.</noscript></body></html>`;
  return new Response(request.method === "HEAD" ? null : page, { headers: {
    "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow",
    "Referrer-Policy": "no-referrer", "X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY",
    "Content-Security-Policy": "default-src 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; form-action 'self'"
  } });
}

export function staffAsset(request, path) {
  const css = path.endsWith(".css");
  return new Response(request.method === "HEAD" ? null : css ? STAFF_CSS : STAFF_JS, { headers: {
    "Content-Type": (css ? "text/css" : "text/javascript") + "; charset=utf-8",
    "Cache-Control": "no-cache", "X-Content-Type-Options": "nosniff"
  } });
}
