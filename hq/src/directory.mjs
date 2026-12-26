import { squarePublicPlans } from "./square.mjs";
import { esc, clean, nowIso, newId, html, redirect, clientIp, allow, safeUrl, SQUARE_HOSTS, readForm } from "./lib.mjs";
import { OFFICIAL_ACCOUNTS, COMPANY, NOT_AFFILIATED, OWNER_BADGES, SQUARE_PLANS, QUEST_AD, ACTIVE_QUESTS } from "./data.mjs";
import { badge, layout, notice, ownerPanel, businessCard } from "./pages.mjs";

const CATEGORIES = ["Food & Drink", "Shops & Retail", "Home Services", "Health & Beauty", "Auto", "Other"];
const HOUR = 60 * 60 * 1e3;
const SCAM_NOTE = `<p class="note warn small"><strong>Stay safe:</strong> Naser LLC only takes payment through the Square checkout links on this site. We never ask for passwords, seed phrases, private keys, gift cards or crypto transfers. <a href="/verify">How to spot official links</a>.</p>`;
async function searchListings(env, q, category, city = "") {
  const where = ["status = 'approved'", "sample = 0"];
  const binds = [];
  if (city) {
    where.push("(LOWER(TRIM(city)) = ? OR LOWER(TRIM(city)) = ? OR LOWER(TRIM(city)) = ?)");
    const key = city.toLowerCase();
    binds.push(key, key + ", va", key + ", virginia");
  }
  if (category) {
    where.push("category = ?");
    binds.push(category);
  }
  if (q) {
    const like = "%" + q.replace(/[\\%_]/g, (c) => "\\" + c) + "%";
    where.push("(business_name LIKE ? ESCAPE '\\' OR description LIKE ? ESCAPE '\\' OR neighborhood LIKE ? ESCAPE '\\')");
    binds.push(like, like, like);
  }
  const sql = `SELECT id, business_name, category, neighborhood, city, description, source FROM directory_listings WHERE ${where.join(" AND ")} ORDER BY business_name LIMIT 200`;
  return (await env.DB.prepare(sql).bind(...binds).all()).results || [];
}
export async function directoryPage(request, env, member) {
  const url = new URL(request.url);
  const q = clean(url.searchParams.get("q"), 80);
  const c = CATEGORIES.includes(url.searchParams.get("c")) ? url.searchParams.get("c") : "";
  const city = clean(url.searchParams.get("city"), 60);
  const biz = await searchListings(env, q, c, city);
  const categoryOptions = ['<option value="">All categories</option>', ...CATEGORIES.map(x => `<option value="${esc(x)}"${x === c ? " selected" : ""}>${esc(x)}</option>`)].join("");
  const main = `<section class="card">
  <p>Local businesses and their websites. Tap one for its services, reviews and a way to message the owner.</p>
  <form class="row" method="get" action="/directory" role="search"><label class="grow"><span class="sr">Search businesses</span><input type="search" name="q" maxlength="80" value="${esc(q)}" placeholder="Search a shop, restaurant or neighborhood"></label><label><span class="sr">Category</span><select name="c">${categoryOptions}</select></label>${city ? `<input type="hidden" name="city" value="${esc(city)}">` : ""}<button class="btn" type="submit">Search</button></form>
  <div class="row"><a class="btn ghost" href="/directory/list">List your business free</a><a class="btn ghost" href="/directory/promote">Sponsored listings</a><a class="btn ghost" href="/hq/map">World map</a></div>
</section>
<p class="small muted" role="status">${biz.length} ${biz.length === 1 ? "business" : "businesses"}${q ? ` matching "${esc(q)}"` : ""}${c ? ` in ${esc(c)}` : ""}${city ? ` in ${esc(city)}` : ""}. ${city ? '<a href="/directory">Clear city filter</a>' : ""}</p>
<div class="grid">${biz.map((b) => businessCard(b)).join("") || `<p>No businesses match. Try another search or <a href="/directory">see them all</a>.</p>`}</div>
<p class="small muted">Listings are shown in alphabetical order. Naser LLC doesn't rank, endorse or guarantee any business. Some listings were added from public information and weren't submitted by the business; owners can claim theirs from the business page.</p>`;
  return html(layout({ title: "Local directory", active: "/directory", member, main, right: ownerPanel(), path: "/directory", description: "Find Newport News businesses and their websites, services and reviews on NASER HQ by Naser LLC." }));
}
export function listFormPage(request, env, member, values = {}) {
  const v = (k) => esc(values[k] || "");
  const options = CATEGORIES.map((x) => `<option${values.category === x ? " selected" : ""}>${esc(x)}</option>`).join("");
  const main = `<section class="card">
  <h2>List your business for free</h2>
  <p>Free listings appear after Naser LLC checks them, usually within a few days. Listing is free and doesn't change where you appear.</p>
  <form method="post" action="/directory/list" class="stack" novalidate>
    <label>Business name <input name="business_name" maxlength="80" required value="${v("business_name")}"></label>
    <label>Category <select name="category" required>${options}</select></label>
    <label>Business website <input name="website_url" type="url" maxlength="300" required placeholder="https://" value="${v("website_url")}"></label>
    <label>City <input name="city" maxlength="60" required value="${v("city") || "Newport News"}"></label>
    <label>Neighborhood (optional) <input name="neighborhood" maxlength="60" value="${v("neighborhood")}"></label>
    <label>Short description <textarea name="description" maxlength="400" rows="3">${v("description")}</textarea></label>
    <label>How Naser LLC can reach you about this listing (not shown publicly) <input name="contact" maxlength="80" required value="${v("contact")}"></label>
    <label class="sr" aria-hidden="true">Leave this empty <input name="company_fax" tabindex="-1" autocomplete="off"></label>
    <button class="btn" type="submit">Send listing for review</button>
  </form>
</section>${SCAM_NOTE}`;
  return html(layout({ title: "List your business", active: "/directory", member, main, notice: notice(new URL(request.url)), path: "/directory/list", description: "List a Newport News business for free on NASER HQ by Naser LLC." }), { status: values.__status || 200 });
}
export async function listSubmit(request, env, member) {
  const form = await readForm(request) || {};
  if (clean(form.company_fax)) return redirect("/directory/list?ok=listed");
  const values = {
    business_name: clean(form.business_name, 80),
    category: CATEGORIES.includes(form.category) ? form.category : "",
    website_url: safeUrl(form.website_url),
    city: clean(form.city, 60),
    neighborhood: clean(form.neighborhood, 60),
    description: clean(form.description, 400),
    contact: clean(form.contact, 80)
  };
  if (!values.business_name || !values.category || !values.website_url || !values.city || !values.contact) {
    return redirect("/directory/list?error=invalid");
  }
  if (!await allow(env, "list:" + clientIp(request), 5, HOUR)) return redirect("/directory/list?error=limit");
  const now = nowIso();
  await env.DB.prepare(
    "INSERT INTO directory_listings (id, business_name, category, neighborhood, website_url, description, city, featured, status, sample, contact, created_at, updated_at, source) VALUES (?, ?, ?, ?, ?, ?, ?, 0, 'pending', 0, ?, ?, ?, 'submitted')"
  ).bind(newId("lst"), values.business_name, values.category, values.neighborhood, values.website_url, values.description, values.city, values.contact, now, now).run();
  return redirect("/directory/list?ok=listed");
}
export function promotePage(request, env, member) {
  const plans = squarePublicPlans(env);
  const main = `<section class="card">
  <h2>Sponsored listings</h2>
  <p>A sponsored listing shows your business at the top of the directory with a clear <strong>Sponsored</strong> label. Naser LLC reviews every sponsored listing before it goes live.</p>
  <div class="grid">${plans.map((p) => `<div class="card plan"><strong>${esc(p.label)}</strong><span class="small">${esc(p.detail)}</span><a class="btn" href="${esc(p.url)}" rel="noopener noreferrer" target="_blank">Pay ${esc(p.label)} with Square</a></div>`).join("")}</div>
  ${plans.length ? "" : '<p class="note">Online sponsored checkout is pending Square connection verification. Contact Support for details.</p>'}
  <h3>What you get, and what you don't</h3>
  <ul>
    <li>Your listing is labeled Sponsored wherever it shows.</li>
    <li>Paying never changes reviews, ratings or the order of free listings.</li>
    <li>Naser LLC doesn't promise any number of visitors, calls or sales.</li>
    <li>You can cancel any time. See the <a href="/refunds">refund policy</a>.</li>
  </ul>
  <h3>How it works</h3>
  <ol><li>${plans.length ? "Pay with one of the Square links above. Square handles the card details." : "Online payments are paused pending verification."}</li><li>Make sure your business is in the directory (<a href="/directory/list">list it free</a>), then tell us which listing to sponsor through <a href="/report">Support</a>.</li><li>Naser LLC checks it and turns it on.</li></ol>
</section>
<section class="card"><h2>Try a sponsored quest</h2><p>A one-time ${esc(QUEST_AD.price)} ad shaped like a Discord Quest, running ${QUEST_AD.days} days. <a href="/directory/quests">See sponsored quests</a>.</p></section>
<section class="card"><h2>Own a business? Take payments with Square</h2><p>Business owners can add their own Square payment link from their <a href="/hq/dashboard">dashboard</a>, and a "Pay with Square" button shows on their business page.</p></section>${SCAM_NOTE}`;
  return html(layout({ title: "Sponsored listings", active: "/directory/promote", member, main, right: ownerPanel(), path: "/directory/promote", description: "Sponsored listings on NASER HQ: $100 a week or $200 a month through Square, clearly labeled." }));
}
function questDate(ymd) {
  const d = new Date(ymd + "T12:00:00Z");
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
}
export function liveQuests(today = (new Date()).toISOString().slice(0, 10), list = ACTIVE_QUESTS) {
  return list.filter((q) => q && q.sponsor && q.title && q.task && /^\d{4}-\d{2}-\d{2}$/.test(q.ends || "") && q.ends >= today);
}
export function questCard(q, { example = false } = {}) {
  const url = safeUrl(q.url);
  const go = url ? `<a class="btn" href="${esc(url)}" rel="sponsored noopener noreferrer" target="_blank">Start quest</a>` : `<span class="btn ghost" aria-disabled="true">Start quest</span>`;
  return `<article class="card quest"${example ? ' aria-label="Example quest"' : ""}>
  <div class="quest-banner"><span class="quest-tag">${example ? "Example \xB7 " : ""}Sponsored quest</span><span class="quest-sponsor">${esc(q.sponsor)}</span></div>
  <div class="quest-body">
    <h3>${esc(q.title)}</h3>
    <p class="quest-task"><span class="quest-step" aria-hidden="true">1</span>${esc(q.task)}</p>
    ${q.reward ? `<p class="quest-reward"><strong>Reward:</strong> ${esc(q.reward)} <span class="muted small">Offered and honored by ${esc(q.sponsor)}.</span></p>` : ""}
    <div class="row">${go}<span class="small muted">${q.ends ? `Ends ${esc(questDate(q.ends))}` : ""}</span></div>
  </div>
</article>`;
}
const EXAMPLE_QUEST = {
  sponsor: "Your business",
  title: "Find our new winter menu",
  task: "Visit our page on NASER HQ and look at the winter menu.",
  reward: "10% off your next order when you show this quest at the counter.",
  url: "",
  ends: ""
};
export function questsPage(request, env, member) {
  const live = liveQuests();
  const checkout = safeUrl(QUEST_AD.checkoutUrl, SQUARE_HOSTS);
  const buy = checkout ? `<a class="btn" href="${esc(checkout)}" rel="noopener noreferrer" target="_blank">Pay ${esc(QUEST_AD.price)} with Square</a>` : `<a class="btn" href="/report">Ask for a quest</a><span class="small muted">Online checkout is coming soon. Send your quest through Support and Naser LLC replies with the Square checkout.</span>`;
  const main = `<section class="card hero">
  <p class="kicker">Sponsored quests</p>
  <h2>Put your business in front of NASER HQ with a quest.</h2>
  <p>A quest is a short, clearly labeled ad with one simple thing to do, like visiting your page or following your account. If you want, you can add a reward that your business gives to people who do it.</p>
  <div class="row"><span class="price">${esc(QUEST_AD.price)}</span><span class="muted">${esc(QUEST_AD.billing)} Runs ${QUEST_AD.days} days.</span></div>
  <div class="row">${buy}</div>
</section>
${live.length ? `<h2 class="sec">Live quests</h2>${live.map((q) => questCard(q)).join("")}` : ""}
<h2 class="sec">What a quest looks like</h2>
${questCard(EXAMPLE_QUEST, { example: true })}
<section class="card">
  <h2>What you get for ${esc(QUEST_AD.price)}</h2>
  <ul>
    <li>A quest card at the top of the NASER HQ home feed and on this page for ${QUEST_AD.days} days.</li>
    <li>One post about your quest in the NASER HQ Discord server.</li>
    <li>Your business name, a quest title, one task and a link to your page, website or account.</li>
    <li>An optional reward that your business offers, like a discount or a free add-on.</li>
  </ul>
  <h3>Tasks you can pick from</h3>
  <ul>${QUEST_AD.tasks.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
</section>
<section class="card">
  <h2>How it works</h2>
  <ol>
    <li>Pay ${esc(QUEST_AD.price)} through the Square checkout. Square handles the card details.</li>
    <li>Send your business name, quest title, task, link and reward (if any) through <a href="/report">Support</a>.</li>
    <li>Naser LLC reviews the quest and turns it on. The ${QUEST_AD.days} days start when it goes live.</li>
  </ol>
</section>
<section class="card">
  <h2>The rules</h2>
  <ul>
    <li>Every quest is labeled Sponsored, and Naser LLC reviews it before it goes live.</li>
    <li>Rewards come from your business, not from Naser LLC. You must honor the reward you list.</li>
    <li>No cash, gift cards, crypto, prize drawings or giveaways as rewards. Nobody has to buy anything to see a quest.</li>
    <li>Naser LLC doesn't promise any number of views, clicks, visits or sales.</li>
    <li>Quests can't ask people for passwords, codes, payments or personal details.</li>
    <li>If Naser LLC doesn't approve your quest, you get your money back through Square. See the <a href="/refunds">refund policy</a>.</li>
  </ul>
</section>
<section class="card"><h2>Want a longer run?</h2><p>For a spot at the top of the directory every week or month, see <a href="/directory/promote">sponsored listings</a>.</p></section>${SCAM_NOTE}`;
  return html(layout({ title: "Sponsored quests", active: "/directory/quests", member, main, right: ownerPanel(), path: "/directory/quests", description: `Sponsored quests on NASER HQ: a ${QUEST_AD.days}-day quest ad for ${QUEST_AD.price} one time, clearly labeled and reviewed.` }));
}
export function verifyPage(request, env, member) {
  const accounts = OFFICIAL_ACCOUNTS.map((a) => `<li><strong>${esc(a.label)}:</strong> ${a.url ? `<a href="${esc(a.url)}"${a.url.startsWith("http") ? ' rel="noopener noreferrer" target="_blank"' : ""}>${esc(a.handle)}</a>` : esc(a.handle)} <span class="muted">${esc(a.note)}</span></li>`).join("");
  const main = `<section class="card hero">
  <p class="kicker">Verify</p>
  <h2>How to tell what's really from Naser LLC</h2>
  <p>Scammers copy names and logos. Use this page to check a link, an account or a payment request before you trust it.</p>
</section>
<section class="card"><h2>1. Official websites and accounts</h2>
  <p>The only official website is <strong>naser.trade</strong> (also www.naser.trade) and its pages, like hospital.naser.trade. These are the official accounts:</p>
  <ul>${accounts}</ul>
  <p class="small muted">An account or site that isn't listed here isn't run by Naser LLC, even if it uses the name or logo.</p></section>
<section class="card"><h2>2. Discord messages aren't automatically official</h2>
  <p>A Discord direct message is not proof that someone works for Naser LLC, even if their name or picture looks right. Staff announcements go in NASER HQ's public channels and on <a href="/hq/announcements">naser.trade</a>. If a DM asks you to pay, click a link or share a code, check it here first.</p></section>
<section class="card"><h2>3. Payments only through Square checkout</h2>
  <p>Naser LLC takes payments only through these Square checkout links:</p>
  <ul>${[...squarePublicPlans(env), ...QUEST_AD.checkoutUrl ? [{ label: "Sponsored quest, " + QUEST_AD.price + " one time", url: QUEST_AD.checkoutUrl }] : []].map((p) => `<li>${esc(p.label)}: <a href="${esc(p.url)}" rel="noopener noreferrer" target="_blank">${esc(p.url.replace("https://", ""))}</a></li>`).join("")}</ul>
  <p>A request to pay any other way, like a bank transfer, a payment app, a gift card or crypto, isn't from us.</p></section>
<section class="card"><h2>4. What Naser LLC will never ask for</h2>
  <ul><li>Your passwords or sign-in codes</li><li>Seed phrases or private keys</li><li>Gift cards</li><li>Crypto transfers</li></ul></section>
<section class="card"><h2>5. Report a concern</h2>
  <p>Report scams, fake accounts, false payment requests or suspicious listings through <a href="/report">Support</a>, or with the Report button on any review or message on NASER HQ. Include the link or account name and a screenshot if you have one.</p></section>
<section class="card"><h2>6. Sponsored content is labeled and reviewed</h2>
  <p>Paid placements are always labeled Sponsored, and Naser LLC reviews each one before it goes live. Payment never changes reviews or the order of free listings.</p></section>
<section class="card"><h2>About Naser LLC</h2>
  <div class="badges">${OWNER_BADGES.map((b) => badge(b.label, b.detail)).join("")}</div>
  <p>${esc(COMPANY.name)} is a limited liability company registered with the ${esc(COMPANY.registrar)}, effective ${esc(COMPANY.registeredOn)}. You can look it up in the <a href="${esc(COMPANY.registryUrl)}" rel="noopener noreferrer" target="_blank">state's public business search</a>.${COMPANY.phone ? ` Phone: <a href="${esc(COMPANY.phoneHref)}">${esc(COMPANY.phone)}</a> (${esc(COMPANY.hours)}).` : ""}</p>
  <p class="small muted">${esc(COMPANY.name)} (naser.trade) is not affiliated with similarly named companies such as ${esc(NOT_AFFILIATED.join(", "))}.</p>
  <p class="small muted">Platform checkmarks on TikTok, YouTube, Instagram, Facebook and X are given by those platforms. NASER HQ doesn't show one until the platform grants it.</p></section>`;
  return html(layout({ title: "Verify official Naser links", active: "", member, main, path: "/verify", description: "How to check official Naser LLC links, accounts and payments, and how to report scams." }));
}
export function sitemap() {
  const paths = ["/", "/directory", "/directory/list", "/directory/promote", "/directory/quests", "/verify", "/hq/map", "/hq/announcements", "/hq/verified", "/guide", "/report", "/privacy", "/terms", "/refunds", "/u/naser"];
  const body = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map((p) => `<url><loc>https://naser.trade${p}</loc></url>`).join("")}</urlset>`;
  return new Response(body, { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" } });
}

