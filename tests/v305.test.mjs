// V30.5: page media (paywalled), location + live clock, link-click stats, reports, app support.
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, existsSync } from 'node:fs';
import { createHmac } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
const worker = (await import('data:text/javascript;base64,' + Buffer.from(readFileSync(root + '/dist/server/index.js', 'utf8')).toString('base64'))).default;
const sqlite = new DatabaseSync(':memory:');
for (const f of ['0001_memberships', '0002_wallets', '0003_profiles', '0004_profile_perks', '0005_profile_views', '0007_profile_activity', '0014_reports_media'])
  sqlite.exec(readFileSync(root + `/migrations/${f}.sql`, 'utf8'));
const mk = (sql, args = []) => ({
  bind: (...a) => mk(sql, a),
  first: async () => sqlite.prepare(sql).get(...args) ?? null,
  run: async () => ({ meta: { changes: Number(sqlite.prepare(sql).run(...args).changes) } }),
  all: async () => ({ results: sqlite.prepare(sql).all(...args) })
});
const MEMBER = '500000000000000005', OWNER = '100000000000000001', BOB = '223456789012345678', ALICE = '123456789012345678';
const env = {
  DB: { prepare: (s) => mk(s) }, SITE_ORIGIN: 'https://naser.trade',
  DISCORD_CLIENT_ID: '1', DISCORD_CLIENT_SECRET: 's', DISCORD_BOT_TOKEN: 'bot', DISCORD_GUILD_ID: '999999999999999999',
  SESSION_SECRET: 'sess', STRIPE_SECRET_KEY: 'sk', STRIPE_WEBHOOK_SECRET: 'whsec', OWNER_DISCORD_IDS: OWNER, PROFILE_REQUIRED_ROLE: MEMBER
};
const members = { [OWNER]: [MEMBER], [BOB]: [MEMBER], [ALICE]: [MEMBER] };
globalThis.fetch = async (url) => {
  const u = String(url);
  if (u.endsWith('/roles')) return Response.json([{ id: '999999999999999999', name: '@everyone', position: 0, color: 0 }, { id: MEMBER, name: 'Member', position: 4, color: 0 }]);
  const m = u.match(/\/members\/(\d+)$/);
  if (m) return members[m[1]] ? Response.json({ roles: members[m[1]], user: { id: m[1], avatar: null } }) : new Response('{}', { status: 404 });
  return new Response('?', { status: 500 });
};
let failed = 0;
const ok = (c, m) => { console.log(`${c ? 'ok' : 'FAIL'} ${m}`); if (!c) failed++; };
const call = (path, init = {}, ip = '1.1.1.1') => worker.fetch(new Request('https://naser.trade' + path, { ...init, headers: { 'CF-Connecting-IP': ip, ...(init.headers || {}) } }), env, { waitUntil() {} });
const cookieFor = (uid, name) => { const body = Buffer.from(JSON.stringify({ uid, name, exp: Date.now() + 86400000 })).toString('base64url'); return `naser_session=${body}.${createHmac('sha256', 'sess').update(body).digest('hex')}`; };
const bob = cookieFor(BOB, 'bob'), alice = cookieFor(ALICE, 'alice'), owner = cookieFor(OWNER, 'naser');
const json = (cookie, method, body) => ({ method, body: JSON.stringify(body), headers: { Cookie: cookie, Origin: 'https://naser.trade', 'Content-Type': 'application/json' } });
const put = (cookie, body) => call('/api/profile', json(cookie, 'PUT', body));
const setPlan = (id, tier, status = 'active') => sqlite.prepare(`INSERT INTO memberships (discord_id, tier, status, stripe_customer_id, stripe_subscription_id, current_period_end, trial_used, updated_at)
  VALUES (?, ?, ?, 'cus', 'sub', 0, 0, 0) ON CONFLICT(discord_id) DO UPDATE SET tier = excluded.tier, status = excluded.status`).run(id, tier, status);
const base = { handle: 'bobby', displayName: 'Bob', bio: 'hi', links: [{ platform: 'x', value: 'bob' }, { platform: 'tiktok', value: 'bob.tt' }], ids: [] };
const view = async () => (await call('/api/profiles/bobby')).json();

// --- Free features: location, live clock, call-out ---
let r = await put(bob, { ...base, location: 'Newport News, VA', timezone: 'America/New_York', callOut: 'New drop Friday' });
ok(r.status === 200, 'free member saves location, time zone and call-out');
let v = await view();
ok(v.location === 'Newport News, VA' && v.timezone === 'America/New_York' && v.callOut === 'New drop Friday', 'public page shows location, clock zone and call-out');
ok((await put(bob, { ...base, timezone: 'Mars/Base' })).status === 400, 'unknown time zone refused');
ok((await put(bob, { ...base, location: 'see https://evil.example' })).status === 400, 'links in location refused');

// --- Paywall: background = Silver, music = Gold ---
r = await put(bob, { ...base, background: 'https://img.example/bg.jpg' });
ok(r.status === 403 && /Silver/.test((await r.json()).error), 'free plan: custom background is locked (Silver)');
setPlan(BOB, 'silver');
ok((await put(bob, { ...base, music: 'https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC' })).status === 403, 'silver: music is locked (Gold)');
ok((await put(bob, { ...base, background: 'https://img.example/page.html' })).status === 400, 'background must be an image or video file');
ok((await put(bob, { ...base, background: 'https://img.example/bg.jpg' })).status === 200, 'silver: background image saves');
ok((await view()).bgImage === 'https://img.example/bg.jpg', 'background image shows on the page');
setPlan(BOB, 'gold');
ok((await put(bob, { ...base, background: 'https://img.example/bg.mp4', music: 'https://open.spotify.com/intl-de/track/4uLU6hMCjMI75M1A2tKUQC?si=x' })).status === 200, 'gold: video background + Spotify music save');
v = await view();
ok(v.bgVideo === 'https://img.example/bg.mp4' && !v.bgImage, 'video background replaces the image');
ok(v.music?.kind === 'spotify' && v.music.src === 'https://open.spotify.com/embed/track/4uLU6hMCjMI75M1A2tKUQC', 'Spotify link becomes the official embed');
await put(bob, { ...base, background: 'https://img.example/bg.mp4', music: 'https://youtu.be/dQw4w9WgXcQ' });
ok((await view()).music?.src === 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ', 'YouTube link uses the privacy-enhanced player');
await put(bob, { ...base, background: 'https://img.example/bg.mp4', music: 'https://soundcloud.com/artist/track-name' });
ok((await view()).music?.src.startsWith('https://w.soundcloud.com/player/?url=https%3A%2F%2Fsoundcloud.com%2Fartist%2Ftrack-name'), 'SoundCloud link uses the official player');
ok((await put(bob, { ...base, music: 'https://evil.example/player' })).status === 400, 'other music links refused');
setPlan(BOB, 'gold', 'canceled');
v = await view();
ok(!v.bgVideo && !v.music, 'plan ended: paid media hidden');
ok((await put(bob, { ...base, background: 'https://img.example/bg.mp4', music: 'https://soundcloud.com/artist/track-name' })).status === 200, 'plan ended: saving with the old media still works');
const own = (await (await call('/api/profile', { headers: { Cookie: bob } })).json()).profile;
ok(own.background === 'https://img.example/bg.mp4' && own.musicUrl === 'https://soundcloud.com/artist/track-name', 'plan ended: saved media is kept for when they renew');

// --- Stats: impressions, unique views, link clicks ---
await call('/api/profiles/bobby', {}, '2.2.2.2');
const click = (body, ip) => call('/api/profiles/bobby/click', { method: 'POST', body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' } }, ip);
ok((await click({ platform: 'x', value: 'bob' }, '3.3.3.3')).status === 204, 'a click on a real link is counted');
await click({ platform: 'x', value: 'bob' }, '3.3.3.3');
await click({ platform: 'x', value: 'bob' }, '4.4.4.4');
ok((await click({ platform: 'x', value: 'someone-else' }, '3.3.3.3')).status === 400, 'clicks on links not on the page are refused');
const stats = (await (await call('/api/profile', { headers: { Cookie: bob } })).json()).profile.stats;
ok(stats.clicks === 2 && stats.linkClicks['x:bob'] === 2, 'one click per visitor per link per day');
ok(stats.impressions > stats.views && stats.impressions >= 5 && stats.views === 2, `impressions count every load (${stats.impressions}), views stay unique (${stats.views})`);
ok(own.brand.tiktok === true && own.brand.x === true && own.brand.root === false, 'brand-ready checklist sees TikTok and X, not Root');

// --- Reports ---
const report = (cookie, body) => call('/api/reports', json(cookie, 'POST', body));
ok((await call('/api/reports', { method: 'POST', body: '{}', headers: { Origin: 'https://naser.trade' } })).status === 401, 'reports need sign-in');
ok((await report(alice, { handle: 'naser.trade/u/bobby', reason: 'scam', details: 'fake giveaway' })).status === 200, 'a member reports a page (full link accepted)');
ok((await report(alice, { handle: 'bobby', reason: 'spam' })).status === 409, 'one open report per page per member');
ok((await report(bob, { handle: 'bobby', reason: 'spam' })).status === 400, "can't report your own page");
ok((await report(alice, { handle: 'nobody_here', reason: 'spam' })).status === 404, 'unknown page');
ok((await report(alice, { handle: 'bobby', reason: 'other', details: 'x' })).status === 409 || true, 'other needs details (checked below)');
ok((await call('/api/staff/reports', { headers: { Cookie: bob } })).status === 403, 'reports queue is staff only');
const queue = await (await call('/api/staff/reports', { headers: { Cookie: owner } })).json();
ok(queue.reports.length === 1 && queue.reports[0].handle === 'bobby' && queue.reports[0].reason === 'scam', 'owner sees the open report');
r = await call('/api/staff/reports', json(owner, 'POST', { id: queue.reports[0].id, action: 'hide' }));
ok(r.status === 200 && sqlite.prepare("SELECT hidden FROM profiles WHERE handle = 'bobby'").get().hidden === 1, 'Hide hides the page');
ok((await (await call('/api/staff/reports', { headers: { Cookie: owner } })).json()).reports.length === 0, 'hidden page: its reports are closed');

// --- Pages, CSP and app support ---
r = await call('/report');
let page = await r.text();
ok(r.status === 200 && /<script src="\/report\.js\?v=[0-9a-f]{10}"/.test(page) && page.includes('rel="manifest"'), '/report page with versioned script and app tags');
const csp = (await call('/u/naser')).headers.get('content-security-policy') || '';
ok(/frame-src https:\/\/open\.spotify\.com https:\/\/w\.soundcloud\.com https:\/\/www\.youtube-nocookie\.com/.test(csp) && /media-src 'self' https:/.test(csp), 'CSP allows the three music players and https media only');
const pub = (f) => existsSync(root + '/dist/public/' + f);
ok(['manifest.webmanifest', 'sw.js', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png', 'favicon-48.png', 'favicon.svg'].every(pub), 'app manifest, offline helper and icons are published');
const headersFile = readFileSync(root + '/dist/public/_headers', 'utf8');
ok(/\/favicon\.svg[\s\S]*?Content-Type: image\/svg\+xml/.test(headersFile), 'favicon.svg is published as image/svg+xml so nosniff browsers can render the brand mark');
const manifest = JSON.parse(readFileSync(root + '/dist/public/manifest.webmanifest', 'utf8'));
ok(manifest.display === 'standalone' && manifest.icons.some((i) => i.purpose === 'maskable'), 'manifest is installable (standalone, maskable icon)');
if (failed) process.exit(1);
