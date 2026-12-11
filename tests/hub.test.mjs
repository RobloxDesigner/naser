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
let page = await r.text();
ok(r.status === 200 && /<meta name="robots" content="index, follow">/.test(page) && !/noindex/.test(page), 'front page is the directory and is indexable');
ok(/<link rel="canonical" href="https:\/\/www\.naser\.trade\/">/.test(page), 'front page canonical is the site root');
ok(page.includes('Newport News') && page.includes('name="q"') && page.includes('$19') && !page.includes('id="membership"') && !page.includes('$100/month'), 'front page is the Newport News directory, not the membership plan');
ok(page.includes('/azure-hub.js?v='), 'directory loads its script');
r = await call('/u/naser'); page = await r.text();
ok(r.status === 200 && !page.includes('id="membership"'), '/u/naser no longer sells a membership');
r = await call('/home');
ok(r.status === 302 && r.headers.get('location') === '/', 'old full site redirects to the directory');
r = await call('/', 'naser.trade');
ok(r.status === 308 && r.headers.get('location') === 'https://www.naser.trade/', 'bare domain goes to the hub');
let threw = false;
try { await worker.scheduled({ cron: '*/5 * * * *' }, env, { waitUntil: (p) => p.catch(() => { threw = true; }) }); } catch { threw = true; }
ok(!threw, 'monitor cron runs without crashing when the database is missing');
r = await call('/api/stripe/webhook', 'www.naser.trade', { method: 'POST', body: '{}' });
ok(r.status === 400 || r.status === 503, 'webhook still rejects unsigned requests');
if (failed) process.exit(1);