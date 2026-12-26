import { esc, html, json } from "./lib.mjs";

// Every entry is an existing repository route, not a fabricated external invitation.
export const HUBS = [
  { id:"directory", number:"01", name:"Business directory", summary:"Find local businesses and services.", icon:"business", links:[["Browse businesses","/directory"],["List a business","/directory/list"],["World business map","/#network"]] },
  { id:"creators", number:"02", name:"Creator hub", summary:"Build your page and share your work.", icon:"person", links:[["Build your page","/home#profile"],["Welcome guide","/guide"],["Official profile","/u/naser"]] },
  { id:"studio", number:"03", name:"Web studio", summary:"Websites and promotional graphics.", icon:"screen", links:[["Request a website","/website"],["Promo card studio","/home"]] },
  { id:"projects", number:"04", name:"Projects", summary:"Explore Hospital Siege and NASER updates.", icon:"cube", links:[["Hospital Siege","https://hospital.naser.trade/"],["Project updates","/hq/announcements"]] },
  { id:"community", number:"05", name:"Community", summary:"Announcements, members and messages.", icon:"network", links:[["Announcements","/hq/announcements"],["Verified members","/hq/verified"],["Messages","/hq/messages"],["Sign in","/hq/signin"],["Your dashboard","/hq/dashboard"],["Home feed","/hq/feed"]] },
  { id:"company", number:"06", name:"Naser LLC", summary:"Services, sponsored listings and support.", icon:"shield", links:[["Sponsored listings","/directory/promote"],["Official accounts","/verify"],["Support","/report"],["Privacy","/privacy"],["Terms","/terms"],["Refunds","/refunds"]] }
];
const ICONS = {
  business:'<path d="M4 21V7l8-4 8 4v14M9 21v-5h6v5M8 10h2m4 0h2M8 13h2m4 0h2"/>',
  person:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
  screen:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/>',
  cube:'<path d="M12 2 3 7v10l9 5 9-5V7l-9-5Zm0 10 9-5m-9 5L3 7m9 5v10"/>',
  network:'<circle cx="12" cy="6" r="3"/><circle cx="5" cy="18" r="3"/><circle cx="19" cy="18" r="3"/><path d="m10 9-4 6m8-6 4 6M8 18h8"/>',
  shield:'<path d="M12 2 3 6v6c0 5 4 8 9 10 5-2 9-5 9-10V6l-9-4Z"/><path d="m8 12 3 3 5-6"/>'
};
const icon = id => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[id] || ICONS.network}</svg>`;
const CITY_COORDS = {
 "newport news":[37.0871,-76.4730,"Newport News"], "hampton":[37.0299,-76.3452,"Hampton"], "norfolk":[36.8508,-76.2859,"Norfolk"],
 "virginia beach":[36.8529,-75.978,"Virginia Beach"], "chesapeake":[36.7682,-76.2875,"Chesapeake"], "suffolk":[36.7282,-76.5836,"Suffolk"],
 "portsmouth":[36.8354,-76.2983,"Portsmouth"], "richmond":[37.5407,-77.436,"Richmond"], "williamsburg":[37.2707,-76.7075,"Williamsburg"],
 "yorktown":[37.2388,-76.5097,"Yorktown"], "poquoson":[37.1224,-76.3458,"Poquoson"]
};
// Publish only approved business city totals. No member IDs, addresses, contacts, IPs, or coordinates from devices.
export async function networkData(env) {
  if (!env.DB) return {status:"unavailable", cities:[], businessCount:null, verifiedMembers:null, unmapped:null};
  try {
    const [cityRows, verified] = await Promise.all([
      env.DB.prepare("SELECT LOWER(TRIM(city)) AS city, COUNT(*) AS count FROM directory_listings WHERE status = 'approved' AND sample = 0 GROUP BY LOWER(TRIM(city))").all(),
      env.DB.prepare("SELECT COUNT(DISTINCT v.member_id) AS count FROM hq_verifications v JOIN hq_members m ON m.id = v.member_id WHERE v.status = 'approved' AND NOT EXISTS (SELECT 1 FROM hq_suspensions s WHERE s.member_id = v.member_id)").first()
    ]);
    const grouped = new Map(), cities=[];
    let businessCount=0, unmapped=0;
    for (const row of cityRows.results || []) {
      const count=Number(row.count); if (!Number.isSafeInteger(count) || count<0) continue;
      businessCount+=count;
      const key=String(row.city||"").replace(/,\s*(virginia|va)$/i,"").trim().toLowerCase();
      if (CITY_COORDS[key]) grouped.set(key,(grouped.get(key)||0)+count);
      else unmapped+=count;
    }
    if (!grouped.has("newport news")) grouped.set("newport news",0);
    for (const [key, count] of grouped) {
      const [lat,lng,name]=CITY_COORDS[key]; cities.push({id:key,name,lat,lng,count,home:key==="newport news"});
    }
    cities.sort((a,b)=>Number(b.home)-Number(a.home)||b.count-a.count||a.name.localeCompare(b.name));
    return {status:"ready",cities,businessCount,verifiedMembers:Number(verified?.count||0),unmapped};
  } catch { return {status:"unavailable",cities:[],businessCount:null,verifiedMembers:null,unmapped:null}; }
}
export async function networkApi(env) {
  return json(await networkData(env));
}
function shell(title, body, path, scripts = [], status=200) {
  return html(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#071016"><title>${esc(title)} · NASER HQ</title><meta name="description" content="The NASER LLC network: businesses, members and projects in one place."><link rel="canonical" href="https://naser.trade${esc(path)}"><link rel="icon" href="/hq/static/icon.svg"><link rel="stylesheet" href="/hq/static/network.css"></head><body class="network-page">${body}<footer class="network-footer">Naser LLC <span>·</span> Built by Meelad Naser Fazlee</footer>${scripts.map(s=>`<script defer src="${esc(s)}"></script>`).join("")}</body></html>`, {status});
}
export function networkPage() {
  const cards=HUBS.map(h=>`<a class="hub-tile" href="/hq/invite/${h.id}"><span class="tile-icon">${icon(h.icon)}</span><span class="tile-text"><strong>${esc(h.name)}</strong><span>${esc(h.summary)}</span></span><span class="tile-arrow" aria-hidden="true">↗</span></a>`).join("");
  return shell("Network",`<div class="network-wrap">
    <header class="network-head"><div class="brandline"><span class="naser-mark">N</span><div><strong>NASER HQ</strong><small>Naser LLC</small></div></div><span class="head-caption">Business &amp; creator network</span></header>
    <main id="main">
      <section class="network-hero" id="network">
        <div class="network-copy"><div class="eyebrow"><span></span> Network overview</div><h1>One network.<br><em>Every connection.</em></h1><p>Explore the NASER network, find businesses, and reach every hub from one place.</p>
          <div class="network-stats" aria-live="polite"><div><small>Cities mapped</small><strong id="city-count">—</strong></div><div><small>Approved businesses</small><strong id="business-count">—</strong></div><div><small>Verified members</small><strong id="member-count">—</strong></div></div>
          <div class="city-picker"><label for="network-city">Explore a city</label><select id="network-city" disabled><option>Loading network…</option></select><p id="network-status" role="status">Connecting to the public directory.</p></div>
        </div>
        <div class="globe-stage"><div class="globe-frame"><img class="globe-poster" src="/hq/static/network-globe.webp" alt="Blender-rendered glossy Earth with geographic points and Newport News highlighted"><canvas id="network-globe" width="640" height="640" tabindex="0" aria-label="Interactive globe. Drag or use arrow keys to rotate. Press Enter to explore the selected city."></canvas></div><div class="globe-caption"><span><i></i> Public city-level locations</span><span>Drag to rotate · Enter to explore</span></div></div>
      </section>
      <section class="hub-section"><div class="section-title"><h2>Explore the hubs</h2><p>Six entry points. Each has a shareable invite.</p></div><div class="hub-grid">${cards}</div></section>
    </main></div>`,"/",["/hq/static/land.js?v=3","/hq/static/network.js"]);
}
export function invitePage(id) {
  const hub=HUBS.find(h=>h.id===id);
  if (!hub) return shell("Invite not found",'<main class="invite"><h1>Invite not found</h1><a class="invite-back" href="/">Return to NASER HQ</a></main>',"/hq/invite",[],404);
  const links=hub.links.map(([label,url])=>`<a class="hub-tile" href="${esc(url)}"><span class="tile-text"><strong>${esc(label)}</strong></span><span class="tile-arrow" aria-hidden="true">↗</span></a>`).join("");
  return shell(hub.name,`<main class="invite"><a class="invite-back" href="/">‹ NASER HQ</a><div class="invite-panel"><span class="tile-icon">${icon(hub.icon)}</span><h1>${esc(hub.name)}</h1><p>${esc(hub.summary)}</p><label for="invite-url">Share this invite</label><input id="invite-url" readonly value="https://naser.trade/hq/invite/${hub.id}"><p class="share-hint">Select and copy this link. It opens the public hub, not a private account or role.</p><div class="invite-links">${links}</div></div></main>`,"/hq/invite/"+hub.id);
}
