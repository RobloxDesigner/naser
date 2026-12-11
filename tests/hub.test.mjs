import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
const src = readFileSync(root + '/dist/server/index.js', 'utf8');
const worker = (await import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'))).default;
let failed = 0;
const ok = (cond, name) => { console.log(`${cond ? 'ok' : 'FAIL'} ${name}`); if (!cond) failed++; };
const env = { SITE_ORIGIN: 'https://www.naser.trade' };
const call = (path, host = 'www.naser.trade', init = {}) => worker.fetch(new Request(`https://${host}${path}`, init), env, { waitUntil() {} });

let r = await call('/');
ok(r.status === 302 && r.headers.get('location') === 'https://www.naser.trade/guide', 'root redirects once to the guide');
r = await call('/u/naser'); let page = await r.text();
ok(r.status === 200 && page.includes('id="membership"') && page.includes('Paid checkout is closed') && page.includes('id="member-manage"') && !/Subscribe/.test(page), 'hub keeps membership and does not offer a subscribe button');
ok(page.includes('/profile.js?v='), 'hub loads the profile script');
ok(r.status === 200 && page.includes('id="membership"'), '/u/naser serves the hub');
r = await call('/home'); page = await r.text();
ok(r.status === 200 && page.includes('Welcome to Naser Services'), 'full site lives at /home');
const external = [...page.matchAll(/<a\b[^>]*href="(https?:\/\/[^"]+)"/g)].map((m) => m[1]).filter((u) => !/^https?:\/\/(www\.)?naser\.trade(\/|$)/.test(u));
const officialFallbacks = new Set(["https://discord.gg/6q2w4ks72c","https://t.me/naserhim","https://x.com/devnaserhim","https://www.tiktok.com/@naser.him","https://www.instagram.com/757meeladfazlee","https://www.facebook.com/profile.php?id=61584451554254","https://fomo.family/profile/devnaserhim","https://www.twitch.tv/naserhim","https://www.youtube.com/@DevNaser"]);
ok(external.every((u) => officialFallbacks.has(u) || /^https:\/\/(dexscreener\.com\/|powercabtaxi\.com(\/|$))/.test(u)), '/home outbound links use approved official destinations');
r = await call('/', 'naser.trade');
ok(r.status === 302 && r.headers.get('location') === 'https://www.naser.trade/guide', 'bare domain root redirects once to the guide');
let threw = false;
try { await worker.scheduled({ cron: '*/5 * * * *' }, env, { waitUntil: (p) => p.catch(() => { threw = true; }) }); } catch { threw = true; }
ok(!threw, 'monitor cron runs without crashing when the database is missing');
r = await call('/api/stripe/webhook', 'www.naser.trade', { method: 'POST', body: '{}' });
ok(r.status === 400 || r.status === 503, 'webhook still rejects unsigned requests');
if (failed) process.exit(1);