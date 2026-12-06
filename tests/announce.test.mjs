import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { createHmac } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
const src = readFileSync(root + '/dist/server/index.js', 'utf8');
const worker = (await import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'))).default;
const sqlite = new DatabaseSync(':memory:');
sqlite.exec(readFileSync(root + '/migrations/0006_announcements.sql', 'utf8'));
const mk = (sql, args = []) => ({
  bind: (...a) => mk(sql, a),
  first: async () => sqlite.prepare(sql).get(...args) ?? null,
  run: async () => { const r = sqlite.prepare(sql).run(...args); return { meta: { changes: Number(r.changes) } }; },
  all: async () => ({ results: sqlite.prepare(sql).all(...args) })
});
const OWNER = '123456789012345678', OTHER = '987654321098765432';
const env = { ASSETS: { fetch: async (req) => { const n = new URL(req.url).pathname.slice(1); try { return new Response(readFileSync(root + '/dist/public/' + n)); } catch { return new Response('Not found', { status: 404 }); } } }, DB: { prepare: (s) => mk(s) }, SITE_ORIGIN: 'https://naser.trade', SESSION_SECRET: 'sess', OWNER_DISCORD_IDS: OWNER };
const b64u = (v) => Buffer.from(v).toString('base64url');
const cookie = (uid) => { const body = b64u(JSON.stringify({ uid, name: 'rose', exp: Date.now() + 1e6 })); return `naser_session=${body}.${createHmac('sha256', 'sess').update(body).digest('hex')}`; };
const ok = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok  ', m); };
const call = (p, init = {}) => worker.fetch(new Request('https://naser.trade' + p, init), env, { waitUntil() {} });
const FOOT = 'Visit https://naser.trade\n© 2026 NASER® | Independent Digital Development';
const post = (message, uid = OWNER, origin = 'https://naser.trade') => call('/api/staff/announcement', { method: 'POST', body: JSON.stringify({ message }), headers: { Cookie: cookie(uid), Origin: origin, 'Content-Type': 'application/json' } });
ok((await call('/api/staff/announcement')).status === 401, 'needs login');
ok((await call('/api/staff/announcement', { headers: { Cookie: cookie(OTHER) } })).status === 403, 'non-staff blocked');
ok((await (await call('/api/announcement')).json()).announcement === null, 'none yet');
ok((await post('no footer')).status === 400, 'footer required');
ok((await post('Hi\n\n' + FOOT, OWNER, 'https://evil.example')).status === 403, 'cross-origin blocked');
ok((await post('x'.repeat(1600) + '\n\n' + FOOT)).status === 400, 'too long');
ok((await post('Hello\n\n' + FOOT)).status === 200, 'staff can post');
const live = (await (await call('/api/announcement')).json()).announcement;
ok(live?.body.endsWith(FOOT), 'public and ends with footer');
const r = await post('Again\n\n' + FOOT);
ok(r.status === 429 && (await r.json()).nextAllowedAt > Date.now(), '1 per hour');
sqlite.exec('UPDATE announcements SET created_at = created_at - 3700000');
ok((await post('Later\n\n' + FOOT)).status === 200, 'allowed after an hour');
const page = await (await call('/home')).text();
ok(page.includes('id="announce"') && page.includes('staff-announce-form'), 'page has banner and staff form');

// v4 Updates hub: public history, newest first, old ones drop off after 90 days.
const hist = await call('/api/announcements');
const list = (await hist.json()).announcements;
ok(hist.status === 200 && list.length === 2 && list[0].body.startsWith('Later') && list[1].body.startsWith('Hello'), 'history lists announcements newest first');
ok(list.every((a) => Object.keys(a).sort().join() === 'body,createdAt'), 'history shows no author IDs');
ok((await call('/api/announcements', { method: 'POST' })).status === 405, 'history is read-only');
sqlite.exec("UPDATE announcements SET created_at = created_at - 91 * 86400000 WHERE body LIKE 'Hello%'");
ok((await (await call('/api/announcements')).json()).announcements.length === 1, 'announcements older than 90 days are hidden');
ok(page.includes('id="updates-feed"') && page.includes('href="#updates"') && /\/updates\.js\?v=/.test(page), 'homepage has the Updates hub, nav link and script');
const guide = await (await call('/guide')).text();
ok(guide.includes('How to make your page') && guide.includes('NASER Membership') && /discord\.gg\/6q2w4ks72c/.test(guide) && /App Store week/.test(guide) && !/<script\b/i.test(guide), 'guide covers setup, membership, App Store week and the official Discord invite without scripts');
const js = await call('/updates.js');
ok(js.status === 200 && (await js.text()).includes('/api/announcements'), 'updates.js is served');
