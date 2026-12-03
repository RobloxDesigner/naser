import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { createHmac } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
const src = readFileSync(root + '/dist/server/index.js', 'utf8');
const worker = (await import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'))).default;
const sqlite = new DatabaseSync(':memory:');
sqlite.exec(readFileSync(root + '/migrations/0001_memberships.sql', 'utf8'));
const mk = (sql, args = []) => ({
  bind: (...a) => mk(sql, a),
  first: async () => sqlite.prepare(sql).get(...args) ?? null,
  run: async () => { sqlite.prepare(sql).run(...args); return {}; },
  all: async () => ({ results: sqlite.prepare(sql).all(...args) })
});
const env = { ASSETS: { fetch: async (req) => { const n = new URL(req.url).pathname.slice(1); try { return new Response(readFileSync(root + '/dist/public/' + n)); } catch { return new Response('Not found', { status: 404 }); } } },
  DB: { prepare: (s) => mk(s) }, SITE_ORIGIN: 'https://naser.trade',
  DISCORD_CLIENT_ID: '1', DISCORD_CLIENT_SECRET: 's', DISCORD_BOT_TOKEN: 'bot', DISCORD_GUILD_ID: '999999999999999999',
  SESSION_SECRET: 'sess', STRIPE_SECRET_KEY: 'sk', STRIPE_WEBHOOK_SECRET: 'whsec',
  STRIPE_PRICE_SILVER: 'price_s', STRIPE_PRICE_GOLD: 'price_g', STRIPE_PRICE_CHAMPION: 'price_c',
  DISCORD_ROLE_SILVER: '111111111111111111', DISCORD_ROLE_GOLD: '222222222222222222', DISCORD_ROLE_CHAMPION: '333333333333333333'
};
const calls = []; let notInServer = false;
globalThis.fetch = async (url, init = {}) => {
  const u = String(url);
  calls.push({ url: u, method: init.method, body: init.body?.toString() });
  if (u.includes('/roles/')) return new Response(null, { status: notInServer ? 404 : 204 });
  if (u.endsWith('/oauth2/token')) return Response.json({ access_token: 'at' });
  if (u.endsWith('/users/@me')) return Response.json({ id: '123456789012345678', username: 'rose' });
  if (u.includes('/guilds/') && init.method === 'PUT') return new Response(null, { status: 204 });
  if (u.includes('checkout/sessions')) return Response.json({ url: 'https://checkout.stripe.com/x' });
  if (u.includes('billing_portal')) return Response.json({ url: 'https://billing.stripe.com/x' });
  return new Response('?', { status: 500 });
};
const ok = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok  ', m); };
const call = (path, init = {}) => worker.fetch(new Request('https://naser.trade' + path, init), env, { waitUntil() {} });
const sign = (body, t = Math.floor(Date.now() / 1000)) => `t=${t},v1=${createHmac('sha256', 'whsec').update(`${t}.${body}`).digest('hex')}`;
const evt = (type, price, status, created, extra = {}) => JSON.stringify({ type, created, data: { object: {
  id: 'sub_1', customer: 'cus_1', status, metadata: { discord_id: '123456789012345678' }, trial_end: extra.trial ? 1 : null,
  current_period_end: 2000000000, items: { data: [{ price: { id: price } }] } } } });
const hook = (body, sig) => call('/api/stripe/webhook', { method: 'POST', body, headers: { 'Stripe-Signature': sig ?? sign(body) } });

ok((await hook('{}', 't=1,v1=abc')).status === 400, 'rejects bad signature');
ok((await hook('{}', sign('{}', 1))).status === 400, 'rejects old timestamp');

calls.length = 0;
let b = evt('customer.subscription.created', 'price_g', 'trialing', 1000, { trial: true });
ok((await hook(b)).status === 200, 'accepts signed subscription event');
const row = sqlite.prepare('SELECT * FROM memberships').get();
ok(row.tier === 'gold' && row.status === 'trialing' && row.trial_used === 1, 'stores gold trialing, trial used');
const role = calls.filter((c) => c.url.includes('/roles/'));
ok(role.some((c) => c.method === 'PUT' && c.url.endsWith('/222222222222222222')) && role.filter((c) => c.method === 'DELETE').length === 2, 'adds gold role, removes the other two');

await hook(evt('customer.subscription.updated', 'price_s', 'active', 500));
ok(sqlite.prepare('SELECT tier FROM memberships').get().tier === 'gold', 'ignores older out-of-order event');
await hook(evt('customer.subscription.updated', 'price_c', 'active', 2000));
ok(sqlite.prepare('SELECT tier FROM memberships').get().tier === 'champion', 'upgrade switches tier from price id');
calls.length = 0;
await hook(evt('customer.subscription.deleted', 'price_c', 'canceled', 3000));
ok(calls.filter((c) => c.method === 'PUT' && c.url.includes('/roles/')).length === 0 && calls.filter((c) => c.method === 'DELETE').length === 3, 'cancel removes all tier roles');
await hook(evt('customer.subscription.created', 'price_other', 'active', 4000));
ok(sqlite.prepare('SELECT status FROM memberships').get().status === 'canceled', 'ignores subscriptions for other prices');
notInServer = true;
ok((await hook(evt('customer.subscription.created', 'price_s', 'active', 5000))).status === 200, 'user not in server does not fail webhook');
notInServer = false;

const login = await call('/auth/discord');
const st = login.headers.get('set-cookie').match(/naser_oauth=([^;]+)/)[1];
ok(login.status === 302 && login.headers.get('location').includes('guilds.join'), 'discord login redirects with scopes');
const bad = await call('/auth/discord/callback?code=c&state=wrong', { headers: { Cookie: 'naser_oauth=' + st } });
ok(!/naser_session=[^;]+\./.test(bad.headers.get('set-cookie') || ''), 'bad OAuth state gives no session');
const cb = await call('/auth/discord/callback?code=c&state=' + st, { headers: { Cookie: 'naser_oauth=' + st } });
const sc = cb.headers.getSetCookie();
const sess = sc.find((x) => x.startsWith('naser_session=')).split(';')[0];
ok(cb.status === 302 && /HttpOnly/.test(sc.join()) && /Secure/.test(sc.join()), 'callback sets HttpOnly Secure session');
const offMe = await (await call('/api/me', { headers: { Cookie: sess } })).json();
ok(offMe.user.id === '123456789012345678' && offMe.membership?.tier === 'silver' && offMe.tiers.gold === false, 'default-off checkout does not disable an existing membership');
const beforeOff = calls.length;
for (const value of [undefined, 'false', 'TRUE']) {
  if (value === undefined) delete env.NASER_ENABLE_CHECKOUT;
  else env.NASER_ENABLE_CHECKOUT = value;
  const off = await call('/api/membership/checkout', {
    method: 'POST',
    body: '{"tier":"gold"}',
    headers: { Origin: 'https://naser.trade', Cookie: sess, 'Content-Type': 'application/json' }
  });
  ok(off.status === 503 && /currently unavailable/.test((await off.json()).error), `checkout is off with flag ${String(value)}`);
}
ok(!calls.slice(beforeOff).some((c) => c.url.includes('checkout/sessions')), 'default-off checkout never reaches the provider');
ok((await call('/api/membership/portal', { method: 'POST', headers: { Origin: 'https://naser.trade', Cookie: sess } })).status === 200, 'existing subscriber portal still works with checkout off');
env.NASER_ENABLE_CHECKOUT = 'true';
const me = await (await call('/api/me', { headers: { Cookie: sess } })).json();
ok(me.user.id === '123456789012345678' && me.membership?.tier === 'silver' && me.tiers.gold, '/api/me shows user and active plan');
const tampered = sess.replace(/.$/, (c) => (c === 'a' ? 'b' : 'a'));
ok((await (await call('/api/me', { headers: { Cookie: tampered } })).json()).user === null, 'tampered session rejected');

sqlite.exec('DELETE FROM memberships');
const post = (p, body, hdr = {}) => call(p, { method: 'POST', body: JSON.stringify(body), headers: { Cookie: sess, Origin: 'https://naser.trade', 'Content-Type': 'application/json', ...hdr } });
ok((await post('/api/membership/checkout', { tier: 'gold' }, { Origin: 'https://evil.example' })).status === 403, 'checkout rejects cross-origin');
ok((await call('/api/membership/checkout', { method: 'POST', body: '{"tier":"gold"}', headers: { Origin: 'https://naser.trade' } })).status === 401, 'checkout needs login');
ok((await post('/api/membership/checkout', { tier: 'platinum' })).status === 400, 'checkout rejects unknown tier');
calls.length = 0;
const r = await post('/api/membership/checkout', { tier: 'gold' });
const cbody = new URLSearchParams(calls.find((c) => c.url.includes('checkout/sessions')).body);
ok(r.status === 200 && cbody.get('client_reference_id') === '123456789012345678' && cbody.get('subscription_data[trial_period_days]') === '7' && cbody.get('line_items[0][price]') === 'price_g', 'checkout has user, price and 7-day trial');
await hook(evt('customer.subscription.created', 'price_s', 'active', 9000, { trial: true }));
ok((await post('/api/membership/checkout', { tier: 'gold' })).status === 409, 'active plan blocks a second checkout');
ok((await post('/api/membership/portal', {})).status === 200, 'portal link for subscriber');
calls.length = 0; sqlite.exec("UPDATE memberships SET status='canceled'");
await post('/api/membership/checkout', { tier: 'champion' });
ok(!new URLSearchParams(calls.find((c) => c.url.includes('checkout/sessions')).body).has('subscription_data[trial_period_days]'), 'no second free trial after one was used');

const saved = { ...env }; delete env.STRIPE_SECRET_KEY;
ok((await (await call('/api/me')).json()).enabled === false, 'reports disabled when secrets missing');
ok((await call('/auth/discord')).status === 503, 'login returns 503 when not configured');
Object.assign(env, saved);
ok((await call('/')).status === 200 && (await call('/robots.txt')).status === 200, 'site routes unaffected');
