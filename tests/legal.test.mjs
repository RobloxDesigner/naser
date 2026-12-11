import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { renderLegalPage, footer } from '../legal-content.mjs';
const root = fileURLToPath(new URL('..', import.meta.url));
const src = readFileSync(root + '/dist/server/index.js', 'utf8');
const worker = (await import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'))).default;
const config = JSON.parse(readFileSync(root + '/legal.config.json', 'utf8'));
let failed = 0;
const ok = (cond, name) => { console.log(`${cond ? 'ok' : 'FAIL'} ${name}`); if (!cond) failed++; };
const env = { SITE_ORIGIN: 'https://www.naser.trade' };
const call = (path, host = 'www.naser.trade') => worker.fetch(new Request(`https://${host}${path}`), env, { waitUntil() {} });

for (const [path, word] of [['/privacy', 'What we collect'], ['/terms', 'Memberships'], ['/refunds', 'Cancel any time'], ['/disclosures', 'Who owns and runs']]) {
  const res = await call(path); const html = await res.text();
  ok(res.status === 200 && html.includes(word), `${path} is a real page`);
  ok(html.includes(config.supportEmail) && html.includes(config.legalEmail) && !/rosexdev1@gmail\.com|devnaser61@gmail\.com/.test(html), `${path} footer shows support and legal contacts and no personal Gmail`);
  ok(!/\[[A-Za-z][^\]]{12,}\]/.test(html) && !/Ashridge/i.test(html), `${path} has no draft notes and no street address`);
  ok(res.headers.get('Content-Security-Policy')?.includes("default-src 'self'"), `${path} keeps the security headers`);
}
const refunds = await (await call('/refunds')).text();
ok(!/Champion 1 day/i.test(refunds) && /Paid checkout is closed/.test(refunds) && !/Stripe/i.test(refunds) && !/rosexdev1@gmail\.com|devnaser61@gmail\.com/.test(refunds), 'refund page says checkout is closed and names no personal Gmail');
for (const path of ['/home', '/guide', '/verify', '/u/naser']) {
  const html = await (await call(path)).text();
  ok(html.includes('href="/privacy"') && html.includes('href="/terms"') && html.includes('href="/refunds"') && html.includes('href="/disclosures"'), `${path} footer links to the four legal pages`);
  ok(config.formed || !/\bNaser LLC\b/.test(html), `${path} does not claim an LLC that is not formed yet`);
}
const disc = await (await call('/disclosures')).text();
ok(config.formed ? disc.includes(config.entityName) : (disc.includes(config.legalOwner) && /not yet a registered company/.test(disc)), 'disclosures name the owner until the LLC is formed');
ok(config.formed ? (disc.includes('Legal name') && disc.includes(config.publicBrand || 'Naser Services (NASER HQ)') && /Formation date/.test(disc)) : true, 'formed disclosures list legal name, public brand and formation date');
const sec = await (await call('/.well-known/security.txt')).text();
ok(/^Contact: mailto:/m.test(sec) && /^Expires: /m.test(sec), 'security.txt has a contact and an expiry');
// the LLC switch: once formed is true the same templates name the exact registered entity
const formed = { ...config, formed: true, reviewed: true, entityName: 'Naser LLC', publicBrand: 'Naser Services (NASER HQ)', formationDate: 'December 2, 2026', jurisdiction: 'Virginia' };
const d2 = renderLegalPage('/disclosures', formed), t2 = renderLegalPage('/terms', formed);
ok(d2.includes('Naser LLC') && /Virginia limited liability company/.test(d2) && !/not yet a registered company/.test(d2) && !/Under review/.test(d2), 'formed=true names the company and drops the draft notice');
ok(t2.includes('Naser LLC') && footer(formed).includes('Naser LLC') && footer(formed).includes('Naser Services (NASER HQ) is a brand of Naser LLC'), 'formed=true puts the company in the terms and footer');
ok(!/Naser Legal/.test(d2 + t2 + footer(formed)) && !/Naser Services LLC/.test(d2 + t2 + footer(formed)), 'legal pages never use Naser Legal or Naser Services LLC');
ok(config.reviewed ? (/Reviewed by Gulwais Fazlee/.test(disc) && !/Under review/.test(disc) && (config.attorneyReviewed ? /has been reviewed by an attorney/.test(disc) && !/not been reviewed by an attorney/.test(disc) : /not been reviewed by an attorney/.test(disc))) : /Under review/.test(disc), 'review notice matches the config (reviewer named; attorney claim follows attorneyReviewed)');
ok(config.attorneyReviewed ? /has been reviewed by an attorney/.test(renderLegalPage('/disclosures', { ...config, attorneyReviewed: true })) : true, 'attorneyReviewed=true states attorney review');
ok(!/has been reviewed by an attorney/.test(renderLegalPage('/disclosures', { ...config, reviewed: true, attorneyReviewed: false })) && /not been reviewed by an attorney/.test(renderLegalPage('/disclosures', { ...config, reviewed: true, attorneyReviewed: false })), 'attorneyReviewed=false keeps the no-attorney notice');
const sitemap = await (await call('/sitemap.xml')).text().catch(() => '');
if (failed) process.exit(1);
