// Footer and legal pages (/privacy, /terms, /refunds, /disclosures), built from legal.config.json by build.mjs.
// Until the LLC exists the pages name the individual owner; flip "formed" and they name the company instead.
// Legal entity name must match the Virginia SCC certificate exactly (Naser LLC). Public brand is Naser Services (NASER HQ).
// No street address is published here on purpose: a home address does not belong on a public site.

export const LEGAL_PATHS = ["/privacy", "/terms", "/refunds", "/disclosures"];
const SITE = "https://www.naser.trade"; // the one canonical host (the Worker redirects naser.trade to it)
const DISCORD = `${SITE}/u/naser`;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// "we" in the policies: the company once it exists, otherwise the project and its owner.
const jurisdiction = (c) => esc(c.jurisdiction || "Virginia");
const who = (c) => c.formed ? `${esc(c.entityName)}, a ${jurisdiction(c)} limited liability company` : `NASER (naser.trade), owned by ${esc(c.legalOwner)} and published by ${esc(c.publicName)} in Newport News, Virginia`;
const company = (c) => c.formed ? esc(c.entityName) : "NASER";
const publicBrand = (c) => esc(c.publicBrand || "Naser Services (NASER HQ)");

export function footer(c, { home = false } = {}) {
  const line = c.formed
    ? `© 2026 ${esc(c.entityName)} · Owned by ${esc(c.legalOwner)} · Curated by ${esc(c.managerName || c.publicName)}`
    : `© 2026 ${esc(c.brand)} · Owned by ${esc(c.legalOwner)} · Curated by ${esc(c.managerName || c.publicName)} · In partnership with <a href="${esc(c.partnerUrl)}" rel="noopener">${esc(c.partnerName)}</a>`;
  const brandLine = c.formed
    ? `<span>${esc(c.brand)} is a brand of ${esc(c.entityName)}</span><span>${publicBrand(c)} is a brand of ${esc(c.entityName)}</span>`
    : "";
  return `<footer class="wrap footer">
    <span>${line}</span>${brandLine}
    <span>Paid plans and market features are for people 18 or older. Not financial advice. Not affiliated with FOMO, Axiom, Discord, Stripe or any wallet.</span>
    <a href="https://www.instagram.com/757meeladfazlee">Instagram</a><a href="https://x.com/devnaserhim">X</a><a href="https://www.youtube.com/@DevNaser">YouTube</a>
    <a href="/support">Support</a>
    <a href="/privacy">Privacy Policy</a><a href="/terms">Terms of Service</a><a href="/refunds">Refunds</a><a href="/disclosures">Disclosures</a><a href="/delete-account">Delete account</a>
    <a href="${DISCORD}">NASER HQ on Discord ↗</a>
    <a href="/guide">Guide</a>${home ? `
    <button type="button" class="link-button" id="welcome-open">What is this site?</button>` : ""}
    <span>Support: ${esc(c.supportEmail)} · Legal: ${esc(c.legalEmail)}</span>
    <span>v5 · App Store week</span>
  </footer>`;
}

const SHELL = (c, title, description, body, path) => `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${esc(description)}">
  <meta name="theme-color" content="#090b0a">
  <title>${esc(title)} | NASER HQ</title>
  <link rel="canonical" href="${SITE}${path}">
  <link rel="stylesheet" href="/styles.css">
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  <header class="topbar">
    <div class="wrap header-row">
      <a class="brand" href="/"><img class="brand-mark" src="/favicon.svg" alt="" width="32" height="32"> Naser Services</a>
      <nav aria-label="Legal pages"><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/refunds">Refunds</a><a href="/disclosures">Disclosures</a><a href="/guide">Guide</a></nav>
    </div>
  </header>
  <main id="main" class="wrap guide">
    <section class="section">
      <p class="label">${esc(title)}</p>
      <h1>${esc(title)}.</h1>
      <p class="muted">Last updated ${esc(c.updated)}.</p>${c.reviewed ? `
      <p class="muted small">Reviewed by ${esc(c.reviewedBy || "the owner")}.${c.attorneyReviewed ? " This page has been reviewed by an attorney." : " This page is general information and has not been reviewed by an attorney."} Questions: ${esc(c.supportEmail)}.</p>` : `
      <p class="muted small"><strong>Under review.</strong> These pages are being finalised and may change. Questions: ${esc(c.supportEmail)}.</p>`}
${body}
    </section>
  </main>
  ${footer(c)}
</body>
</html>
`;

const privacy = (c) => `
      <p><strong>Who we are.</strong> ${who(c)} runs naser.trade and the NASER HQ Discord community ("we"). Contact: ${esc(c.supportEmail)} or a ticket in the NASER HQ Discord. Legal notices: ${esc(c.legalEmail)}.</p>
      <h2>What we collect</h2>
      <ul>
        <li>Discord sign-in data: your Discord user ID, username, avatar and server roles.</li>
        <li>Profile page content you choose to add: page name, display name, bio, links, game IDs and social handles.</li>
        <li>Payment data, handled by Stripe. We receive your name, email, billing details, plan and payment status. We never see or store your full card number.</li>
        <li>Support tickets and messages you send us.</li>
        <li>Basic usage data such as pages visited, device type and approximate location, from our hosting and analytics tools.</li>
      </ul>
      <p><strong>Cookies and analytics.</strong> Browsing the site sets no cookies and shows no ads. If you sign in with Discord, the site sets one strictly necessary, HttpOnly cookie to keep you signed in for up to 7 days. naser.trade uses Metricool's Website Tracker to measure visits, page views and approximate geographic location. Metricool states that the tracker processes IP addresses, page URLs, referrer information when available, and browser window dimensions. Identifiable IP addresses are retained for no more than 36 hours before deletion or irreversible anonymization. Metricool states that its Website Tracker does not use cookies, localStorage, sessionStorage or persistent visitor identifiers. See <a href="https://metricool.com/privacy-policy/" rel="noopener noreferrer">Metricool's privacy policy</a> for further details.</p>
      <p><strong>How we use it.</strong> To give you a membership and a profile page, assign Discord roles, process payments, answer support requests, prevent abuse, and understand how the site is used.</p>
      <p><strong>Who we share it with.</strong> Service providers that run the site: Stripe (payments), Discord (sign-in and roles), Cloudflare (hosting and security) and analytics tools. We do not sell your personal information.</p>
      <p><strong>Public information.</strong> Anything you put on your public profile page is visible to anyone at naser.trade/u/your-page-name. Each page gets a public UID number. Your Discord ID is not shown.</p>
      <p><strong>How long we keep it.</strong> Your page, links, game IDs, avatar, page stats and linked wallet stay until you delete them or delete your account. Visit counters that stop repeat counting are cleared after about 2 days. Payment and subscription records (plan, amounts, dates and Stripe IDs) are kept for up to 7 years for tax, accounting and fraud rules. Support requests are kept only as long as needed to help you and to prevent abuse. Database backups roll off within 30 days.</p>
      <p><strong>Delete your account.</strong> Sign in and use <a class="text-link" href="/delete-account">naser.trade/delete-account</a> (also linked at the bottom of every page). It removes your page, stats, linked wallet, staff application and plan roles, and cancels any paid subscription right away. It keeps only the payment records described above. It does not delete your Discord account. You can also email ${esc(c.supportEmail)} and we will delete your account within ${esc(c.responseDays)} days.</p>
      <p><strong>The NASER app.</strong> The app is naser.trade installed on your phone. It collects nothing beyond what this page lists and uses the same sign-in and the same account deletion.</p>
      <p><strong>Your choices.</strong> You can ask us to see, correct or delete your information, or cancel your subscription, by opening a Discord ticket or emailing ${esc(c.supportEmail)}. We will answer within ${esc(c.responseDays)} days. You can also cancel with the Manage subscription link in Stripe.</p>
      <p><strong>Where we operate.</strong> naser.trade is available worldwide where the law allows it. People in the EU, EEA and UK have GDPR rights to access, delete and take a copy of their information. People in Canada are covered by PIPEDA. Email ${esc(c.supportEmail)} to use those rights.</p>
      <p><strong>Age.</strong> Profile pages are for ages 13 and up. Paid plans and market features are for people 18 or older. We do not knowingly collect data from children under 13. If you think we have, tell us and we will delete it.</p>
      <p><strong>Security.</strong> We use reputable providers and limit access, but no system is perfectly secure.</p>
      <p><strong>Third-party sites.</strong> Links to Discord, Root, Telegram, Stripe, Solscan, Jupiter and other sites follow those sites' own policies.</p>
      <p><strong>Changes.</strong> We will post updates on this page with a new date.</p>`;

const terms = (c) => `
      <p><strong>1. Who we are.</strong> These terms are between you and ${who(c)} ("${company(c)}", "we"). By signing in with Discord or buying a plan you agree to them.</p>
      <p><strong>2. Who can use paid plans.</strong> You must be 18 or older to buy a plan or use market features. We may end access if we learn you are under 18.</p>
      <p><strong>3. Memberships.</strong> NASER Membership is one plan, billed monthly in USD through Stripe, plus any tax shown at checkout. The first month is $10 and each month after that is $100, until you cancel. The free 30-day Discord role trial is separate, needs no card, and is limited to one per person. Payout and withdrawal features are only available in countries supported by our payment partner, Stripe. The site is available worldwide where the law allows it.</p>
      <p><strong>4. Cancelling.</strong> You can cancel any time through Manage or cancel subscription, or by asking in a Discord ticket. Access continues to the end of the paid period. See the <a class="text-link" href="/refunds">Refund and Cancellation Policy</a>.</p>
      <p><strong>5. Your page and content.</strong> You own what you post. You give us permission to display it on naser.trade. You may not post illegal, hateful, deceptive or infringing content, or content about minors that is sexual or unsafe. We may remove content or accounts that break these rules.</p>
      <p><strong>6. Community rules.</strong> Follow the NASER HQ Discord rules. Staff decisions about roles and bans are final.</p>
      <p><strong>7. Sponsored content and ads.</strong> Paid placements and shoutouts are labelled as sponsored. A sponsor does not mean we endorse the product.</p>
      <p><strong>8. Not financial advice.</strong> Content about markets, tokens, charts or coins is for information and entertainment only. It is not investment, legal or tax advice, and ${company(c)} is not a licensed advisor or broker. Past results do not predict future results. You can lose all the money you put into digital assets. Do your own research.</p>
      <p><strong>9. Our interests in coins and projects.</strong> Where the owner, staff or partners hold, promote or are paid for a token, wallet or project, the related post says so. See also <a class="text-link" href="/disclosures">Disclosures</a>.</p>
      <p><strong>10. No affiliation.</strong> ${company(c)} is independent and not affiliated with FOMO, Axiom, Discord, Stripe, Telegram or any wallet or exchange.</p>
      <p><strong>11. Service changes.</strong> We may change or stop features. We do not promise uninterrupted access.</p>
      <p><strong>12. Limits of liability.</strong> The service is provided as is. To the extent ${jurisdiction(c)} law allows, we are not liable for indirect losses, and our total liability is limited to what you paid us in the last 3 months.</p>
      <p><strong>13. Trademarks.</strong> ${esc(c.brand)} and ${publicBrand(c)} are brands of ${company(c)}. Do not use them in a way that suggests you are us.</p>
      <p><strong>14. Disputes and law.</strong> ${jurisdiction(c)} law applies.</p>
      <p><strong>15. Contact.</strong> ${esc(c.supportEmail)} or a Discord ticket in the NASER HQ server. For legal notices, write to ${esc(c.legalEmail)}.</p>`;

const refunds = (c) => `
      <ul>
        <li><strong>Cancel any time.</strong> Use Manage or cancel subscription, or open a Discord ticket. Cancelling stops the next charge. Access continues to the end of the period you paid for.</li>
        <li><strong>Free trials.</strong> The free 30-day Discord role trial needs no card and has no charge. NASER Membership has no free Stripe trial. The first paid month is $10, then $100 each month.</li>
        <li><strong>Refunds.</strong> ${c.refundOption === "B"
          ? "If you ask within 7 days of a charge and have not used the paid features, we refund it."
          : "Because digital access starts immediately, charges are non-refundable, except where required by law or where we charged you in error."} Duplicate or mistaken charges are always refunded.</li>
        <li><strong>How to ask.</strong> Open a Discord ticket or email ${esc(c.supportEmail)} with your Discord name and the charge date. We reply within 3 business days.</li>
        <li><strong>Failed payments.</strong> If a card is declined, we may pause your role until payment succeeds.</li>
        <li><strong>Chargebacks.</strong> Please contact us before disputing a charge. We can often fix it faster.</li>
      </ul>`;

const disclosures = (c) => `
      <h2>Who owns and runs naser.trade</h2>
      <dl class="metrics">
        <div><dt>Website</dt><dd>https://www.naser.trade</dd></div>
        <div><dt>${c.formed ? "Legal name" : "Owner"}</dt><dd>${c.formed ? `${esc(c.entityName)}, a ${jurisdiction(c)} limited liability company` : `${esc(c.legalOwner)} (age 18 or older)`}</dd></div>${c.formed ? `
        <div><dt>Public brand</dt><dd>${publicBrand(c)}</dd></div>
        <div><dt>Formation date</dt><dd>${esc(c.formationDate || "See Virginia SCC certificate of organization")}</dd></div>
        <div><dt>Jurisdiction</dt><dd>${jurisdiction(c)}</dd></div>
        <div><dt>Business structure</dt><dd>Limited liability company (LLC)</dd></div>
        <div><dt>Owned by</dt><dd>${esc(c.legalOwner)}</dd></div>` : ""}
        <div><dt>Managed and published by</dt><dd>${esc(c.managerName || c.publicName)}</dd></div>
        <div><dt>Partner</dt><dd><a class="text-link" href="${esc(c.partnerUrl)}" rel="noopener">${esc(c.partnerName)}</a></dd></div>
        <div><dt>Business type</dt><dd>${c.formed ? "Independent digital development, operated by the company above" : "Independent digital development (sole-owner project; not yet a registered company)"}</dd></div>
        <div><dt>Employees</dt><dd>0. Volunteer staff roles exist in the NASER HQ Discord; no one other than the owner and manager listed here is authorised to act or sign for NASER.</dd></div>
        <div><dt>Location</dt><dd>Newport News, VA, USA</dd></div>
      </dl>
      <p>Business and government inquiries: open a ticket in the NASER HQ Discord (<a class="text-link" href="${DISCORD}">${DISCORD.replace("https://www.", "")}</a>) or email ${esc(c.supportEmail)}. Legal or official requests should state the agency or company name and a callback method.</p>
      <h2>Important notices</h2>
      <p><strong>Not financial advice.</strong> Nothing here is investment, legal or tax advice, or an offer or solicitation to buy or sell any asset. ${company(c)} is not a licensed financial advisor, broker or investment firm. Market content is information and opinion only.</p>
      <p><strong>Risk.</strong> Crypto assets, including newly launched tokens, can lose all of their value quickly. Any profit-and-loss figure shown is a snapshot at one moment and is not a promise or prediction. It may not include fees or slippage.</p>
      <p><strong>Positions.</strong> The owner, staff or partners may hold, buy or sell assets that are written about, and may change their minds without notice. Where one is promoted or paid for, the post says so.</p>
      <p><strong>Referral and affiliate links.</strong> Some links, including FOMO, include a referral code. A reward may be paid if you sign up or trade through them. They are marked "sponsored" in the page code.</p>
      <p><strong>Sponsored content.</strong> Placements in "Community shoutouts" and Premium Ad spots are paid or arranged and are labelled Sponsored. A sponsor's claims are its own and are not endorsed.</p>
      <p><strong>Availability.</strong> naser.trade is available worldwide where the law allows it, including Canada and Europe. It is not offered where publishing or using it would be unlawful. Local laws on crypto promotion differ by country. Payout and withdrawal features are only available in countries supported by our payment partner, Stripe. Prices are billed in USD. Stripe may convert the charge for the card you use.</p>
      <p><strong>Market data and custody.</strong> Quotes are supplied by third parties and may be delayed or incorrect. The site is read-only software: it does not process crypto payments, hold wallets, execute swaps or guarantee availability. Voluntary donations go directly from your own wallet to the address in the giving section; they are not processed by this site, are not a purchase or investment, and are generally non-refundable. Never share a seed phrase or private key.</p>
      <p><strong>Metrics.</strong> Visit and follower figures are owner estimates or dated snapshots and are not audited.</p>
      <p><strong>Official channels (only these are us).</strong> Website, <a class="text-link" href="${DISCORD}">naser.trade/u/naser</a>, and the accounts listed there. Beware of impersonators: any other account, server or website claiming to be NASER HQ is not affiliated with us. Staff will never DM you first for money, wallet keys or passwords.</p>`;

export const LEGAL_PAGES = {
  "/privacy": { title: "Privacy", description: "How naser.trade collects, uses and protects your information.", body: privacy },
  "/terms": { title: "Terms", description: "Terms of service for naser.trade and NASER HQ memberships.", body: terms },
  "/refunds": { title: "Refunds", description: "Refund and cancellation policy for NASER HQ memberships.", body: refunds },
  "/disclosures": { title: "Disclosures", description: "Who owns and runs naser.trade, plus financial and sponsorship disclosures.", body: disclosures }
};

export const renderLegalPage = (path, config) => {
  const p = LEGAL_PAGES[path];
  return SHELL(config, p.title, p.description, p.body(config), path);
};
