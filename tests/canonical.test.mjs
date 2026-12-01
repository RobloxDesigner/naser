import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
const src = readFileSync(root + '/dist/server/index.js', 'utf8');
const worker = (await import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'))).default;
let failed = 0;
const ok = (cond, name) => { console.log(`${cond ? 'ok' : 'FAIL'} ${name}`); if (!cond) failed++; };
const env = { SITE_ORIGIN: 'https://www.naser.trade' };
const call = (url, init = {}) => worker.fetch(new Request(url, init), env, { waitUntil() {} });

let r = await call('https://naser.trade/u/alice?x=1');
ok(r.status === 308 && r.headers.get('location') === 'https://www.naser.trade/u/alice?x=1', 'bare domain redirects to www with path and query');

r = await call('https://naser.trade/');
ok(r.status === 308 && r.headers.get('location') === 'https://www.naser.trade/', 'bare domain home redirects to www');

let hooked;
try { hooked = await call('https://naser.trade/api/stripe/webhook', { method: 'POST', body: '{}' }); } catch { hooked = null; }
ok(!hooked || hooked.status !== 308, 'Stripe webhook is never redirected');

const envBare = { SITE_ORIGIN: 'https://naser.trade' };
r = await worker.fetch(new Request('https://www.naser.trade/guide'), envBare, { waitUntil() {} });
ok(r.status === 308 && r.headers.get('location') === 'https://naser.trade/guide', 'bare canonical still redirects www back (old behaviour)');

if (failed) process.exit(1);
