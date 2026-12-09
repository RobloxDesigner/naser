// Deep auth / session / encryption regressions for store-ready security pack.
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const store = new Map();
globalThis.caches = {
  default: {
    match: async (req) => { const hit = store.get(req.url); return hit ? new Response(hit) : undefined; },
    put: async (req, res) => { store.set(req.url, await res.text()); }
  }
};

const worker = (await import('data:text/javascript;base64,' + Buffer.from(readFileSync(root + '/dist/server/index.js', 'utf8')).toString('base64'))).default;
const sqlite = new DatabaseSync(':memory:');
for (const f of ['0001_memberships.sql', '0002_wallets.sql', '0003_profiles.sql', '0004_profile_perks.sql', '0005_profile_views.sql', '0007_profile_activity.sql', '0014_reports_media.sql', '0015_membership_plan.sql']) {
  try { sqlite.exec(readFileSync(root + '/migrations/' + f, 'utf8')); } catch { /* older DBs may already include later views */ }
}
const mk = (sql, args = []) => ({
  bind: (...a) => mk(sql, a),
  first: async () => sqlite.prepare(sql).get(...args) ?? null,
  run: async () => ({ meta: { changes: sqlite.prepare(sql).run(...args).changes } }),
  all: async () => ({ results: sqlite.prepare(sql).all(...args) })
});

const MEMBER = '500000000000000005';
const USER = '123456789012345678';
const env = {
  ASSETS: { fetch: async (req) => { const n = new URL(req.url).pathname.slice(1); try { return new Response(readFileSync(root + '/dist/public/' + n)); } catch { return new Response('Not found', { status: 404 }); } } },
  DB: { prepare: (s) => mk(s) },
  SITE_ORIGIN: 'https://naser.trade',
  DISCORD_CLIENT_ID: 'client1',
  DISCORD_CLIENT_SECRET: 'secret1',
  DISCORD_BOT_TOKEN: 'bot',
  DISCORD_GUILD_ID: '999999999999999999',
  SESSION_SECRET: 'sess-deep-test',
  STRIPE_SECRET_KEY: 'sk_test',
  STRIPE_WEBHOOK_SECRET: 'whsec',
  OWNER_DISCORD_ID: '100000000000000001',
  PROFILE_REQUIRED_ROLE: MEMBER,
  STRIPE_PRICE_MEMBERSHIP: 'price_membership',
  DISCORD_ROLE_MEMBERSHIP: '222222222222222222'
};

globalThis.fetch = async (url, init = {}) => {
  const u = String(url);
  if (u.includes('/oauth2/token')) return Response.json({ access_token: 'access-token' });
  if (u.endsWith('/users/@me')) return Response.json({ id: USER, username: 'alice' });
  if (u.includes('/guilds/') && init.method === 'PUT') return new Response(null, { status: 204 });
  if (u.endsWith('/roles') && !u.includes('/members/')) return Response.json([{ id: MEMBER, name: 'Member', position: 1, color: 0, hoist: true }]);
  if (u.includes(`/members/${USER}`)) return Response.json({ roles: [MEMBER], user: { avatar: null } });
  if (u.includes('checkout/sessions')) return Response.json({ url: 'https://checkout.stripe.com/c/pay/cs_test' });
  return new Response('unexpected', { status: 500 });
};

const ok = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok  ', m); };
const call = (path, init = {}) => worker.fetch(new Request(`https://naser.trade${path}`, init), env, { waitUntil() {} });
const cookieMap = (header) => Object.fromEntries((header || '').split(/,(?=[^;]+?=)/).flatMap((part) => {
  const first = part.split(';')[0];
  const i = first.indexOf('=');
  return i > 0 ? [[first.slice(0, i).trim(), first.slice(i + 1).trim()]] : [];
}));

// 1) Sign-in starts Discord OAuth with anti-forgery state cookie
{
  const r = await call('/auth/discord?next=dashboard');
  const set = r.headers.getSetCookie?.() || [];
  const joined = set.join('\n') || (r.headers.get('set-cookie') || '');
  ok(r.status === 302 && /discord\.com\/oauth2\/authorize/.test(r.headers.get('location') || ''), 'sign-in redirects to Discord OAuth');
  ok(/naser_oauth=/.test(joined) && /HttpOnly/i.test(joined) && /Secure/i.test(joined) && /SameSite=Lax/i.test(joined), 'OAuth state cookie is HttpOnly Secure SameSite=Lax');
  ok(/naser_next=dashboard/.test(joined), 'safe next=dashboard is remembered');
  const evil = await call('/auth/discord?next=https://evil.example');
  const evilSet = (evil.headers.getSetCookie?.() || []).join('\n') || (evil.headers.get('set-cookie') || '');
  ok(!/naser_next=/.test(evilSet) || !/evil\.example/.test(evilSet), 'open redirects via next= are refused');
}

// 2) Callback rejects forged state (security code / CSRF style check)
{
  const start = await call('/auth/discord');
  const set = (start.headers.getSetCookie?.() || []).join('\n') || (start.headers.get('set-cookie') || '');
  const state = set.match(/naser_oauth=([^;]+)/)?.[1];
  const bad = await call(`/auth/discord/callback?code=abc&state=forged`, { headers: { Cookie: `naser_oauth=${state}` } });
  ok(bad.status === 302 && (bad.headers.get('location') || '').endsWith('/#membership'), 'forged OAuth state is rejected');
  const good = await call(`/auth/discord/callback?code=abc&state=${state}`, { headers: { Cookie: `naser_oauth=${state}; naser_next=dashboard` } });
  const goodSet = (good.headers.getSetCookie?.() || []).join('\n') || (good.headers.get('set-cookie') || '');
  ok(good.status === 302 && (good.headers.get('location') || '').endsWith('/dashboard'), 'valid Discord callback lands on dashboard');
  ok(/naser_session=/.test(goodSet) && /HttpOnly/i.test(goodSet) && /Secure/i.test(goodSet), 'session cookie is HttpOnly Secure');
}

// 3) Session cookie is HMAC integrity-protected (tamper fails)
{
  const body = Buffer.from(JSON.stringify({ uid: USER, name: 'alice', exp: Date.now() + 86400000 })).toString('base64url');
  const goodSig = createHmac('sha256', 'sess-deep-test').update(body).digest('hex');
  const me = await (await call('/api/me', { headers: { Cookie: `naser_session=${body}.${goodSig}` } })).json();
  ok(me.user?.id === USER && me.user?.name === 'alice', 'valid HMAC session is accepted');
  const badSig = '0'.repeat(goodSig.length);
  ok(badSig.length === goodSig.length && !timingSafeEqual(Buffer.from(badSig), Buffer.from(goodSig)), 'tamper signature differs');
  const forged = await (await call('/api/me', { headers: { Cookie: `naser_session=${body}.${badSig}` } })).json();
  ok(forged.user === null, 'tampered session signature is rejected');
}

// 4) Logout and mutating routes require same-origin
{
  const body = Buffer.from(JSON.stringify({ uid: USER, name: 'alice', exp: Date.now() + 86400000 })).toString('base64url');
  const sig = createHmac('sha256', 'sess-deep-test').update(body).digest('hex');
  const cookie = `naser_session=${body}.${sig}`;
  const cross = await call('/api/membership/logout', { method: 'POST', headers: { Cookie: cookie, Origin: 'https://evil.example' } });
  ok(cross.status === 403, 'cross-origin logout blocked');
  const local = await call('/api/membership/logout', { method: 'POST', headers: { Cookie: cookie, Origin: 'https://naser.trade' } });
  ok(local.status === 204, 'same-origin logout clears the session');
}

// 5) Published security headers on HTML + security.txt
{
  const home = await call('/home');
  ok(home.headers.get('strict-transport-security') === 'max-age=31536000', 'HSTS published');
  const csp = home.headers.get('content-security-policy') || '';
  ok(/upgrade-insecure-requests/.test(csp) && /frame-ancestors 'none'/.test(csp) && /object-src 'none'/.test(csp), 'CSP upgrades insecure requests and blocks framing/plugins');
  ok(home.headers.get('x-frame-options') === 'DENY', 'X-Frame-Options DENY');
  const txt = await call('/.well-known/security.txt');
  const body = await txt.text();
  ok(txt.status === 200 && /Contact:/.test(body) && /Canonical:/.test(body), 'security.txt is published');
  ok(/Policy:\s*https:\/\/www\.naser\.trade\/security-policy/.test(body), 'security.txt Policy points at /security-policy');
  const policy = await call('/security-policy');
  const policyBody = await policy.text();
  ok(policy.status === 200 && /Security policy/i.test(policyBody) && /ic3\.gov/i.test(policyBody), 'security-policy page is published');
}

// 5b) SESSION_EPOCH kill-switch rejects stale cookies (Countershift: cut off stolen sessions)
{
  const locked = { ...env, SESSION_EPOCH: '2026-12-05-1' };
  const callEpoch = (path, init = {}) => worker.fetch(new Request(`https://naser.trade${path}`, init), locked, { waitUntil() {} });
  const staleBody = Buffer.from(JSON.stringify({ uid: USER, name: 'alice', exp: Date.now() + 86400000 })).toString('base64url');
  const staleSig = createHmac('sha256', 'sess-deep-test').update(staleBody).digest('hex');
  const stale = await (await callEpoch('/api/me', { headers: { Cookie: `naser_session=${staleBody}.${staleSig}` } })).json();
  ok(stale.user === null, 'cookie without matching SESSION_EPOCH is rejected');
  const freshBody = Buffer.from(JSON.stringify({ uid: USER, name: 'alice', epoch: '2026-12-05-1', exp: Date.now() + 86400000 })).toString('base64url');
  const freshSig = createHmac('sha256', 'sess-deep-test').update(freshBody).digest('hex');
  const fresh = await (await callEpoch('/api/me', { headers: { Cookie: `naser_session=${freshBody}.${freshSig}` } })).json();
  ok(fresh.user?.id === USER, 'cookie with matching SESSION_EPOCH is accepted');
}

// 6) Official join route + copyright / curator facts stay correct on the homepage
{
  const join = await call('/join');
  ok(join.status === 302 && join.headers.get('location') === 'https://discord.gg/6q2w4ks72c', 'public join uses the one official Discord invite');
  const home = await (await call('/home')).text();
  ok(/Meelad Naser Fazlee/.test(home) && /Gulwais Fazlee/.test(home) && /© 2026 Naser LLC/.test(home), 'homepage names Gulwais Fazlee, Meelad Naser Fazlee and copyright');
  ok(/100,000/.test(home) && !/Milad Fazli/.test(home), '100k follower goal present; translation misspelling absent');
}

console.log(process.exitCode ? 'auth-security-deep: FAILED' : 'auth-security-deep: PASSED');
