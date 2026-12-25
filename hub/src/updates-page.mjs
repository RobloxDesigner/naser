import { ANN_CSS, escapeHtml } from "./announce.mjs";
var UPDATES = [
  {
    date: "2026-12-25",
    label: "Dec 25, 2026",
    items: [
      ["Cookie choice", "Visitor statistics on the home page now load only if you choose Allow. You can change your choice at the bottom of the home page or on the Privacy page."],
      ["Delete your account", "Businesses that sign in can delete their account and everything linked to it. The Delete your data page explains how."],
      ["Security", "Signing out now ends that sign-in everywhere it was copied, business sign-ins last 12 hours, and repeated sign-in attempts are limited more strictly."]
    ]
  },
  {
    date: "2026-12-24",
    label: "Dec 24, 2026",
    items: [
      ["Site stats", "A new Site stats page and a traffic card on the home page show visits, page views, requests and data served over the last 24 hours, with a 7-day view. The numbers come from Cloudflare and refresh every 30 minutes."],
      ["Hospital Siege", "The home page now says the private beta opened on December 23."]
    ]
  },
  {
    date: "2026-12-23",
    label: "Dec 23, 2026",
    items: [
      ["Update log", "This page is new. It lists the changes made to naser.trade, newest first."],
      ["Policies", "Terms, Privacy, Refunds and Support are rewritten, and there is a new Disclaimer page. Payments to Naser LLC now go only through Square checkout."],
      ["Official accounts", "The home page lists Naser LLC's official accounts. Nextdoor, Facebook, Instagram and Discord are the face of Naser LLC, and X, Nextdoor, Facebook and Discord are the main hubs."],
      ["Hospital Siege", "The private beta (v0.35) opened for approved playtesters, the teaser trailer is on the home page, and the public release date is on hold."],
      ["Announcements", "A Latest announcements section is on the home page, with every post on the Announcements page. The site is also set up to take announcements straight from Naser Bot on Discord, which turns on soon."],
      ["Q1 2027 plan", "The home page shows what is planned for January to March 2027."],
      ["NASER HQ app", "The Privacy and Support pages now cover the NASER HQ app, with a new Support page for help."],
      ["Security", "Sign-in attempts and quote requests are now limited, and pages have extra browser protections."],
      ["Visitor stats", "The home page counts visits with Metricool, as the Privacy page explains."]
    ]
  },
  {
    date: "",
    label: "Before Dec 23",
    items: [
      ["Already on the site", "The 757 business directory for Newport News and Hampton Roads, website quote requests, business sign-in with Google or Apple, and personal pages."]
    ]
  }
];
var UPD_CSS = `<style>.upd-day{margin:0 0 34px}.upd-day h2{font-size:1.25rem;margin:0 0 14px}.upd-list{list-style:none;margin:0;padding:0;display:grid;gap:10px}.upd-list li{padding:16px 20px;border:1px solid var(--line,#263036);background:rgba(17,21,24,.8);color:var(--muted,#9aa8a5);line-height:1.6}.upd-list strong{color:var(--text,#eef3f1)}.upd-intro{color:var(--muted,#9aa8a5);margin:0 0 28px}</style>`;
function updatesPage(updates = UPDATES) {
  const days = updates.map((d) => `<section class="upd-day">${d.date ? `<h2><time datetime="${escapeHtml(d.date)}">${escapeHtml(d.label)}</time></h2>` : `<h2>${escapeHtml(d.label)}</h2>`}<ul class="upd-list">${d.items.map(([name, text]) => `<li><strong>${escapeHtml(name)}:</strong> ${escapeHtml(text)}</li>`).join("")}</ul></section>`).join("");
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="Every change to naser.trade, newest first.">
  <title>Update log | Naser</title>
  <link rel="stylesheet" href="/styles.css">
  ${ANN_CSS}${UPD_CSS}
</head>
<body>
  <div class="grain" aria-hidden="true"></div>
  <header class="shell site-header">
    <a class="brand" href="/" aria-label="Naser home"><span class="brand-mark">N</span><span>Naser</span></a>
    <nav aria-label="Primary navigation"><a href="/#projects">Projects</a><a href="/announcements">Announcements</a><a href="/directory">Directory</a><a href="/#legal">Legal</a></nav>
  </header>
  <main class="shell legal">
    <p class="eyebrow">NASER.TRADE</p>
    <h1>Update log</h1>
    <p class="upd-intro">Changes to naser.trade, newest first. News from the Discord is on the <a href="/announcements">Announcements</a> page.</p>
    ${days}
  </main>
  ${FOOTER_WITH_LOG}
</body>
</html>
`;
}
var FOOTER_PLAIN = '<footer class="shell site-footer"><span>&copy; 2026 NASER LLC</span><span>BUILT IN PUBLIC</span></footer>';
var FOOTER_WITH_LOG = '<footer class="shell site-footer"><span>&copy; 2026 NASER LLC</span><span><a href="/updates">UPDATE LOG</a> &middot; BUILT IN PUBLIC</span></footer>';
function addLogLink(html) {
  return html.split(FOOTER_PLAIN).length === 2 ? html.replace(FOOTER_PLAIN, FOOTER_WITH_LOG) : html;
}
export { addLogLink, updatesPage };
