import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
const src = readFileSync(root + '/dist/server/index.js', 'utf8');
const worker = (await import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'))).default;
let failed = 0;
const ok = (cond, name) => { console.log(`${cond ? 'ok' : 'FAIL'} ${name}`); if (!cond) failed++; };
const env = { SITE_ORIGIN: 'https://www.naser.trade' };
const call = (path, host = 'www.naser.trade', init = {}) => worker.fetch(new Request(`https://${host}${path}`, init), env, { waitUntil() {} });

let r = await call('/verify');
ok(r.status === 302 && r.headers.get('location') === '/', '/verify is taken down');
r = await call('/verify', 'www.naser.trade', { method: 'POST', body: '{}' });
ok(r.status === 405, '/verify is read-only');
const page = await (await call('/')).text();
ok(page.includes('Newport News') && !/mailto:/.test(page) && page.includes('security@naser.trade'), 'directory names Newport News and the security contact without a mailto link');
r = await call('/', 'naser.trade');
ok(r.status === 308, 'bare domain still redirects');
if (failed) process.exit(1);
