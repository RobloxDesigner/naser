// Legal pages, footer, rerouted links, security.txt, UID 1 and the member/profit views. Run after `node build.mjs`.
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
const store = new Map();
let cachePuts = 0;
globalThis.caches = { default: {
  match: async (req) => { const hit = store.get(req.url); return hit ? new Response(hit) : undefined; },
  put: async (req, res) => { cachePuts++; store.set(req.url, await res.text()); }
} };
const worker = (await import('data:text/javascript;base64,' + Buffer.from(readFileSync(root + '/dist/server/index.js', 'utf8')).toString('base64'))).default;
const sqlite = new DatabaseSync(':memory:');
for (const f of readdirSync(root + '/migrations').filter((n) => n.endsWith('.sql')).sort()) sqlite.exec(readFileSync(root + '/migrations/' + f, 'utf8'));
let queries = 0;
const mk = (sql, args = []) => ({
  bind: (...a) => mk(sql, a),
  first: async () => { queries++; return sqlite.prepare(sql).get(...args) ?? null; },
  run: async () => ({ meta: { changes: sqlite.prepare(sql).run(...args).changes } }),
  all: async () => ({ results: sqlite.prepare(sql).all(...args) })
});
const env = { ASSETS: { fetch: async () => new Response('Not found', { status: 404 }) }, DB: { prepare: (s) => mk(s) }, SITE_ORIGIN: 'https://www.naser.trade', SESSION_SECRET: 's' };

const ok = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok  ', m); };
const call = (path, host = 'www.naser.trade') => worker.fetch(new Request(`https://${host}${path}`), env, { waitUntil: () => {} });
const config = JSON.parse(readFileSync(root + '/legal.config.json', 'utf8'));

const homeSrc = readFileSync(root + '/index.html', 'utf8') + readFileSync(root + '/site.js', 'utf8');
ok(homeSrc.includes('No theses have been published here yet.') && !homeSrc.includes('No these have been published'), 'coin theses empty state spelling is "theses"');

// Legal pages exist, carry the footer, and name the owner until the LLC is formed.
for (const [path, word] of [['/privacy', 'What we collect'], ['/terms', 'Memberships'], ['/refunds', 'Cancel any time'], ['/disclosures', 'Who owns and runs']]) {
  const res = await call(path);
  const html = await res.text();
  ok(res.status === 200 && html.includes(word), `${path} is a real page`);
  ok(html.includes('class="wrap footer"') && html.includes(config.supportEmail) && html.includes(config.legalEmail), `${path} footer shows support and legal contacts`);
  ok(!/\[[A-Za-z][^\]]{12,}\]/.test(html), `${path} has no leftover [bracketed] draft notes`);
  ok(!/Ashridge/i.test(html), `${path} publishes no street address`);
  ok(res.headers.get('Content-Security-Policy')?.includes("default-src 'self'"), `${path} keeps the security headers`);
}
const disclosures = await (await call('/disclosures')).text();
if (config.formed) {
  ok(
    disclosures.includes(config.entityName)
      && /limited liability company/.test(disclosures)
      && disclosures.includes(config.publicBrand || 'Naser Services (NASER HQ)')
      && disclosures.includes(config.legalOwner)
      && disclosures.includes(config.managerName || config.publicName)
      && !/not yet a registered company/.test(disclosures),
    'formed LLC disclosures name the company, public brand, owner and manager'
  );
  ok((await (await call('/home')).text()).includes(config.entityName), 'the home page names the formed LLC');
} else {
  ok(disclosures.includes(config.legalOwner) && /not yet a registered company/.test(disclosures), 'before the LLC exists the owner is named, not a company');
  ok(!/\bNaser LLC\b/.test(await (await call('/home')).text()), 'the home page does not claim an LLC that is not formed yet');
}
for (const path of ['/home', '/guide', '/u/naser']) {
  const html = await (await call(path)).text();
  ok(html.includes('href="/privacy"') && html.includes('href="/terms"') && html.includes('href="/refunds"') && html.includes('href="/disclosures"'), `${path} footer links to the four legal pages`);
}

// Links on the main pages go through the profile page.
const home = await (await call('/home')).text();
const guide = await (await call('/guide')).text();

// Homepage deep links into the guide must land on real section ids (and trial/wallet tips).
const guideIds = new Set([...guide.matchAll(/\bid="([^"]+)"/g)].map(([, id]) => id));
const homeGuideLinks = [...home.matchAll(/\bhref="\/guide#([^"]+)"/g)].map(([, fragment]) => fragment);
ok(homeGuideLinks.length > 0, 'home links to guide sections');
for (const fragment of new Set([...homeGuideLinks, 'connect', 'page', 'trial'])) {
  ok(guideIds.has(fragment), `guide deep link #${fragment} resolves`);
}
for (const fragment of ['build', 'trial']) {
  ok(guide.includes(`href="/home#${fragment}"`) && home.includes(`id="${fragment}"`), `guide link to /home#${fragment} resolves`);
}

const officialFallbacks = new Set(["https://discord.gg/6q2w4ks72c","https://t.me/naserhim","https://x.com/devnaserhim","https://www.tiktok.com/@naser.him","https://www.instagram.com/757meeladfazlee","https://www.facebook.com/profile.php?id=61584451554254","https://fomo.family/profile/devnaserhim","https://www.twitch.tv/naserhim","https://www.youtube.com/@DevNaser"]);
const safetyLinks = new Set(["https://www.facebook.com/ReportingFraud","https://safety.google/safety/"]);
const socialFallbacks = [...(home + guide).matchAll(/href="(https:\/\/(?:discord\.gg|t\.me|x\.com|www\.(?:tiktok|instagram|facebook|youtube|twitch)\.(?:com|tv)|fomo\.family)[^"\s]*)"/g)].map((m) => m[1]);
const youtubeOfficial = 'https://www.youtube.com/@DevNaser';
ok(socialFallbacks.every((url) => officialFallbacks.has(url) || safetyLinks.has(url)) && [...officialFallbacks].filter((url) => url !== youtubeOfficial).every((url) => home.includes('href="'+url+'"')), 'home social links point directly to the approved accounts');
ok(/discord\.gg\/6q2w4ks72c/.test(guide) && /App Store week/.test(guide), 'guide keeps the official Discord invite and App Store week note');
ok(!/verified-account/.test(home), 'no Verified account badge is shown until each channel is confirmed');
ok(!home.includes('Owner, NASER HQ'), 'the bio card no longer calls Meelad the owner');

// security.txt
const sec = await (await call('/.well-known/security.txt')).text();
ok(/^Contact: mailto:/m.test(sec) && /^Expires: /m.test(sec), 'security.txt has a contact and an expiry');

// Edge cache: a second visit to the same page does no database work.
store.clear(); cachePuts = 0;
const first = await call('/u/naser'); await first.text();
const q = queries; const second = await call('/u/naser'); await second.text();
ok(cachePuts === 1 && queries === q, 'a repeat visit to /u/<name> is served from the edge copy (no D1 reads)');
ok(second.headers.get('Cache-Control') === 'no-cache', 'browsers still revalidate pages');

// The LLC switch: with formed=true the same templates name the exact registered entity.
const { footer, renderLegalPage } = await import(new URL('../legal-content.mjs', import.meta.url).href);
const formed = { ...config, formed: true, entityName: 'Naser LLC', publicBrand: 'Naser Services (NASER HQ)', jurisdiction: 'Virginia' };
ok(renderLegalPage('/terms', formed).includes('Naser LLC, a Virginia limited liability company'), 'formed=true names the LLC in the terms');
ok(footer(formed).includes(`${formed.brand || config.brand} is a brand of Naser LLC`), 'formed=true footer carries the NASER brand line');
ok(footer(formed).includes('Naser Services (NASER HQ) is a brand of Naser LLC'), 'formed=true footer carries the public brand line');
ok(footer(formed).includes('Owned by') && footer(formed).includes('Curated by'), 'formed=true footer names owner and curator');
ok(!footer({ ...config, formed: false }).includes('brand of Naser LLC'), 'formed=false footer does not');

// UID 1
const row = (sql, ...a) => sqlite.prepare(sql).get(...a);
const now = Date.now();
const add = (discord, handle) => sqlite.prepare("INSERT INTO profiles (discord_id, handle, display_name, created_at, updated_at) VALUES (?, ?, ?, ?, ?)").run(discord, handle, handle, now, now);
add('1000000000000000001', 'alice');            // took UID 1 before @naser existed
add('1000000000000000002', 'naser');            // got UID 2
sqlite.prepare("INSERT INTO profile_views (uid, visitor, day) VALUES (1, 'v', 1), (2, 'v', 1)").run();
sqlite.exec(readFileSync(root + '/migrations/0010_naser_uid_1.sql', 'utf8'));
ok(row("SELECT uid FROM profiles WHERE handle='naser'").uid === 1, 'migration 0010 makes @naser UID 1');
ok(row("SELECT uid FROM profiles WHERE handle='alice'").uid === 3, 'the previous holder of UID 1 moves to the next free number');
sqlite.exec(readFileSync(root + '/migrations/0010_naser_uid_1.sql', 'utf8'));
ok(row("SELECT uid FROM profiles WHERE handle='naser'").uid === 1 && row("SELECT uid FROM profiles WHERE handle='alice'").uid === 3, 'migration 0010 is safe to run twice');

// Member and profit views
sqlite.prepare("INSERT INTO memberships VALUES ('1000000000000000002','gold','active','cus_1','sub_1',?,0,?)").run(now + 1e9, now);
sqlite.prepare("INSERT INTO memberships VALUES ('1000000000000000009','silver','active','cus_9','sub_9',?,0,?)").run(now + 1e9, now); // paid but never made a page
sqlite.exec(`INSERT INTO sales (id, plan, discord_id, stripe_customer_id, gross_cents, fee_cents, cost_cents, refunded, created_at) VALUES
  ('in_1','gold','1000000000000000002','cus_1',5000,175,0,0,${now}), ('in_2','gold','1000000000000000002','cus_1',5000,175,0,1,${now}),
  ('in_3','silver','1000000000000000009','cus_9',1099,62,0,0,${now}), ('in_4','pro-annual',NULL,NULL,10000,320,0,0,${now})`);
const mp = Object.fromEntries(sqlite.prepare('SELECT * FROM member_profit').all().map((r) => [r.discord_id, r]));
ok(mp['1000000000000000002'].uid === 1 && mp['1000000000000000002'].sales === 1 && mp['1000000000000000002'].gross_cents === 5000, 'member_profit: @naser is UID 1 with one non-refunded sale');
ok(mp['1000000000000000009'].uid === null && mp['1000000000000000009'].gross_cents === 1099, 'member_profit: a paying member without a page still appears');
ok(sqlite.prepare('SELECT COUNT(*) n FROM members').get().n === 3, 'members lists each person once');
const led = sqlite.prepare('SELECT * FROM profit_ledger WHERE plan = ?').get('gold');
ok(led.sales === 1 && led.net_cents === 4825, 'profit_ledger: refunds are excluded and net = gross - fees');

// Canonical tags: every legal page names its own www URL; /u/naser is indexable and in the sitemap, other profiles stay noindex.
for (const path of ['/privacy', '/terms', '/refunds', '/disclosures']) {
  const html = await (await call(path)).text();
  ok(html.includes(`<link rel="canonical" href="https://www.naser.trade${path}">`), `${path} has its own canonical URL`);
}
{
  const sitemapSource = readFileSync(root + '/dist/public/sitemap.xml', 'utf8');
  ok(sitemapSource.includes('<loc>https://www.naser.trade/u/naser</loc>'), '/u/naser is in the sitemap');
  ok(!/<loc>[^<]*\/u\/(?!naser<)/.test(sitemapSource), 'no other profile page is in the sitemap');
  sqlite.exec("DELETE FROM profiles WHERE handle IN ('naser', 'someone_else')");
  const insert = sqlite.prepare("INSERT INTO profiles (discord_id, handle, display_name, hidden, created_at, updated_at) VALUES (?, ?, ?, 0, 1, 1)");
  try {
    insert.run('1', 'naser', 'Naser'); insert.run('2', 'someone_else', 'Someone');
    store.clear();
    const owner = await (await call('/u/naser')).text();
    const member = await (await call('/u/someone_else')).text();
    ok(!/name="robots"/.test(owner) && /rel="canonical" href="https:\/\/www\.naser\.trade\/u\/naser"/.test(owner), '/u/naser is indexable and canonical');
    ok(/<meta name="robots" content="noindex">/.test(member), 'other member pages keep noindex');
  } catch (e) { ok(false, 'profile index checks could not run: ' + e.message); }
}
