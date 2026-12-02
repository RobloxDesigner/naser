// V33.5: self-serve account deletion (App Store 5.1.1(v) / Google Play).
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, readdirSync } from 'node:fs';
import { createHmac } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
const worker = (await import('data:text/javascript;base64,' + Buffer.from(readFileSync(root + '/dist/server/index.js', 'utf8')).toString('base64'))).default;
const sqlite = new DatabaseSync(':memory:');
for (const f of readdirSync(root + '/migrations').filter((n) => /^00(0[0-9]|1[0-4])_/.test(n)).sort()) {
  try { sqlite.exec(readFileSync(root + `/migrations/${f}`, 'utf8')); } catch (e) { console.log('migration skipped', f, String(e.message).slice(0, 60)); }
}
const mk = (sql, args = []) => ({
  bind: (...a) => mk(sql, a),
  first: async () => sqlite.prepare(sql).get(...args) ?? null,
  run: async () => ({ meta: { changes: Number(sqlite.prepare(sql).run(...args).changes) } }),
  all: async () => ({ results: sqlite.prepare(sql).all(...args) }),
  _sql: sql, _args: args
});
const MEMBER = '500000000000000005', OWNER = '100000000000000001', BOB = '223456789012345678', ALICE = '123456789012345678';
const env = {
  DB: { prepare: (s) => mk(s), batch: async (list) => { sqlite.exec('BEGIN'); try { for (const s of list) sqlite.prepare(s._sql).run(...s._args); sqlite.exec('COMMIT'); } catch (e) { sqlite.exec('ROLLBACK'); throw e; } } },
  SITE_ORIGIN: 'https://naser.trade',
  DISCORD_CLIENT_ID: '1', DISCORD_CLIENT_SECRET: 's', DISCORD_BOT_TOKEN: 'bot', DISCORD_GUILD_ID: '999999999999999999',
  SESSION_SECRET: 'sess', STRIPE_SECRET_KEY: 'sk', STRIPE_WEBHOOK_SECRET: 'whsec', OWNER_DISCORD_IDS: OWNER, PROFILE_REQUIRED_ROLE: MEMBER
};
let stripeFails = false;
const stripeCalls = [], discordCalls = [];
globalThis.fetch = async (url, init = {}) => {
  const u = String(url);
  if (u.startsWith('https://api.stripe.com/')) {
    stripeCalls.push(`${init.method} ${u.replace('https://api.stripe.com/v1/', '')}`);
    return stripeFails ? Response.json({ error: { message: 'Stripe is down' } }, { status: 500 }) : Response.json({ id: 'sub', status: 'canceled' });
  }
  if (u.includes('/roles/')) { discordCalls.push(`${init.method} ${u.split('/roles/')[1]}`); return new Response(null, { status: 204 }); }
  return new Response('{}', { status: 404 });
};
let failed = 0;
const ok = (c, m) => { console.log(`${c ? 'ok' : 'FAIL'} ${m}`); if (!c) failed++; };
const call = (path, init = {}) => worker.fetch(new Request('https://naser.trade' + path, init), env, { waitUntil() {} });
const cookieFor = (uid, name) => { const body = Buffer.from(JSON.stringify({ uid, name, exp: Date.now() + 86400000 })).toString('base64url'); return `naser_session=${body}.${createHmac('sha256', 'sess').update(body).digest('hex')}`; };
const post = (cookie, body, origin = 'https://naser.trade') => call('/api/account/delete', { method: 'POST', body: JSON.stringify(body), headers: { Cookie: cookie || '', Origin: origin, 'Content-Type': 'application/json' } });
const count = (sql, ...a) => sqlite.prepare(sql).get(...a).n;

// Bob: a page, stats, a wallet, a live subscription, a staff application, a report he filed.
sqlite.prepare(`INSERT INTO profiles (discord_id, handle, display_name, bio, links, ids, created_at, updated_at) VALUES (?, 'bobby', 'Bob', 'hi', '[]', '[]', 1, 1)`).run(BOB);
const uid = sqlite.prepare('SELECT uid FROM profiles WHERE discord_id = ?').get(BOB).uid;
sqlite.prepare('INSERT INTO profile_views (uid, visitor, day) VALUES (?, ?, 1)').run(uid, 'v');
sqlite.prepare("INSERT INTO profile_clicks (uid, visitor, day, link) VALUES (?, 'v', 1, 'x')").run(uid);
sqlite.prepare("INSERT INTO wallets (discord_id, address, name, linked_at) VALUES (?, 'WALLETADDR', 'main', 1)").run(BOB);
sqlite.prepare("INSERT INTO wallet_snapshots (address, day, usd) VALUES ('WALLETADDR', '2026-12-01', 5)").run();
sqlite.prepare(`INSERT INTO memberships (discord_id, tier, status, stripe_customer_id, stripe_subscription_id, current_period_end, trial_used, updated_at) VALUES (?, 'gold', 'active', 'cus_1', 'sub_1', 0, 0, 0)`).run(BOB);
sqlite.prepare(`INSERT INTO sales (id, plan, discord_id, gross_cents, created_at) VALUES ('in_1', 'gold', ?, 1000, 1)`).run(BOB);
sqlite.prepare(`INSERT INTO reports (id, handle, reason, reporter_id, reporter_name, created_at) VALUES ('r1', 'someone', 'scam', ?, 'bob', 1)`).run(BOB);
sqlite.prepare(`INSERT INTO profiles (discord_id, handle, display_name, bio, links, ids, created_at, updated_at) VALUES (?, 'alicey', 'Alice', 'hi', '[]', '[]', 1, 1)`).run(ALICE);
const bob = cookieFor(BOB, 'bob'), alice = cookieFor(ALICE, 'alice'), owner = cookieFor(OWNER, 'naser');

ok((await post(null, { confirm: 'DELETE' })).status === 401, 'signed-out request is refused');
ok((await post(bob, { confirm: 'DELETE' }, 'https://evil.example')).status === 403, 'cross-site request is refused');
ok((await post(bob, { confirm: 'delete' })).status === 400 && (await post(bob, {})).status === 400, 'needs the word DELETE');
ok((await call('/api/account/delete', { method: 'GET', headers: { Cookie: bob } })).status === 405, 'GET is not allowed');
ok((await post(owner, { confirm: 'DELETE' })).status === 403, 'the owner account is protected');
ok(count('SELECT COUNT(*) AS n FROM profiles WHERE discord_id = ?', BOB) === 1, 'refused requests delete nothing');

stripeFails = true;
let r = await post(bob, { confirm: 'DELETE' });
ok(r.status === 502 && count('SELECT COUNT(*) AS n FROM profiles WHERE discord_id = ?', BOB) === 1, 'if Stripe cannot cancel, nothing is deleted (no billing for a gone account)');
stripeFails = false;

r = await post(bob, { confirm: 'DELETE' });
ok(r.status === 204, 'deletion succeeds');
ok(/naser_session=;.*Max-Age=0/.test(r.headers.get('Set-Cookie') || ''), 'the session cookie is cleared');
ok(stripeCalls.at(-1) === 'DELETE subscriptions/sub_1', 'the live subscription is cancelled at Stripe');
ok(count('SELECT COUNT(*) AS n FROM profiles WHERE discord_id = ?', BOB) === 0, 'page deleted');
ok(count('SELECT COUNT(*) AS n FROM profile_views WHERE uid = ?', uid) === 0 && count('SELECT COUNT(*) AS n FROM profile_clicks WHERE uid = ?', uid) === 0, 'page stats deleted');
ok(count('SELECT COUNT(*) AS n FROM wallets WHERE discord_id = ?', BOB) === 0 && count("SELECT COUNT(*) AS n FROM wallet_snapshots WHERE address = 'WALLETADDR'") === 0, 'linked wallet and snapshots deleted');
ok(count('SELECT COUNT(*) AS n FROM reports WHERE reporter_id = ?', BOB) === 0 && count("SELECT COUNT(*) AS n FROM reports WHERE reporter_id = 'deleted' AND reporter_name = ''") === 1, 'reports he filed stay but lose his name');
ok(count('SELECT COUNT(*) AS n FROM sales WHERE discord_id = ?', BOB) === 1 && count('SELECT COUNT(*) AS n FROM memberships WHERE discord_id = ?', BOB) === 1, 'payment records are kept for tax');
ok(count('SELECT COUNT(*) AS n FROM profiles WHERE discord_id = ?', ALICE) === 1, "other members' pages are untouched");
ok((await call('/api/profiles/bobby')).status === 404, 'the public page is gone');

const page = await call('/delete-account');
const html = await page.text();
ok(page.status === 200 && /Delete your account/.test(html) && /delete-account\.js/.test(html), '/delete-account page is served');
ok(page.headers.get('Content-Security-Policy')?.includes("default-src 'self'"), '/delete-account keeps the security headers');
ok(!/<meta name="robots" content="noindex"/.test(html), '/delete-account is not noindex (Google Play needs a public URL)');
const priv = await (await call('/privacy')).text();
ok(/delete-account/.test(priv) && /up to 7 years/.test(priv) && /30 days/.test(priv), 'privacy policy has the deletion path and retention periods');
if (failed) process.exit(1);
