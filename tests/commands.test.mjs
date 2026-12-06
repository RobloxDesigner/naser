// Bot commands on Discord, Telegram, Facebook Messenger and X. Run after `node build.mjs`.
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { createHmac, generateKeyPairSync, sign } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
const src = readFileSync(root + '/dist/server/index.js', 'utf8');
const worker = (await import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'))).default;
const core = new Function(readFileSync(root + '/bot-commands.js', 'utf8') + '; return { parseBotCommand, fitBotText, runBotCommand, BOT_COMMANDS };')();

const sqlite = new DatabaseSync(':memory:');
for (const file of ['0001_memberships.sql', '0002_wallets.sql', '0003_profiles.sql', '0004_profile_perks.sql', '0005_profile_views.sql']) sqlite.exec(readFileSync(root + '/migrations/' + file, 'utf8'));
const mk = (sql, args = []) => ({
  bind: (...a) => mk(sql, a),
  first: async () => sqlite.prepare(sql).get(...args) ?? null,
  run: async () => ({ meta: { changes: sqlite.prepare(sql).run(...args).changes } }),
  all: async () => ({ results: sqlite.prepare(sql).all(...args) })
});
sqlite.prepare(`INSERT INTO profiles (uid, discord_id, handle, display_name, roles, created_at, updated_at) VALUES (1, '100000000000000001', 'naser', 'Naser', '[]', 0, 0)`).run();

const { publicKey, privateKey } = generateKeyPairSync('ed25519');
const env = {
  DB: { prepare: (s) => mk(s) }, SITE_ORIGIN: 'https://www.naser.trade',
  DISCORD_CLIENT_ID: '1', DISCORD_BOT_TOKEN: 'bot', DISCORD_GUILD_ID: '999999999999999999', SESSION_SECRET: 'sess',
  DISCORD_PUBLIC_KEY: Buffer.from(publicKey.export({ format: 'jwk' }).x, 'base64url').toString('hex'),
  TELEGRAM_WEBHOOK_SECRET: 'tg-secret', TELEGRAM_BOT_USERNAME: 'NaserBot',
  FACEBOOK_VERIFY_TOKEN: 'fb-verify', FACEBOOK_APP_SECRET: 'fb-app-secret', FACEBOOK_PAGE_TOKEN: 'fb-page',
  X_API_KEY: 'xk', X_API_SECRET: 'x-consumer-secret', X_ACCESS_TOKEN: 'xt', X_ACCESS_SECRET: 'xs'
};
const outgoing = [];
globalThis.fetch = async (url, init = {}) => {
  const u = String(url);
  if (u.includes('graph.facebook.com') || u.includes('api.x.com')) { outgoing.push({ url: u, init }); return Response.json({ ok: true }); }
  if (u.endsWith('/roles')) return Response.json([]);
  return new Response('{}', { status: 404 });
};
const ok = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok  ', m); };
const pending = [];
const call = async (path, init = {}, host = 'https://www.naser.trade') => {
  const res = await worker.fetch(new Request(host + path, init), env, { waitUntil: (p) => pending.push(p) });
  await Promise.all(pending.splice(0));
  return res;
};
const post = (path, body, headers = {}, host) => call(path, { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body), headers: { 'Content-Type': 'application/json', ...headers } }, host);

// ---- shared parser ----
ok(core.parseBotCommand('/help@NaserBot').target === 'NaserBot', 'parser keeps the @bot target');
ok(core.parseBotCommand('!links').name === 'links', 'parser accepts the Root ! prefix');
ok(core.parseBotCommand('hello there') === null, 'plain chatter is ignored where bare words are off');
ok(core.parseBotCommand('help', { bare: true }).name === 'help', 'bare words work where allowed');
ok(core.parseBotCommand('@devnaserhim @someone /socials', { stripMentions: true }).name === 'links', 'X mentions are stripped and aliases resolve');
ok(core.fitBotText('a'.repeat(600), 270).length <= 270, 'long text is cut to the platform limit');
const root_ = await core.runBotCommand('!help', { prefix: '!', site: 'https://www.naser.trade' });
ok(root_.text.includes('!profile <handle>') && root_.text.includes('Soon you will be able to use the Root and Discord bot from your browser'), 'Root help uses the ! prefix and shows the browser note');
ok(root_.text.includes('from your browser at\nhttps://www.naser.trade\nPublic info about this project:\nhttps://www.naser.trade\n'), 'help footer puts sentences and URLs on separate lines');
ok(/Project started \d+ days? ago\./.test(root_.text) || /Project started today\./.test(root_.text), 'help shows how long ago the project started');
const links = (await core.runBotCommand('/links', { site: 'https://www.naser.trade' })).text;
ok(!/youtube/i.test(links) && links.includes('twitch.tv/naserhim') && links.includes('it is not us'), 'links list only official accounts and the impersonation warning');

const roles = (await core.runBotCommand('/role', { site: 'https://www.naser.trade' })).text;
ok(roles.includes('Update your roles by signing in to Discord or Root via the bot. Soon.') && !roles.includes('@everyone'), '/roles explains how to update roles and never pings @everyone');

const trial = (await core.runBotCommand('/trial', { site: 'https://www.naser.trade' })).text;
ok(trial.includes('$100 Discord role free for 30 days') && trial.includes('subject to eligibility'), '/trial shows the free Discord role offer and its eligibility condition');

// ---- Telegram ----
const tg = (text, type = 'private', secret = 'tg-secret') => post('/api/bot/telegram', { message: { text, chat: { id: 123, type } } }, { 'X-Telegram-Bot-Api-Secret-Token': secret });
ok((await tg('/help', 'private', 'wrong')).status === 401, 'Telegram: wrong secret is refused');
let res = await (await tg('/help')).json();
ok(res.method === 'sendMessage' && res.chat_id === 123 && res.text.includes('/profile'), 'Telegram: /help is answered in the webhook response');
ok((await (await tg('/help@OtherBot', 'group')).json()).ok === true, 'Telegram: commands for another bot are ignored');
ok((await (await tg('/nonsense', 'group')).json()).method === undefined, 'Telegram: unknown commands are ignored in groups');
ok((await (await tg('/nonsense')).json()).text.includes('Unknown command'), 'Telegram: unknown commands get a hint in private chat');
ok((await (await tg('/profile naser')).json()).text.includes('/u/naser'), 'Telegram: /profile finds a public page');
ok((await (await tg('/profile nobody9')).json()).text.includes('No public page'), 'Telegram: /profile says when a page does not exist');
ok((await post('/api/bot/telegram', { message: { text: '/help', chat: { id: 5, type: 'private' } } }, { 'X-Telegram-Bot-Api-Secret-Token': 'tg-secret' }, 'https://naser.trade')).status === 200, 'Telegram: the bare domain is not redirected (a redirected POST is lost)');

// ---- Facebook Messenger ----
const fbSig = (raw) => 'sha256=' + createHmac('sha256', 'fb-app-secret').update(raw).digest('hex');
const fbEvent = (text, extra = {}) => JSON.stringify({ object: 'page', entry: [{ messaging: [{ sender: { id: '1234567890' }, message: { text, ...extra } }] }] });
res = await call('/api/bot/facebook?hub.mode=subscribe&hub.verify_token=fb-verify&hub.challenge=777');
ok(res.status === 200 && (await res.text()) === '777', 'Facebook: webhook verification returns the challenge');
ok((await call('/api/bot/facebook?hub.mode=subscribe&hub.verify_token=nope&hub.challenge=777')).status === 403, 'Facebook: wrong verify token is refused');
let raw = fbEvent('help');
ok((await post('/api/bot/facebook', raw, { 'X-Hub-Signature-256': 'sha256=' + '0'.repeat(64) })).status === 401, 'Facebook: bad signature is refused');
outgoing.length = 0;
res = await post('/api/bot/facebook', raw, { 'X-Hub-Signature-256': fbSig(raw) });
const sent = outgoing.find((o) => o.url.includes('graph.facebook.com'));
ok(res.status === 200 && sent && JSON.parse(sent.init.body).recipient.id === '1234567890' && JSON.parse(sent.init.body).message.text.includes('/site'), 'Facebook: a signed message gets a Messenger reply');
outgoing.length = 0;
raw = fbEvent('help', { is_echo: true });
await post('/api/bot/facebook', raw, { 'X-Hub-Signature-256': fbSig(raw) });
ok(outgoing.length === 0, 'Facebook: the page\'s own echoes are ignored');
raw = fbEvent('what time do you open');
await post('/api/bot/facebook', raw, { 'X-Hub-Signature-256': fbSig(raw) });
ok(outgoing.length === 0, 'Facebook: ordinary chat gets no automatic reply');

// ---- X ----
const xSig = (raw) => 'sha256=' + createHmac('sha256', 'x-consumer-secret').update(raw).digest('base64');
res = await call('/api/bot/x?crc_token=abc123');
ok((await res.json()).response_token === xSig('abc123'), 'X: CRC challenge is answered with the signed token');
const xPost = (text, extra = {}) => JSON.stringify({ for_user_id: '999', tweet_create_events: [{ id_str: '555', text, user: { id_str: '42' }, entities: { user_mentions: [{ id_str: '999' }] }, ...extra }] });
raw = xPost('@devnaserhim /links');
ok((await post('/api/bot/x', raw, { 'X-Twitter-Webhooks-Signature': 'sha256=bad' })).status === 401, 'X: bad signature is refused');
outgoing.length = 0;
await post('/api/bot/x', raw, { 'X-Twitter-Webhooks-Signature': xSig(raw) });
const tweet = outgoing.find((o) => o.url === 'https://api.x.com/2/tweets');
const tweetBody = tweet && JSON.parse(tweet.init.body);
ok(tweet && tweet.init.headers.Authorization.startsWith('OAuth ') && tweetBody.reply.in_reply_to_tweet_id === '555' && tweetBody.text.length <= 280, 'X: a mention with a command gets a short signed reply');
outgoing.length = 0;
raw = xPost('@devnaserhim hello there friend');
await post('/api/bot/x', raw, { 'X-Twitter-Webhooks-Signature': xSig(raw) });
ok(outgoing.length === 0, 'X: chatter and unknown commands get no reply');
raw = xPost('@devnaserhim /help', { user: { id_str: '999' } });
await post('/api/bot/x', raw, { 'X-Twitter-Webhooks-Signature': xSig(raw) });
raw = xPost('RT @devnaserhim /help', { retweeted_status: {} });
await post('/api/bot/x', raw, { 'X-Twitter-Webhooks-Signature': xSig(raw) });
ok(outgoing.length === 0, 'X: its own posts and reposts never trigger a reply (no loops)');

// ---- Discord slash commands ----
const dc = (data, signed = true) => {
  const raw = JSON.stringify({ type: 2, data, member: { user: { id: '200000000000000004', username: 'bob' } } });
  const ts = String(Date.now());
  const sig = signed ? sign(null, Buffer.from(ts + raw), privateKey).toString('hex') : '0'.repeat(128);
  return post('/api/discord/interactions', raw, { 'X-Signature-Ed25519': sig, 'X-Signature-Timestamp': ts });
};
ok((await dc({ name: 'help' }, false)).status === 401, 'Discord: an unsigned request is refused');
res = await (await dc({ name: 'help' })).json();
ok(res.type === 4 && res.data.content.includes('/profile') && res.data.flags === 4 && res.data.allowed_mentions.parse.length === 0, 'Discord: /help replies publicly with previews off and no pings');
res = await (await dc({ name: 'profile', options: [{ name: 'handle', value: 'naser' }] })).json();
ok(res.data.content.includes('/u/naser'), 'Discord: /profile handle:naser finds the page');
res = await (await dc({ name: 'staffapps' })).json();
ok(res.data.content === 'Staff only.' && res.data.flags === 64, 'Discord: /staffapps is still staff-only and private');
res = await (await dc({ name: 'bogus' })).json();
ok(res.data.content.includes('Unknown command'), 'Discord: unknown commands get a private hint');
for (const c of core.BOT_COMMANDS) ok(/^[-_a-z0-9]{1,32}$/.test(c.name) && c.about.length >= 1 && c.about.length <= 100, `Discord: /${c.name} meets the slash-command naming and 100-character description rules`);
