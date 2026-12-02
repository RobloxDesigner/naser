// Profiles: run after `PLACEHOLDER_BUILD=1 node build.mjs`
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { createHmac } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
const src = readFileSync(root + '/dist/server/index.js', 'utf8');
const worker = (await import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'))).default;
const sqlite = new DatabaseSync(':memory:');
for (const file of ['0001_memberships.sql', '0002_wallets.sql', '0003_profiles.sql', '0004_profile_perks.sql', '0005_profile_views.sql', '0007_profile_activity.sql', '0014_reports_media.sql']) sqlite.exec(readFileSync(root + '/migrations/' + file, 'utf8'));
const mk = (sql, args = []) => ({
  bind: (...a) => mk(sql, a),
  first: async () => sqlite.prepare(sql).get(...args) ?? null,
  run: async () => ({ meta: { changes: sqlite.prepare(sql).run(...args).changes } }),
  all: async () => ({ results: sqlite.prepare(sql).all(...args) })
});
const MEMBER = '500000000000000005', GOLD_ROLE = '222222222222222222';
const env = {
  DB: { prepare: (s) => mk(s) }, SITE_ORIGIN: 'https://naser.trade', FEED_WRITE_TOKEN: 'admin-token',
  DISCORD_CLIENT_ID: '1', DISCORD_CLIENT_SECRET: 's', DISCORD_BOT_TOKEN: 'bot', DISCORD_GUILD_ID: '999999999999999999',
  SESSION_SECRET: 'sess', STRIPE_SECRET_KEY: 'sk', STRIPE_WEBHOOK_SECRET: 'whsec', OWNER_DISCORD_ID: '100000000000000001',
  PROFILE_REQUIRED_ROLE: MEMBER, DISCORD_ROLE_GOLD: GOLD_ROLE
};

// Fake Discord: the server's roles (like NASER HQ's) and who holds what.
const guildRoles = [
  { id: '999999999999999999', name: '@everyone', position: 0, color: 0, hoist: false },
  { id: '100000000000000010', name: 'Owner', position: 9, color: 0xf5c400, hoist: true },
  { id: '100000000000000011', name: 'Special', position: 8, color: 0x2ecc71, hoist: true },
  { id: '100000000000000012', name: 'Booster 100$', position: 7, color: 0xff4d5a, hoist: true },
  { id: '100000000000000013', name: 'Partner', position: 5, color: 0x22dd55, hoist: true },
  { id: MEMBER, name: 'Member', position: 4, color: 0x3498db, hoist: true },
  { id: '100000000000000014', name: 'Verified', position: 3, color: 0, hoist: false },
  { id: GOLD_ROLE, name: 'Gold', position: 6, color: 0xf5c95c, hoist: true }
];
const members = {
  '123456789012345678': { roles: [MEMBER, '100000000000000012', '100000000000000014'], avatar: 'a'.repeat(32) }, // alice
  '223456789012345678': { roles: [MEMBER], avatar: null }, // bob
  '100000000000000001': { roles: ['100000000000000010', MEMBER], avatar: null }, // owner
  '323456789012345678': { roles: ['100000000000000014'], avatar: null } // carol: in server, no Member role
  // dave (423…) is not in the server at all
};
let discordDown = false;
const calls = [];
globalThis.fetch = async (url) => {
  const u = String(url);
  calls.push(u);
  if (discordDown && u.includes('discord.com')) return new Response('down', { status: 500 });
  if (u.endsWith('/roles')) return Response.json(guildRoles);
  const m = u.match(/\/members\/(\d+)$/);
  if (m) return members[m[1]] ? Response.json({ roles: members[m[1]].roles, user: { id: m[1], avatar: members[m[1]].avatar } }) : new Response('{}', { status: 404 });
  if (u.startsWith('https://cdn.discordapp.com/avatars/')) return new Response(new Uint8Array([137, 80, 78, 71]), { headers: { 'Content-Type': 'image/png' } });
  return new Response('?', { status: 500 });
};

const ok = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok  ', m); };
let pending = [];
const call = (path, init = {}) => worker.fetch(new Request('https://naser.trade' + path, init), env, { waitUntil: (p) => pending.push(p) });
const settle = async () => { await Promise.allSettled(pending); pending = []; };
const cookieFor = (uid, name) => {
  const body = Buffer.from(JSON.stringify({ uid, name, exp: Date.now() + 86400000 })).toString('base64url');
  return `naser_session=${body}.${createHmac('sha256', 'sess').update(body).digest('hex')}`;
};
const alice = cookieFor('123456789012345678', 'alice');
const bob = cookieFor('223456789012345678', 'bob');
const owner = cookieFor('100000000000000001', 'naser');
const carol = cookieFor('323456789012345678', 'carol');
const dave = cookieFor('423456789012345678', 'dave');
const put = (cookie, body, origin = 'https://naser.trade') => call('/api/profile', { method: 'PUT', body: JSON.stringify(body),
  headers: { Cookie: cookie, Origin: origin, 'Content-Type': 'application/json' } });
const me = async (cookie) => (await call('/api/profile', { headers: { Cookie: cookie } })).json();
const setPlan = (discordId, tier, status = 'active') => sqlite.prepare(`INSERT INTO memberships
  (discord_id, tier, status, stripe_customer_id, stripe_subscription_id, current_period_end, trial_used, updated_at)
  VALUES (?, ?, ?, 'cus', 'sub', 0, 0, 0) ON CONFLICT(discord_id) DO UPDATE SET tier = excluded.tier, status = excluded.status`).run(discordId, tier, status);
const good = {
  handle: '@Alice_1', displayName: 'Alice', bio: 'Builder.\n\n\n\nGamer.', accent: 'red', banner: 'hero',
  links: [{ platform: 'x', value: '@alice' }, { platform: 'discord', value: 'Alice.dev' }, { platform: 'website', value: 'https://alice.example/' },
    { platform: 'roblox', value: '12345' }, { platform: 'x', value: 'alice' }],
  ids: [{ label: 'Genshin UID', value: '800123456' }, { label: 'Riot ID', value: 'Alice#EUW' }]
};

// --- The Member-role gate ---
const anon = await me('');
ok(anon.enabled === true && anon.user === null && anon.profile === null, 'signed-out GET shows no profile');
ok((await call('/api/profile', { method: 'PUT', body: '{}', headers: { Origin: 'https://naser.trade' } })).status === 401, 'saving needs sign-in');
ok((await put(alice, good, 'https://evil.example')).status === 403, 'saving rejects cross-origin');
const daveMe = await me(dave);
ok(daveMe.access.inServer === false && daveMe.access.eligible === false, 'not in the server: GET reports it');
let r = await put(dave, { ...good, handle: 'davey' });
ok(r.status === 403 && /Join the NASER HQ Discord/.test((await r.json()).error), 'not in the server: cannot save');
const carolMe = await me(carol);
ok(carolMe.access.inServer === true && carolMe.access.eligible === false, 'in server without Member role: GET reports it');
r = await put(carol, { ...good, handle: 'carol' });
ok(r.status === 403 && /Member role/.test((await r.json()).error), 'no Member role: cannot save');
ok(sqlite.prepare('SELECT COUNT(*) AS n FROM profiles').get().n === 0, 'blocked people got no page');
discordDown = true;
ok((await put(alice, good)).status === 502, 'Discord unreachable: save refused (fails closed)');
ok((await me(alice)).access === null, 'Discord unreachable: GET reports no access');
discordDown = false;
const savedRole = env.PROFILE_REQUIRED_ROLE; delete env.PROFILE_REQUIRED_ROLE;
ok((await me(alice)).enabled === false && (await put(alice, good)).status === 503, 'no required role configured: profiles stay off');
env.PROFILE_REQUIRED_ROLE = savedRole;
ok((await me(alice)).access.eligible === true, 'Member role: GET reports access');

// --- Creating and editing ---
r = await put(alice, good);
let p = await r.json();
ok(r.status === 200 && p.uid === 1 && p.handle === 'alice_1', 'first save creates UID 1 and lowercases the handle');
ok(p.bio === 'Builder.\n\nGamer.', 'bio collapses extra blank lines');
ok(p.links.length === 4, 'duplicate social removed');
ok(p.links[0].url === 'https://x.com/alice' && p.links[0].value === 'alice', 'X link built from template, @ stripped');
ok(p.links[1].url === null && p.links[1].value === 'alice.dev', 'Discord has no link and is lowercased');
ok(p.links[3].url === 'https://www.roblox.com/users/12345/profile', 'Roblox link from numeric ID');
ok(p.ids.length === 2 && p.ids[1].value === 'Alice#EUW', 'game IDs stored');
ok(JSON.stringify(p.roles) === JSON.stringify([{ name: 'Booster 100$', color: '#ff4d5a', staff: false }, { name: 'Member', color: '#3498db', staff: false }, { name: 'Verified', color: null, staff: false }]), 'all real Discord roles shown as badges, highest first, with colors');
r = await put(alice, { ...good, displayName: 'Alice B' });
p = await r.json();
ok(p.uid === 1 && p.displayName === 'Alice B', 'editing keeps the same UID');

ok((await put(bob, { ...good, handle: 'ALICE_1' })).status === 409, 'handle taken by someone else (any case)');
ok((await put(bob, { ...good, handle: 'admin' })).status === 400, 'reserved handle refused');
ok((await put(owner, { ...good, handle: 'naser' })).status === 200, 'owner may use a reserved handle');
const bad = async (patch, message) => ok((await put(bob, { ...good, handle: 'bobby', ...patch })).status === 400, message);
await bad({ handle: 'a b' }, 'handle with a space refused');
await bad({ displayName: '' }, 'empty display name refused');
await bad({ bio: 'x'.repeat(191) }, 'long bio refused');
await bad({ links: [{ platform: 'website', value: 'javascript:alert(1)' }] }, 'javascript: website refused');
await bad({ links: [{ platform: 'website', value: 'http://plain.example' }] }, 'http website refused');
await bad({ links: [{ platform: 'x', value: 'has space' }] }, 'bad username refused');
await bad({ links: [{ platform: 'myspace', value: 'bob' }] }, 'unknown platform refused');
await bad({ ids: [{ label: 'PUBG ID', value: '<script>' }] }, 'ID with markup refused');
await bad({ accent: 'chartreuse' }, 'unknown accent refused');
await bad({ links: Array.from({ length: 4 }, (_, i) => ({ platform: 'website', value: `https://b${i}.example` })) }, 'more than 3 websites refused');

// --- Free plan limits ---
await bad({ links: Array.from({ length: 7 }, (_, i) => ({ platform: 'github', value: 'bob' + i })) }, 'free: 7 socials refused');
await bad({ ids: Array.from({ length: 4 }, (_, i) => ({ label: 'ID ' + i, value: String(i) })) }, 'free: 4 IDs refused');
r = await put(bob, { ...good, handle: 'bob', links: [], ids: [] });
ok(r.status === 400 && /Gold and Champion perk/.test((await r.json()).error), 'free: 3-letter name refused');
r = await put(bob, { handle: 'bobby', displayName: 'Bob', links: [], ids: [] });
ok((await r.json()).uid === 3, 'next profile gets the next UID');

// --- Public page ---
let pub = await call('/api/profiles/ALICE_1');
let pj = await pub.json();
ok(pub.status === 200 && pj.uid === 1 && !JSON.stringify(pj).includes('123456789012345678'), 'public profile has no Discord ID');
ok(pj.plan === 'free' && pj.accent === 'green' && pj.banner === 'none' && pj.avatar === null && pj.views === null && pj.pinned === false, 'free page: paid perks off even if chosen');
ok(/max-age=30/.test(pub.headers.get('cache-control')), 'public profile is briefly cacheable');
ok((await call('/api/profiles/nobody_here')).status === 404, 'unknown profile is 404');
ok((await call('/api/avatars/1')).status === 404, 'free page: no avatar');

// --- Paid perks ---
setPlan('223456789012345678', 'silver');
r = await put(bob, { handle: 'bobby', displayName: 'Bob', links: Array.from({ length: 16 }, (_, i) => ({ platform: 'github', value: 'bob' + i })), ids: [] });
ok(r.status === 200, 'silver: 16 socials allowed');
ok((await put(bob, { handle: 'bob', displayName: 'Bob', links: [], ids: [] })).status === 400, 'silver: short name still refused');
setPlan('123456789012345678', 'gold');
await settle();
pj = await (await call('/api/profiles/alice_1')).json();
await settle();
ok(pj.plan === 'gold' && pj.accent === 'red' && pj.banner === 'hero' && typeof pj.views === 'number' && pj.pinned === false, 'gold: accent, banner and views turn on');
ok(pj.avatar?.startsWith('/api/avatars/1?v='), 'gold: avatar served through the site');
const img = await call('/api/avatars/1');
ok(img.status === 200 && img.headers.get('content-type') === 'image/png', 'avatar proxy returns the image');
ok(calls.some((u) => u === `https://cdn.discordapp.com/avatars/123456789012345678/${'a'.repeat(32)}.png?size=256`), 'avatar fetched from Discord CDN server-side');
r = await put(alice, { ...good, handle: 'ali' });
ok(r.status === 200 && (await r.json()).handle === 'ali', 'gold: 3-letter name allowed');
const wall = await (await call('/api/profiles-wall')).json();
ok(wall.members.length === 1 && wall.members[0].handle === 'ali' && wall.members[0].plan === 'gold', 'supporter wall lists gold, not silver/free');
setPlan('123456789012345678', 'champion');
pj = await (await call('/api/profiles/ali')).json();
await settle();
ok(pj.plan === 'champion' && pj.pinned === true, 'champion: pinned main link');
setPlan('123456789012345678', 'champion', 'canceled');
pj = await (await call('/api/profiles/ali')).json();
await settle();
ok(pj.plan === 'free' && pj.accent === 'green' && pj.handle === 'ali', 'lapsed plan: perks switch off, short name kept');
ok(sqlite.prepare("SELECT accent FROM profiles WHERE handle = 'ali'").get().accent === 'red', 'lapsed plan: chosen look kept for later');
ok(!JSON.stringify(pj.roles).includes('Gold'), 'tier role not duplicated as a badge');

// --- Losing the Member role hides the page ---
members['123456789012345678'].roles = ['100000000000000014'];
sqlite.exec("UPDATE profiles SET roles_at = 0 WHERE handle = 'ali'");
ok((await call('/api/profiles/ali')).status === 200, 'stale page still served once while roles refresh');
await settle();
ok((await call('/api/profiles/ali')).status === 404, 'after refresh: page hidden without Member role');
const aliceMe = await me(alice);
ok(aliceMe.profile.eligible === false && aliceMe.access.eligible === false, 'owner sees why the page is hidden');
ok((await put(alice, { ...good, handle: 'ali' })).status === 403, 'cannot edit without the role');
members['123456789012345678'].roles = [MEMBER];
await me(alice);
ok((await call('/api/profiles/ali')).status === 200, 'role regained: page back after the next check');

// --- Pages, moderation, delete ---
const page = await call('/u/ali');
ok(page.status === 200 && (await page.text()).includes('profile.js'), '/u/<name> serves the profile page');
ok((await call('/u/x')).status === 404, 'too-short /u/ path is not a profile page');
const hide = (body, token = 'admin-token') => call('/api/admin/profiles', { method: 'PUT', body: JSON.stringify(body), headers: { Authorization: 'Bearer ' + token } });
ok((await hide({ handle: 'ali', hidden: true }, 'wrong')).status === 401, 'hiding needs the admin token');
ok((await hide({ handle: 'ali', hidden: true })).status === 200 && (await call('/api/profiles/ali')).status === 404, 'admin hides a profile');
await hide({ handle: 'ali', hidden: false });
const del = await call('/api/profile', { method: 'DELETE', headers: { Cookie: alice, Origin: 'https://naser.trade' } });
ok(del.status === 204 && (await call('/api/profiles/ali')).status === 404, 'delete removes the page');
r = await put(alice, good);
ok((await r.json()).uid === 4, 'UIDs are never reused after delete');
await settle();
