// Staff control: hierarchy, re-auth, rate limit, audit log, slash commands, feature opt-in, bot settings.
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { createHmac, generateKeyPairSync, sign } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { standingOf, canActOn, canAssignRole } from '../staff-control.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const worker = (await import('data:text/javascript;base64,' + Buffer.from(readFileSync(root + '/dist/server/index.js', 'utf8')).toString('base64'))).default;
const sqlite = new DatabaseSync(':memory:');
for (const file of ['0003_profiles.sql', '0004_profile_perks.sql', '0015_community.sql', '0016_staff_control.sql']) sqlite.exec(readFileSync(root + '/migrations/' + file, 'utf8'));
const mk = (sql, args = []) => ({
  bind: (...a) => mk(sql, a),
  first: async () => sqlite.prepare(sql).get(...args) ?? null,
  run: async () => ({ meta: { changes: sqlite.prepare(sql).run(...args).changes } }),
  all: async () => ({ results: sqlite.prepare(sql).all(...args) })
});
const MEMBER = '500000000000000005', STAFF = '100000000000000016', ADMIN = '100000000000000019', LOW = '100000000000000020';
const OWNER = '100000000000000001', SAM = '200000000000000002', ADA = '200000000000000003', BOB = '200000000000000004';
const { publicKey, privateKey } = generateKeyPairSync('ed25519');
const env = {
  DB: { prepare: (s) => mk(s) }, SITE_ORIGIN: 'https://naser.trade',
  DISCORD_BOT_TOKEN: 'bot', DISCORD_GUILD_ID: '999999999999999999', SESSION_SECRET: 'sess',
  DISCORD_PUBLIC_KEY: Buffer.from(publicKey.export({ format: 'jwk' }).x, 'base64url').toString('hex'),
  OWNER_DISCORD_IDS: OWNER
};
const guildRoles = [
  { id: '999999999999999999', name: '@everyone', position: 0 },
  { id: LOW, name: 'Verified', position: 2 },
  { id: MEMBER, name: 'Member', position: 3 },
  { id: STAFF, name: 'Staff', position: 7 },
  { id: ADMIN, name: 'Admin', position: 8, permissions: '8' }
];
const members = { [OWNER]: [MEMBER], [SAM]: [MEMBER, STAFF], [ADA]: [MEMBER, ADMIN], [BOB]: [MEMBER] };
const discordCalls = [];
globalThis.fetch = async (url, init = {}) => {
  const u = String(url);
  discordCalls.push(`${init.method || 'GET'} ${u}`);
  if (u.endsWith('/roles')) return Response.json(guildRoles);
  if (u.endsWith('/users/@me')) return Response.json({ username: 'NASER', id: '111' });
  const member = u.match(/\/members\/(\d+)$/);
  if (member && (init.method || 'GET') === 'GET') return members[member[1]] ? Response.json({ roles: members[member[1]], user: { id: member[1] } }) : new Response('{}', { status: 404 });
  if (init.method === 'DELETE' || init.method === 'PUT' || init.method === 'PATCH') return new Response(null, { status: 204 });
  return new Response('no', { status: 404 });
};
const ok = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok  ', m); };
const call = (path, init = {}) => worker.fetch(new Request('https://naser.trade' + path, init), env, { waitUntil() {} });
const cookie = (uid, name) => { const body = Buffer.from(JSON.stringify({ uid, name, exp: Date.now() + 86400000 })).toString('base64url'); return `naser_session=${body}.${createHmac('sha256', 'sess').update(body).digest('hex')}`; };
const step = (uid) => { const body = Buffer.from(JSON.stringify({ uid, mfa: true, exp: Date.now() + 600000 })).toString('base64url'); return `naser_stepup=${body}.${createHmac('sha256', 'sess').update(body).digest('hex')}`; };
const owner = cookie(OWNER, 'naser'), sam = cookie(SAM, 'sam'), ada = cookie(ADA, 'ada'), bob = cookie(BOB, 'bob');
const post = (who, body, extra = '') => call('/api/staff/control', { method: 'POST', body: JSON.stringify(body), headers: { Cookie: [who, extra].filter(Boolean).join('; '), Origin: 'https://naser.trade', 'Content-Type': 'application/json' } });
sqlite.prepare("INSERT INTO profiles (discord_id, handle, display_name, created_at, updated_at) VALUES (?,?,?,?,?)").run(OWNER, 'naser', 'Naser', 1, 1);
sqlite.prepare("INSERT INTO profiles (discord_id, handle, display_name, created_at, updated_at) VALUES (?,?,?,?,?)").run(SAM, 'sam', 'Sam', 1, 1);
sqlite.prepare("INSERT INTO profiles (discord_id, handle, display_name, created_at, updated_at) VALUES (?,?,?,?,?)").run(ADA, 'ada', 'Ada', 1, 1);
sqlite.prepare("INSERT INTO profiles (discord_id, handle, display_name, created_at, updated_at) VALUES (?,?,?,?,?)").run(BOB, 'bobby', 'Bobby', 1, 1);

const ownerStanding = standingOf(guildRoles, [MEMBER], true);
const staffStanding = standingOf(guildRoles, [MEMBER, STAFF], false);
const adminStanding = standingOf(guildRoles, [MEMBER, ADMIN], false);
const memberStanding = standingOf(guildRoles, [MEMBER], false);
ok(ownerStanding.level === 'owner' && ownerStanding.position > adminStanding.position, 'owner outranks admin');
ok(adminStanding.level === 'admin' && adminStanding.position > staffStanding.position, 'admin outranks staff');
ok(staffStanding.level === 'staff' && !canActOn(staffStanding, adminStanding) && !canActOn(staffStanding, staffStanding), 'staff cannot act on an equal or higher role');
ok(canActOn(staffStanding, memberStanding) && canAssignRole(staffStanding, guildRoles.find((r) => r.id === LOW)) && !canAssignRole(staffStanding, guildRoles.find((r) => r.id === ADMIN)), 'staff can manage only lower roles');

ok((await post(bob, { action: 'kick', handle: 'bobby' })).status === 403, 'a member is refused');
ok((await post(sam, { action: 'timeout', handle: 'bobby', minutes: 10 })).status === 403, 'timeout needs a fresh sign-in');
ok((await post(sam, { action: 'kick', handle: 'ada' }, step(SAM))).status === 403, 'staff cannot kick an admin');
const timed = await post(sam, { action: 'timeout', handle: 'bobby', minutes: 10 }, step(SAM));
ok(timed.status === 200 && discordCalls.some((line) => line.startsWith('PATCH ') && line.includes(BOB)), 'staff can timeout a member after re-auth');
ok((await post(sam, { action: 'role-add', handle: 'bobby', role: 'Admin' }, step(SAM))).status === 403, 'staff cannot grant a higher role');
ok((await post(sam, { action: 'role-add', handle: 'bobby', role: 'Verified' }, step(SAM))).status === 200, 'staff can grant a lower role');
ok((await post(sam, { action: 'bot-status', status: 'Lobby is open' })).status === 200, 'bot status is saved without the token');
ok(sqlite.prepare("SELECT value FROM bot_settings WHERE key = 'status'").get().value === 'Lobby is open', 'status is in the database, not a secret');
ok((await post(sam, { action: 'bot-commands', disabled: ['ads'] })).status === 200, 'a command can be turned off');
sqlite.prepare("INSERT INTO community_prefs (discord_id, discover, spotlight, updated_at) VALUES (?,?,?,?)").run(BOB, 0, 1, 1);
ok((await post(sam, { action: 'spotlight', handle: 'bobby' })).status === 200, 'spotlight pin requires the opt-in');
ok((await post(sam, { action: 'spotlight', handle: 'sam' })).status === 404, 'a page that opted out cannot be pinned');

const staffView = await (await call('/api/staff/control', { headers: { Cookie: sam } })).json();
ok(staffView.level === 'staff' && staffView.audit == null && staffView.bot.configured === true && staffView.bot.username === 'NASER' && !JSON.stringify(staffView).includes('bot-token'), 'staff see controls and not the audit log or the token');
const ownerView = await (await call('/api/staff/control', { headers: { Cookie: owner } })).json();
ok(ownerView.level === 'owner' && ownerView.audit.some((row) => row.action === 'timeout' && row.target === 'bobby'), 'the owner sees the append-only audit log');
ok(!(await call('/api/staff/audit', { method: 'DELETE', headers: { Cookie: owner } })).ok, 'there is no route that deletes the audit log');

const prefs = await call('/api/community/prefs', { method: 'POST', headers: { Cookie: bob, Origin: 'https://naser.trade', 'Content-Type': 'application/json' }, body: JSON.stringify({ discover: true, spotlight: false }) });
ok(prefs.status === 200 && sqlite.prepare("SELECT discover, spotlight FROM community_prefs WHERE discord_id = ?").get(BOB).discover === 1, 'a member can opt in to Visit a member');

for (let i = 0; i < 8; i++) await post(ada, { action: 'timeout', handle: 'bobby', minutes: 10 }, step(ADA));
ok((await post(ada, { action: 'kick', handle: 'bobby' }, step(ADA))).status === 429, 'destructive actions are rate limited');

const raw = JSON.stringify({ type: 2, data: { name: 'staffkick', options: [{ name: 'user', value: OWNER }] }, member: { user: { id: SAM, username: 'sam' } } });
const ts = String(Date.now());
const sig = sign(null, Buffer.from(ts + raw), privateKey).toString('hex');
const slash = await (await call('/api/discord/interactions', { method: 'POST', body: raw, headers: { 'X-Signature-Ed25519': sig, 'X-Signature-Timestamp': ts } })).json();
ok(/equal or higher/.test(slash.data.content) && slash.data.flags === 64, 'slash /staffkick uses the same hierarchy check');
const rawOwner = JSON.stringify({ type: 2, data: { name: 'staffkick', options: [{ name: 'user', value: BOB }] }, member: { user: { id: OWNER, username: 'naser' } } });
const ts2 = String(Date.now());
const sig2 = sign(null, Buffer.from(ts2 + rawOwner), privateKey).toString('hex');
const kicked = await (await call('/api/discord/interactions', { method: 'POST', body: rawOwner, headers: { 'X-Signature-Ed25519': sig2, 'X-Signature-Timestamp': ts2 } })).json();
ok(kicked.data.content === 'Done.' && discordCalls.some((line) => line.startsWith('DELETE ') && line.includes('/members/' + BOB)), 'slash /staffkick from the owner kicks a lower member');
