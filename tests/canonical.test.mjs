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
ok(r.status === 302 && r.headers.get('location') === 'https://www.naser.trade/guide', 'bare domain root redirects once to the guide');
r = await call('https://www.naser.trade/');
ok(r.status === 302 && r.headers.get('location') === 'https://www.naser.trade/guide', 'www root redirects once to the guide');

let hooked;
try { hooked = await call('https://naser.trade/api/stripe/webhook', { method: 'POST', body: '{}' }); } catch { hooked = null; }
ok(!hooked || hooked.status !== 308, 'Stripe webhook is never redirected');

const envBare = { SITE_ORIGIN: 'https://naser.trade' };
r = await worker.fetch(new Request('https://www.naser.trade/guide'), envBare, { waitUntil() {} });
ok(r.status === 308 && r.headers.get('location') === 'https://naser.trade/guide', 'bare canonical still redirects www back (old behaviour)');

// Alias domains (naser.com once it is bought): 308 to the canonical host, keep path and query, never touch the Stripe webhook.
const envAlias = { SITE_ORIGIN: 'https://www.naser.trade', ALIAS_HOSTS: 'naser.com, WWW.naser.com' };
const callAlias = (url, init = {}) => worker.fetch(new Request(url, init), envAlias, { waitUntil() {} });
r = await callAlias('https://naser.com/u/naser?ref=x');
ok(r.status === 308 && r.headers.get('location') === 'https://www.naser.trade/u/naser?ref=x', 'naser.com redirects to www.naser.trade with path and query');
r = await callAlias('https://www.naser.com/guide');
ok(r.status === 308 && r.headers.get('location') === 'https://www.naser.trade/guide', 'www.naser.com redirects to www.naser.trade');
let aliasHook;
try { aliasHook = await callAlias('https://naser.com/api/stripe/webhook', { method: 'POST', body: '{}' }); } catch { aliasHook = null; }
ok(!aliasHook || aliasHook.status !== 308, 'Stripe webhook on an alias host is never redirected');
let none;
try { none = await call('https://naser.com/guide'); } catch { none = null; }
ok(!none || none.status !== 308, 'without ALIAS_HOSTS, naser.com is not redirected (behaviour unchanged)');

for (const [path, method] of [["/u/UID/1", "GET"], ["/u/uid/1/", "HEAD"], ["/u/UID/1?ref=ignored", "GET"]]) {
  r = await call("https://www.naser.trade" + path, { method });
  ok(r.status === 302 && r.headers.get("location") === "/u/naser", method + " legacy UID 1 uses the canonical profile");
}
r = await call("https://www.naser.trade/u/UID/1", { method: "POST" });
ok(r.status === 405 && r.headers.get("allow") === "GET, HEAD", "UID alias is read-only");
r = await call("https://www.naser.trade/u/UID/2");
ok(r.status === 404, "other UID paths are not aliased to the owner");
r = await call("https://www.naser.trade/support");
const support = await r.text();
ok(r.status === 200 && support.includes('href="/guide#support"') && support.includes("Do not DM personal accounts"), "support directs users to official tickets first");

if (failed) process.exit(1);
