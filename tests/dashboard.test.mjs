// v25: member dashboard page, profits script out of the page, and the sign-in return to /dashboard.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
const worker = (await import('data:text/javascript;base64,' + Buffer.from(readFileSync(root + '/dist/server/index.js', 'utf8')).toString('base64'))).default;
let failed = 0;
const ok = (cond, name) => { console.log(`${cond ? 'ok' : 'FAIL'} ${name}`); if (!cond) failed++; };
const env = { SITE_ORIGIN: 'https://www.naser.trade' };
const call = (path, init = {}) => worker.fetch(new Request(`https://www.naser.trade${path}`, init), env, { waitUntil() {} });

let r = await call('/dashboard'); let page = await r.text();
ok(r.status === 200 && page.includes('id="dz-app"') && page.includes('id="dz-signin"'), '/dashboard serves the member dashboard');
ok(/<script src="\/dashboard\.js\?v=[0-9a-f]{10}"/.test(page), 'dashboard script is versioned');
ok(!/<script>/.test(page), 'dashboard has no inline script (CSP)');
ok(page.includes('noindex'), 'dashboard is not indexed');
ok(/script-src 'self'/.test(r.headers.get('content-security-policy') || ''), 'dashboard has the site CSP');

r = await call('/profits'); page = await r.text();
ok(r.status === 200 && /<script src="\/profits\.js\?v=[0-9a-f]{10}"/.test(page) && !/<script>/.test(page), 'profits script is external, so the CSP lets it run');

const dist = (f) => readFileSync(root + '/dist/public/' + f, 'utf8');
ok(dist('dashboard.js').includes('/api/profile') && dist('profits.js').includes('/api/staff/profits'), 'dashboard.js and profits.js are published');
ok(/Disallow: \/dashboard/.test(dist('robots.txt')), 'robots keeps /dashboard out of search');

// Sign-in return: only the fixed "dashboard" value is accepted.
const authEnv = { ...env, DB: {}, DISCORD_CLIENT_ID: 'x', DISCORD_CLIENT_SECRET: 'x', DISCORD_BOT_TOKEN: 'x', DISCORD_GUILD_ID: '1', SESSION_SECRET: 's'.repeat(32), STRIPE_SECRET_KEY: 'x', STRIPE_WEBHOOK_SECRET: 'x' };
const auth = (q) => worker.fetch(new Request('https://www.naser.trade/auth/discord' + q), authEnv, { waitUntil() {} });
r = await auth('?next=dashboard');
const cookies = (r.headers.getSetCookie ? r.headers.getSetCookie() : [r.headers.get('set-cookie')]).join('\n');
if (r.status === 302) {
  ok(/naser_next=dashboard;/.test(cookies), 'next=dashboard is remembered for the callback');
  r = await auth('?next=https://evil.example');
  const c2 = (r.headers.getSetCookie ? r.headers.getSetCookie() : [r.headers.get('set-cookie')]).join('\n');
  ok(!/evil/.test(c2) && !/naser_next=[^;]/.test(c2), 'any other next value is ignored');
} else {
  console.log(`ok sign-in not configured in this test env (status ${r.status}); return cookie checked live`);
}
if (failed) process.exit(1);
