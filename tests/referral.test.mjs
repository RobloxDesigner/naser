// v25 referrals: invite link cookie, checkout metadata, $10 Stripe balance credit once per friend, refunds, self-invites.
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { createHmac } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
const worker = (await import('data:text/javascript;base64,' + Buffer.from(readFileSync(root + '/dist/server/index.js', 'utf8')).toString('base64'))).default;
const sqlite = new DatabaseSync(':memory:');
for (const f of ['0000_public_feed', '0001_memberships', '0003_profiles', '0004_profile_perks', '0005_profile_views', '0007_profile_activity', '0008_profits', '0012_referrals'])
  sqlite.exec(readFileSync(root + `/migrations/${f}.sql`, 'utf8'));
const mk = (sql, args = []) => ({
  bind: (...a) => mk(sql, a),
  first: async () => sqlite.prepare(sql).get(...args) ?? null,
  run: async () => { const r = sqlite.prepare(sql).run(...args); return { meta: { changes: Number(r.changes) } }; },
  all: async () => ({ results: sqlite.prepare(sql).all(...args) })
});
const env = { DB: { prepare: (s) => mk(s) }, SITE_ORIGIN: 'https://www.naser.trade', SESSION_SECRET: 'sess', STRIPE_WEBHOOK_SECRET: 'whsec',
  DISCORD_CLIENT_ID: '1', DISCORD_CLIENT_SECRET: 's', DISCORD_BOT_TOKEN: 'b', DISCORD_GUILD_ID: '999999999999999999',
  NASER_ENABLE_CHECKOUT: 'true', STRIPE_SECRET_KEY: 'sk', STRIPE_PRICE_GOLD: 'price_g', STRIPE_PRICE_SILVER: 'price_s', STRIPE_PRICE_CHAMPION: 'price_c', DISCORD_ROLE_GOLD: '111111111111111111' };
const stripeCalls = [];
globalThis.fetch = async (url, init = {}) => {
  const u = String(url);
  if (u.startsWith('https://api.stripe.com/')) {
    stripeCalls.push({ path: u.slice('https://api.stripe.com/v1/'.length), body: Object.fromEntries(new URLSearchParams(String(init.body || ''))), key: init.headers?.['Idempotency-Key'] });
    return Response.json(u.includes('checkout/sessions') ? { url: 'https://checkout.stripe.com/x' } : { id: 'cbtxn_1' });
  }
  return new Response('{}', { status: 500 });
};
let failed = 0;
const ok = (c, m) => { console.log(`${c ? 'ok' : 'FAIL'} ${m}`); if (!c) failed++; };
const call = (path, init = {}) => worker.fetch(new Request('https://www.naser.trade' + path, init), env, { waitUntil() {} });
const sign = (body, t = Math.floor(Date.now() / 1000)) => `t=${t},v1=${createHmac('sha256', 'whsec').update(`${t}.${body}`).digest('hex')}`;
const hook = (o) => { const body = JSON.stringify(o); return call('/api/stripe/webhook', { method: 'POST', body, headers: { 'Stripe-Signature': sign(body) } }); };
const b64u = (s) => Buffer.from(s).toString('base64url');
const session = (uid) => { const body = b64u(JSON.stringify({ uid, name: 'u' + uid.slice(-2), staff: false, exp: Date.now() + 1e7 })); return `naser_session=${body}.${createHmac('sha256', 'sess').update(body).digest('hex')}`; };

const INVITER = '400000000000000004', FRIEND = '500000000000000005', OTHER = '600000000000000006';
const now = Date.now();
sqlite.prepare(`INSERT INTO profiles (uid, discord_id, handle, display_name, bio, links, ids, created_at, updated_at, eligible) VALUES (7, ?, 'inviter', 'Inviter', '', '[]', '[]', ?, ?, 1)`).run(INVITER, now, now);
sqlite.prepare(`INSERT INTO memberships (discord_id, tier, status, stripe_customer_id, stripe_subscription_id, current_period_end, trial_used, updated_at) VALUES (?, 'gold', 'active', 'cus_inviter', 'sub_i', 0, 1, 1)`).run(INVITER);

// 1. Invite link
let r = await call('/i/7');
const cookie = r.headers.get('set-cookie') || '';
ok(r.status === 302 && r.headers.get('location') === 'https://www.naser.trade/u/naser?invited=1#membership', '/i/<UID> opens the hub plans');
ok(/naser_ref=7;/.test(cookie) && /HttpOnly/.test(cookie) && /Max-Age=2592000/.test(cookie), 'invite remembered for 30 days in an HttpOnly cookie');
r = await call('/i/999');
ok(r.status === 302 && !r.headers.get('set-cookie'), 'unknown UID sets no invite cookie');

// 2. Checkout carries the inviter for a first-time buyer, never for yourself
r = await call('/api/membership/checkout', { method: 'POST', body: JSON.stringify({ tier: 'gold' }), headers: { Origin: 'https://www.naser.trade', 'Content-Type': 'application/json', Cookie: `${session(FRIEND)}; naser_ref=7` } });
let co = stripeCalls.find((c) => c.path === 'checkout/sessions');
ok(r.status === 200 && co?.body['subscription_data[metadata][referrer_id]'] === INVITER, 'checkout tags the friend\'s subscription with the inviter');
stripeCalls.length = 0;
await call('/api/membership/checkout', { method: 'POST', body: JSON.stringify({ tier: 'gold' }), headers: { Origin: 'https://www.naser.trade', 'Content-Type': 'application/json', Cookie: `${session(OTHER)}; naser_ref=abc` } });
co = stripeCalls.find((c) => c.path === 'checkout/sessions');
ok(co && !('subscription_data[metadata][referrer_id]' in co.body), 'a bad invite cookie is ignored');

// 3. $0 trial invoice earns nothing; first paid bill credits $10 once
const invoice = (id, who, amount, ref = INVITER) => ({ type: 'invoice.paid', created: 1700000000, data: { object: { id, customer: 'cus_f', amount_paid: amount,
  lines: { data: [{ price: { id: 'price_g' } }] }, subscription_details: { metadata: { discord_id: who, referrer_id: ref } } } } });
stripeCalls.length = 0;
await hook(invoice('in_trial', FRIEND, 0));
ok(!sqlite.prepare('SELECT 1 FROM referrals').get() && stripeCalls.length === 0, 'free-trial invoice earns no credit');
await hook(invoice('in_paid', FRIEND, 799));
const credit = stripeCalls.find((c) => c.path === 'customers/cus_inviter/balance_transactions');
ok(credit?.body.amount === '-1000' && credit.body.currency === 'usd', 'inviter gets a $10 Stripe balance credit');
ok(credit?.key === `naser-referral-${FRIEND}`, 'credit uses an idempotency key');
ok(sqlite.prepare('SELECT status FROM referrals WHERE referred_id = ?').get(FRIEND)?.status === 'credited', 'referral marked credited');
stripeCalls.length = 0;
await hook(invoice('in_paid', FRIEND, 799));
await hook(invoice('in_paid2', FRIEND, 799));
ok(stripeCalls.length === 0, 'retries and renewals never credit twice');

// 4. Self-invites and refunds
await hook(invoice('in_self', INVITER, 799, INVITER));
ok(!sqlite.prepare('SELECT 1 FROM referrals WHERE referred_id = ?').get(INVITER), 'no credit for inviting yourself');
sqlite.prepare("UPDATE memberships SET stripe_customer_id = '' WHERE discord_id = ?").run(INVITER); // inviter not a Stripe customer: credit waits
await hook(invoice('in_other', OTHER, 799));
ok(sqlite.prepare('SELECT status FROM referrals WHERE referred_id = ?').get(OTHER)?.status === 'earned', 'credit waits while the inviter has no Stripe customer');
await hook({ type: 'charge.refunded', created: 1700000100, data: { object: { invoice: 'in_other' } } });
ok(sqlite.prepare('SELECT status FROM referrals WHERE referred_id = ?').get(OTHER)?.status === 'void', 'refunded first bill voids a waiting credit');

// 5. Dashboard API
r = await call('/api/referrals/me');
ok(r.status === 401, 'referral stats need sign-in');
r = await call('/api/referrals/me', { headers: { Cookie: session(INVITER) } });
const me = await r.json();
ok(me.link === 'https://www.naser.trade/i/7' && me.friends === 1 && me.creditedCents === 1000 && me.pendingCents === 0, 'dashboard shows link, friends and credits');
if (failed) process.exit(1);
