// v25: site announcements -> NASER HQ Discord #announcements (owner-only @everyone, share-once).
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { createHmac } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
const worker = (await import('data:text/javascript;base64,' + Buffer.from(readFileSync(root + '/dist/server/index.js', 'utf8')).toString('base64'))).default;
const sqlite = new DatabaseSync(':memory:');
for (const f of ['0006_announcements', '0013_announcement_discord']) sqlite.exec(readFileSync(root + `/migrations/${f}.sql`, 'utf8'));
const mk = (sql, args = []) => ({
  bind: (...a) => mk(sql, a),
  first: async () => sqlite.prepare(sql).get(...args) ?? null,
  run: async () => { const r = sqlite.prepare(sql).run(...args); return { meta: { changes: Number(r.changes) } }; },
  all: async () => ({ results: sqlite.prepare(sql).all(...args) })
});
const OWNER = '123456789012345678';
const CHANNEL = '1576646755351662724';
const env = { DB: { prepare: (s) => mk(s) }, SITE_ORIGIN: 'https://naser.trade', SESSION_SECRET: 'sess', OWNER_DISCORD_IDS: OWNER,
  DISCORD_BOT_TOKEN: 'bot', DISCORD_GUILD_ID: '999999999999999999', ANNOUNCE_DISCORD_CHANNEL_ID: CHANNEL };
let discordStatus = 200;
const posts = [];
globalThis.fetch = async (url, init = {}) => {
  const u = String(url);
  if (u === `https://discord.com/api/v10/channels/${CHANNEL}/messages`) { posts.push(JSON.parse(init.body)); return new Response('{}', { status: discordStatus }); }
  return new Response('{}', { status: 404 });
};
let failed = 0;
const ok = (c, m) => { console.log(`${c ? 'ok' : 'FAIL'} ${m}`); if (!c) failed++; };
const b64u = (v) => Buffer.from(v).toString('base64url');
const cookie = (uid) => { const body = b64u(JSON.stringify({ uid, name: 'naser', exp: Date.now() + 1e6 })); return `naser_session=${body}.${createHmac('sha256', 'sess').update(body).digest('hex')}`; };
const call = (p, body) => worker.fetch(new Request('https://naser.trade' + p, { method: 'POST', body: JSON.stringify(body), headers: { Cookie: cookie(OWNER), Origin: 'https://naser.trade', 'Content-Type': 'application/json' } }), env, { waitUntil() {} });
const FOOT = 'Visit https://naser.trade\n© 2026 NASER® | Independent Digital Development';

// Post on the site + Discord, with @everyone (owner)
let r = await call('/api/staff/announcement', { message: '🛡️ Official NASER HQ Staff\n\n' + FOOT, discord: true, ping: true });
let d = await r.json();
ok(r.status === 200 && d.discord?.ok === true, 'site post also goes to Discord');
ok(posts[0]?.content.startsWith('@everyone\n🛡️ Official NASER HQ Staff') && posts[0].allowed_mentions.parse[0] === 'everyone', 'owner can ping @everyone');
ok(sqlite.prepare('SELECT discord_posted_at AS p FROM announcements').get().p > 0, 'announcement marked as on Discord');

// Share-latest refuses a second post of the same banner
r = await call('/api/staff/announcement/share', { ping: false });
ok(r.status === 409 && posts.length === 1, 'the same banner is never shared twice');

// Share-latest for a banner that is not on Discord yet; Discord refusing releases the claim
sqlite.prepare('UPDATE announcements SET discord_posted_at = 0').run();
discordStatus = 403;
r = await call('/api/staff/announcement/share', { ping: false });
d = await r.json();
ok(r.status === 502 && /Mention Everyone/.test(d.error) && sqlite.prepare('SELECT discord_posted_at AS p FROM announcements').get().p === 0, 'missing bot permission is explained and nothing is marked');
discordStatus = 200;
r = await call('/api/staff/announcement/share', { ping: false });
ok(r.status === 200 && posts.at(-1).allowed_mentions.parse.length === 0 && !posts.at(-1).content.startsWith('@everyone'), 'share without ping mentions nobody');

// No channel configured
const saved = env.ANNOUNCE_DISCORD_CHANNEL_ID; delete env.ANNOUNCE_DISCORD_CHANNEL_ID;
sqlite.prepare('UPDATE announcements SET discord_posted_at = 0').run();
r = await call('/api/staff/announcement/share', {});
ok(r.status === 502, 'no channel set: refuses cleanly');
env.ANNOUNCE_DISCORD_CHANNEL_ID = saved;
if (failed) process.exit(1);
