// Staff dashboard: Naser (owner) and @Staff roles get elevated access. Run after `node build.mjs`.
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { createHmac } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
const src = readFileSync(root + '/dist/server/index.js', 'utf8');
const worker = (await import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'))).default;
const sqlite = new DatabaseSync(':memory:');
for (const file of ['0001_memberships.sql', '0002_wallets.sql', '0003_profiles.sql', '0004_profile_perks.sql', '0005_profile_views.sql']) sqlite.exec(readFileSync(root + '/migrations/' + file, 'utf8'));
const mk = (sql, args = []) => ({
  bind: (...a) => mk(sql, a),
  first: async () => sqlite.prepare(sql).get(...args) ?? null,
  run: async () => ({ meta: { changes: sqlite.prepare(sql).run(...args).changes } }),
  all: async () => ({ results: sqlite.prepare(sql).all(...args) })
});
const MEMBER = '500000000000000005', STAFF_ROLE = '100000000000000016', ADMIN_ROLE = '100000000000000019', BOT_ROLE = '100000000000000017';
const env = {
  DB: { prepare: (s) => mk(s) }, SITE_ORIGIN: 'https://naser.trade',
  DISCORD_CLIENT_ID: '1', DISCORD_CLIENT_SECRET: 's', DISCORD_BOT_TOKEN: 'bot', DISCORD_GUILD_ID: '999999999999999999',
  SESSION_SECRET: 'sess', STRIPE_SECRET_KEY: 'sk', STRIPE_WEBHOOK_SECRET: 'whsec', OWNER_DISCORD_IDS: '100000000000000001',
  PROFILE_REQUIRED_ROLE: MEMBER
};
const guildRoles = [
  { id: '999999999999999999', name: '@everyone', position: 0 },
  { id: STAFF_ROLE, name: 'Staff', position: 7, color: 0x71368a },
  { id: ADMIN_ROLE, name: 'Admin', position: 8, permissions: '8' },
  { id: BOT_ROLE, name: 'Staff', position: 9, managed: true }, // a bot's managed role never counts
  { id: MEMBER, name: 'Member', position: 3 }
];
const members = {
  '100000000000000001': [MEMBER],                 // naser (owner by ID)
  '200000000000000002': [MEMBER, STAFF_ROLE],     // sam: @Staff
  '200000000000000003': [MEMBER, ADMIN_ROLE],     // ada: Admin (Administrator permission)
  '200000000000000004': [MEMBER],                 // bob: regular member
  '200000000000000005': [MEMBER, BOT_ROLE]        // eve: only a managed bot role
};
globalThis.fetch = async (url) => {
  const u = String(url);
  if (u.endsWith('/roles')) return Response.json(guildRoles);
  const m = u.match(/\/members\/(\d+)$/);
  if (m) return members[m[1]] ? Response.json({ roles: members[m[1]], user: { id: m[1], avatar: null } }) : new Response('{}', { status: 404 });
  return new Response('?', { status: 500 });
};
const ok = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok  ', m); };
const call = (path, init = {}) => worker.fetch(new Request('https://naser.trade' + path, init), env, { waitUntil: () => {} });
const cookieFor = (uid, name, staff = false) => {
  const body = Buffer.from(JSON.stringify({ uid, name, staff, exp: Date.now() + 86400000 })).toString('base64url');
  return `naser_session=${body}.${createHmac('sha256', 'sess').update(body).digest('hex')}`;
};
const naser = cookieFor('100000000000000001', 'naser'), sam = cookieFor('200000000000000002', 'sam', true);
const ada = cookieFor('200000000000000003', 'ada', true), bob = cookieFor('200000000000000004', 'bob');
const eve = cookieFor('200000000000000005', 'eve', true); // forged/stale hint: still refused live
const hide = (cookie, body, origin = 'https://naser.trade') => call('/api/staff/profile', { method: 'POST', body: JSON.stringify(body),
  headers: { Cookie: cookie, Origin: origin, 'Content-Type': 'application/json' } });
const addPage = (uid, discordId, handle, roles = '[]') => sqlite.prepare(`INSERT INTO profiles (uid, discord_id, handle, display_name, roles, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, 0, 0)`).run(uid, discordId, handle, handle, roles);
addPage(1, '100000000000000001', 'naser', '[{"name":"Owner","staff":true}]');
addPage(2, '200000000000000002', 'sam', '[{"name":"Staff","staff":true}]');
addPage(3, '200000000000000004', 'bobby');

// /api/me tells the page who gets the dashboard
ok((await (await call('/api/me', { headers: { Cookie: naser } })).json()).access === 'owner', '/api/me: Naser is owner');
ok((await (await call('/api/me', { headers: { Cookie: sam } })).json()).access === 'staff', '/api/me: @Staff gets staff');
ok((await (await call('/api/me', { headers: { Cookie: bob } })).json()).access === null, '/api/me: members get no dashboard');

// Overview: live role check, not just the cookie hint
ok((await call('/api/staff/overview')).status === 401, 'overview needs sign-in');
ok((await call('/api/staff/overview', { headers: { Cookie: bob } })).status === 403, 'regular member is refused');
ok((await call('/api/staff/overview', { headers: { Cookie: eve } })).status === 403, 'a bot-managed "Staff" role or a stale hint is refused');
const ov = await (await call('/api/staff/overview', { headers: { Cookie: sam } })).json();
ok(ov.level === 'staff' && ov.stats.profiles === 3 && ov.recent.length === 3 && 'membership' in ov.stats.members, '@Staff sees the overview');
ok((await (await call('/api/staff/overview', { headers: { Cookie: ada } })).json()).level === 'staff', 'Admin (Administrator permission) counts as staff');
ok((await (await call('/api/staff/overview', { headers: { Cookie: naser } })).json()).level === 'owner', 'Naser sees the owner overview');

// Moderation from the dashboard
ok((await hide(sam, { handle: 'bobby', hidden: true }, 'https://evil.example')).status === 403, 'hide rejects cross-origin');
ok((await hide(bob, { handle: 'bobby', hidden: true })).status === 403, 'members cannot hide pages');
ok((await hide(sam, { handle: 'bobby', hidden: true })).status === 200 && sqlite.prepare("SELECT hidden FROM profiles WHERE handle='bobby'").get().hidden === 1, '@Staff can hide a member page');
ok((await call('/api/profiles/bobby')).status === 404, 'hidden page is no longer public');
ok((await hide(sam, { handle: 'bobby', hidden: false })).status === 200, '@Staff can restore it');
ok((await hide(sam, { handle: 'naser', hidden: true })).status === 403, 'staff cannot hide the owner page');
ok((await hide(naser, { handle: 'sam', hidden: true })).status === 200, 'Naser can hide a staff page');
ok((await hide(sam, { handle: 'nobody', hidden: true })).status === 404, 'unknown page is 404');

// Elevated perks: staff and owner pages get Champion perks without paying
sqlite.prepare("UPDATE profiles SET hidden = 0, banner = 'aurora', accent = 'gold' WHERE handle = 'sam'").run();
const samPage = await (await call('/api/profiles/sam')).json();
ok(samPage.plan === 'champion' && samPage.banner === 'aurora', '@Staff page gets Champion perks');
const bobPage = await (await call('/api/profiles/bobby')).json();
ok(bobPage.plan === 'free', 'regular member page stays free');
const naserMe = await (await call('/api/me', { headers: { Cookie: naser } })).json();
const naserPr = await (await call('/api/profile', { headers: { Cookie: naser } })).json();
ok(naserMe.plan === 'champion' && naserPr.plan === 'champion' && naserMe.plan === naserPr.plan, '/api/me and /api/profile agree that the owner plan is Champion');
