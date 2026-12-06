import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { createHmac } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
const src = readFileSync(root + '/dist/server/index.js', 'utf8');
const worker = (await import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'))).default;
const sqlite = new DatabaseSync(':memory:');
for (const f of ['0000_public_feed', '0001_memberships', '0003_profiles', '0004_profile_perks', '0007_profile_activity', '0008_profits', '0011_member_ledger_views', '0015_membership_plan']) sqlite.exec(readFileSync(root + `/migrations/${f}.sql`, 'utf8'));
const mk = (sql, args = []) => ({
  bind: (...a) => mk(sql, a),
  first: async () => sqlite.prepare(sql).get(...args) ?? null,
  run: async () => { const r = sqlite.prepare(sql).run(...args); return { meta: { changes: Number(r.changes) } }; },
  all: async () => ({ results: sqlite.prepare(sql).all(...args) })
});
const env = { DB: { prepare: (s) => mk(s) }, SITE_ORIGIN: 'https://naser.trade', SESSION_SECRET: 'sess', STRIPE_WEBHOOK_SECRET: 'whsec',
  DISCORD_CLIENT_ID: '1', DISCORD_CLIENT_SECRET: 's', DISCORD_BOT_TOKEN: 'b', DISCORD_GUILD_ID: '999999999999999999',
  STRIPE_SECRET_KEY: 'sk', STRIPE_PRICE_MEMBERSHIP: 'price_g', OWNER_DISCORD_IDS: '123456789012345678' };
globalThis.fetch = async () => new Response('?', { status: 500 });
const ok = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok  ', m); };
const call = (path, init = {}) => worker.fetch(new Request('https://naser.trade' + path, init), env, { waitUntil() {} });
const sign = (body, t = Math.floor(Date.now() / 1000)) => `t=${t},v1=${createHmac('sha256', 'whsec').update(`${t}.${body}`).digest('hex')}`;
const hook = (o) => { const body = JSON.stringify(o); return call('/api/stripe/webhook', { method: 'POST', body, headers: { 'Stripe-Signature': sign(body) } }); };

const inv = { type: 'invoice.paid', created: 1700000000, data: { object: { id: 'in_1', customer: 'cus_9', amount_paid: 10000, lines: { data: [{ price: { id: 'price_g' } }] } } } };
ok((await hook(inv)).status === 200, 'invoice.paid accepted');
await hook(inv);
const t = sqlite.prepare('SELECT * FROM profit_total').get();
ok(Number(t.sales) === 1 && Number(t.gross_cents) === 10000, 'sale recorded once (idempotent)');
ok(Number(t.net_cents) === 10000 - 320, 'net = $100 - 2.9% - 30c');
ok(sqlite.prepare("SELECT plan FROM sales WHERE id='in_1'").get().plan === 'membership', 'plan taken from price id');
await hook({ type: 'invoice.paid', created: 1700000001, data: { object: { id: 'in_free', customer: 'c', amount_paid: 0, lines: { data: [{ price: { id: 'price_g' } }] } } } });
ok(Number(sqlite.prepare('SELECT * FROM profit_total').get().sales) === 1, 'free-trial invoice is not a sale');
await hook({ type: 'invoice.paid', created: 1700000002, data: { object: { id: 'in_100', customer: 'c', amount_paid: 10000, lines: { data: [{ price: { id: 'price_other' } }] } } } });
ok(sqlite.prepare("SELECT plan FROM sales WHERE id='in_100'").get().plan === 'pro-annual', '$100 unknown price recorded as pro-annual');
await hook({ type: 'charge.refunded', created: 1700000100, data: { object: { invoice: 'in_1' } } });
ok(Number(sqlite.prepare('SELECT * FROM profit_total').get().sales) === 1, 'refund removes sale from totals');
ok((await call('/api/staff/profits')).status === 401, 'profits API needs sign-in');
