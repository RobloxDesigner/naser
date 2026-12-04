// Local preview of the built Worker with an in-memory database and a fake Discord.
// PLACEHOLDER_BUILD=1 node build.mjs && node tests/dev-server.mjs   → http://localhost:8787
// Sign in as a test user:  /dev/login?as=free | silver | gold | champion | norole | outside
// Nothing here talks to the real Discord or Stripe.
import { createServer } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { createHmac } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
const worker = (await import('data:text/javascript;base64,' + Buffer.from(readFileSync(root + '/dist/server/index.js', 'utf8')).toString('base64'))).default;
const sqlite = new DatabaseSync(':memory:');
for (const f of ['0000_public_feed.sql', '0001_memberships.sql', '0002_wallets.sql', '0003_profiles.sql', '0004_profile_perks.sql', '0005_profile_views.sql',
  '0006_announcements.sql', '0007_profile_activity.sql', '0008_profits.sql', '0009_staff_applications.sql', '0010_naser_uid_1.sql', '0011_member_ledger_views.sql', '0012_referrals.sql', '0013_announcement_discord.sql', '0014_reports_media.sql', '0015_community.sql', '0016_staff_control.sql']) sqlite.exec(readFileSync(root + '/migrations/' + f, 'utf8'));
// Sample announcements so the v4 Updates hub has something to show locally.
for (const [ago, body] of [[2 * 86400000, 'Welcome to NASER HQ. Profiles are live at https://naser.trade'], [3600000, 'v4 is here: Updates, the launch task list and every plan, linked to the guide.']]) {
  sqlite.prepare('INSERT INTO announcements (id, body, author_id, author_name, created_at) VALUES (?, ?, ?, ?, ?)')
    .run(crypto.randomUUID(), `${body}\n\nVisit https://naser.trade\n© 2026 NASER® | Independent Digital Development`, '300000000000000001', 'naser', Date.now() - ago);
}
const mk = (sql, args = []) => ({
  bind: (...a) => mk(sql, a),
  first: async () => sqlite.prepare(sql).get(...args) ?? null,
  run: async () => ({ meta: { changes: sqlite.prepare(sql).run(...args).changes } }),
  all: async () => ({ results: sqlite.prepare(sql).all(...args) })
});
const PORT = Number(process.env.PORT) || 8787, origin = `http://localhost:${PORT}`;
const MEMBER = '500000000000000005';
const env = {
  DB: { prepare: (s) => mk(s), batch: async (list) => Promise.all(list.map((s) => s.all())) }, SITE_ORIGIN: origin,
  ASSETS: { fetch: async (req) => { const p = new URL(req.url).pathname.replace(/^\/+/, ""); const types = { css: "text/css", js: "text/javascript", png: "image/png", jpg: "image/jpeg", pdf: "application/pdf", txt: "text/plain", xml: "application/xml" };
    try { if (!/^[\w.-]+$/.test(p)) throw 0; return new Response(readFileSync(root + "/dist/public/" + p), { headers: { "Content-Type": types[p.split(".").pop()] || "application/octet-stream" } }); } catch { return new Response("Not found", { status: 404 }); } } },
  DISCORD_CLIENT_ID: 'dev', DISCORD_CLIENT_SECRET: 'dev', DISCORD_BOT_TOKEN: 'dev', DISCORD_GUILD_ID: '999999999999999999',
  DISCORD_CLIENT_ID: 'dev', DISCORD_CLIENT_SECRET: 'dev', DISCORD_BOT_TOKEN: 'dev', DISCORD_GUILD_ID: '999999999999999999',
  SESSION_SECRET: 'dev-session', STRIPE_SECRET_KEY: 'dev', STRIPE_WEBHOOK_SECRET: 'dev', PROFILE_REQUIRED_ROLE: MEMBER,
  OWNER_DISCORD_ID: '300000000000000001' // the "naser" test user, so the reserved name can be edited here
};

// Fake NASER HQ roles, matching the real server (highest first). Admin has the Administrator permission.
const R = { owner: '100000000000000010', bots: '100000000000000017', dot: '100000000000000018', special: '100000000000000011',
  admin: '100000000000000019', staff: '100000000000000016', b100: '100000000000000012', b10: '100000000000000015',
  partner: '100000000000000013', verified: '100000000000000014' };
const guildRoles = [
  { id: R.owner, name: 'Owner', position: 12, color: 0xf1c40f, hoist: true },
  { id: R.bots, name: 'Bots', position: 11, color: 0xa84300, hoist: true },
  { id: R.dot, name: '.', position: 10, color: 0xc7c7c7, hoist: false },
  { id: R.special, name: 'Special', position: 9, color: 0x2ecc71, hoist: true },
  { id: R.admin, name: 'Admin', position: 8, color: 0x0d0d0d, hoist: false, permissions: '8' },
  { id: R.staff, name: 'Staff', position: 7, color: 0x71368a, hoist: true },
  { id: R.b100, name: 'Booster 100$', position: 6, color: 0xe74c3c, hoist: true },
  { id: R.b10, name: 'Booster 10$', position: 5, color: 0xf47fa4, hoist: true },
  { id: R.partner, name: 'Partner', position: 4, color: 0x00ff22, hoist: true },
  { id: MEMBER, name: 'Member', position: 3, color: 0x206694, hoist: true },
  { id: R.verified, name: 'Verified', position: 2, color: 0xc7c7c7, hoist: false }
];
const users = {
  naser: { id: '300000000000000001', roles: Object.values(R).concat(MEMBER), avatar: 'b'.repeat(32), plan: 'champion' },
  staff: { id: '300000000000000002', roles: [R.staff, MEMBER, R.verified], avatar: 'c'.repeat(32) },
  free: { id: '123456789012345678', roles: [MEMBER, R.b10, R.verified], avatar: 'c'.repeat(32) },
  silver: { id: '123456789012345679', roles: [MEMBER, R.verified], avatar: 'c'.repeat(32), plan: 'silver' },
  gold: { id: '123456789012345680', roles: [MEMBER, R.partner, R.verified], avatar: 'c'.repeat(32), plan: 'gold' },
  champion: { id: '123456789012345681', roles: [MEMBER, R.special, R.verified], avatar: 'c'.repeat(32), plan: 'champion' },
  norole: { id: '123456789012345682', roles: [R.verified], avatar: null },
  outside: { id: '123456789012345683', roles: null, avatar: null }
};
const byId = Object.fromEntries(Object.values(users).map((u) => [u.id, u]));
const heroBytes = readFileSync(root + '/hero.jpg');
const realFetch = globalThis.fetch;
globalThis.fetch = async (url, init) => {
  const u = String(url);
  if (u.endsWith('/guilds/999999999999999999/roles')) return Response.json(guildRoles);
  const m = u.match(/\/guilds\/\d+\/members\/(\d+)$/);
  if (m) { const user = byId[m[1]]; return user?.roles ? Response.json({ roles: user.roles, user: { id: m[1], avatar: user.avatar } }) : new Response('{}', { status: 404 }); }
  if (u.startsWith('https://cdn.discordapp.com/avatars/')) return new Response(heroBytes, { headers: { 'Content-Type': 'image/jpeg' } });
  if (u.includes('discord.com') || u.includes('stripe.com')) return new Response('offline in preview', { status: 503 });
  return realFetch(url, init);
};
const setPlan = (discordId, tier) => sqlite.prepare(`INSERT OR REPLACE INTO memberships
  (discord_id, tier, status, stripe_customer_id, stripe_subscription_id, current_period_end, trial_used, updated_at)
  VALUES (?, ?, 'active', 'cus_dev', 'sub_dev', ?, 0, 0)`).run(discordId, tier, Date.now() + 30 * 86400000);
for (const user of Object.values(users)) if (user.plan) setPlan(user.id, user.plan);

const now = Date.now();
sqlite.prepare(`INSERT INTO profiles (discord_id, handle, display_name, bio, links, ids, accent, banner, avatar, roles, roles_at, views, created_at, updated_at)
  VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(
  users.naser.id, 'naser', 'Naser', 'Developer & Trader · Technology, Software, Crypto.\nBuilding in public from Newport News, Virginia.',
  JSON.stringify([{ platform: 'website', value: 'https://naser.trade' }, { platform: 'x', value: 'devnaserhim' }, { platform: 'tiktok', value: 'naser.him' },
    { platform: 'instagram', value: 'dev.naser' }, { platform: 'twitch', value: 'devnaser' }, { platform: 'youtube', value: 'DevNaser' },
    { platform: 'telegram', value: 'naserhim' }, { platform: 'discord', value: 'dev.naser' }]),
  JSON.stringify([]),
  'green', 'hero', users.naser.avatar,
  '[]', 0, 1284, now, now);
sqlite.prepare(`INSERT INTO profiles (discord_id, handle, display_name, bio, created_at, updated_at) VALUES (?,?,?,?,?,?)`).run(
  users.free.id, 'ava', 'Ava', 'Cheering people on and sharing pages.', now, now);
sqlite.prepare(`INSERT INTO profiles (discord_id, handle, display_name, bio, created_at, updated_at) VALUES (?,?,?,?,?,?)`).run(
  users.staff.id, 'mod', 'Mod', 'NASER HQ staff page.', now, now);
sqlite.prepare('INSERT INTO community_prefs (discord_id, discover, spotlight, updated_at) VALUES (?,?,?,?)').run(users.naser.id, 1, 1, now);
sqlite.prepare('INSERT INTO community_prefs (discord_id, discover, spotlight, updated_at) VALUES (?,?,?,?)').run(users.free.id, 1, 0, now);
sqlite.prepare('INSERT INTO community_messages (discord_id, handle, display_name, body, created_at) VALUES (?,?,?,?,?)').run(
  users.naser.id, 'naser', 'Naser', 'Welcome to the lobby. Be kind, no links, and no private messages.', now - 60000);
sqlite.prepare('INSERT INTO community_messages (discord_id, handle, display_name, body, created_at) VALUES (?,?,?,?,?)').run(
  users.free.id, 'ava', 'Ava', 'Just stopped by to hype the spotlight page.', now - 20000);
sqlite.prepare('INSERT INTO community_kudos (from_id, to_id, note, created_at) VALUES (?,?,?,?)').run(users.free.id, users.naser.id, 'Thanks for building this.', now - 10000);
sqlite.prepare('INSERT INTO community_polls (question, options, created_by, created_at, ends_at) VALUES (?,?,?,?,?)').run(
  'What should we hype next?', JSON.stringify(['Member pages', 'A community night', 'New guides']), users.naser.id, now, now + 1800000);
sqlite.prepare('INSERT INTO community_bursts (kind, discord_id, created_at) VALUES (?,?,?)').run('confetti', users.free.id, now - 5000);
sqlite.prepare('INSERT INTO community_presence (token, discord_id, seen_at) VALUES (?,?,?)').run('a'.repeat(16), users.naser.id, now);
sqlite.prepare('INSERT INTO community_presence (token, discord_id, seen_at) VALUES (?,?,?)').run('b'.repeat(16), users.free.id, now);

const cookie = (user) => {
  // Same staff hint the real sign-in sets: Owner, Admin and Staff roles (the dashboard re-checks live).
  const staff = (user.roles || []).some((id) => [R.owner, R.admin, R.staff].includes(id));
  const body = Buffer.from(JSON.stringify({ uid: user.id, name: Object.keys(users).find((k) => users[k] === user), staff, exp: Date.now() + 86400000 })).toString('base64url');
  return `naser_session=${body}.${createHmac('sha256', env.SESSION_SECRET).update(body).digest('hex')}; Path=/; HttpOnly; SameSite=Lax`;
};
createServer(async (req, res) => {
  const url = new URL(req.url, origin);
  if (url.pathname === '/dev/login') {
    const user = users[url.searchParams.get('as') || 'free'] || users.free;
    res.writeHead(302, { 'Set-Cookie': cookie(user), Location: url.searchParams.get('to') || '/#profile' });
    return res.end();
  }
  const chunks = []; for await (const c of req) chunks.push(c);
  const request = new Request(origin + req.url, { method: req.method, headers: req.headers, body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks) });
  const pending = [];
  const response = await worker.fetch(request, env, { waitUntil: (p) => pending.push(p) });
  const headers = Object.fromEntries(response.headers);
  delete headers['strict-transport-security'];
  res.writeHead(response.status, headers);
  res.end(Buffer.from(await response.arrayBuffer()));
  await Promise.allSettled(pending);
}).on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(`Port ${PORT} is already in use, so the preview is probably already running: open http://localhost:${PORT}`);
    console.error("To run a second copy, pick another port, e.g. in PowerShell:  $env:PORT=8788; node --no-warnings tests/dev-server.mjs");
    process.exit(1);
  }
  throw error;
}).listen(PORT, async () => {
  // Build Naser's badges from the fake Discord once at startup (the same refresh production runs).
  await realFetch(`${origin}/api/profiles/naser`).catch(() => {});
  console.log(`Preview on ${origin}  (sign in: ${origin}/dev/login?as=naser|staff|free|silver|gold|champion|norole|outside)`);
});
