// Newport News directory: browse, pending submit, staff approval, placeholder checkout.
import { DatabaseSync } from 'node:sqlite';
import { createHmac } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
const src = readFileSync(root + '/dist/server/index.js', 'utf8');
const worker = (await import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'))).default;
const sqlite = new DatabaseSync(':memory:');
for (const name of readdirSync(root + '/migrations').filter((file) => file.endsWith('.sql')).sort()) {
  sqlite.exec(readFileSync(root + '/migrations/' + name, 'utf8'));
}
const queries = [];
const mk = (sql, args = []) => ({
  bind: (...a) => mk(sql, a),
  first: async () => { queries.push(sql); return sqlite.prepare(sql).get(...args) ?? null; },
  run: async () => {
    queries.push(sql);
    const info = sqlite.prepare(sql).run(...args);
    return { meta: { changes: info.changes, last_row_id: Number(info.lastInsertRowid) } };
  },
  all: async () => { queries.push(sql); return { results: sqlite.prepare(sql).all(...args) }; }
});
const env = {
  ASSETS: { fetch: async () => new Response('missing', { status: 404 }) },
  DB: { prepare: (sql) => mk(sql) },
  SITE_ORIGIN: 'https://naser.trade',
  SESSION_SECRET: 'sess',
  GOOGLE_CLIENT_ID: 'gid', GOOGLE_CLIENT_SECRET: 'gsec',
  OWNER_DISCORD_ID: '300000000000000001'
};
const realFetch = globalThis.fetch;
globalThis.fetch = async (url) => {
  const target = String(url);
  if (target.includes('oauth2.googleapis.com/token')) return Response.json({ access_token: 'gat' });
  if (target.includes('openidconnect.googleapis.com')) return Response.json({ sub: 'g-sub-1', name: 'G User', email: 'g@example.com' });
  if (/stripe\.com|squareup\.com|square\.com/i.test(target)) throw new Error('live payment host contacted');
  return new Response('offline', { status: 599 });
};
const ok = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok  ', m); };
const call = (path, init = {}) => worker.fetch(new Request('https://naser.trade' + path, init), env, { waitUntil() {} });
const cookieOf = (res, name) => {
  const all = typeof res.headers.getSetCookie === 'function' ? res.headers.getSetCookie() : [res.headers.get('set-cookie')].filter(Boolean);
  const hit = all.find((row) => row && row.startsWith(name + '='));
  return hit ? hit.split(';')[0] : '';
};
const sessionFor = (uid, name, provider) => {
  const body = Buffer.from(JSON.stringify({ uid, name, provider, staff: false, exp: Date.now() + 86400000 })).toString('base64url');
  return `naser_session=${body}.${createHmac('sha256', 'sess').update(body).digest('hex')}`;
};
const listing = {
  businessName: 'Denbigh Day Old',
  category: 'Food & Drink',
  address: '3200 Washington Ave, Newport News, VA',
  phone: '(757) 555-0199',
  description: 'A real Newport News lunch counter waiting for staff approval.',
  photoUrl: 'https://example.com/denbigh-day-old.jpg'
};

const home = await (await call('/')).text();
ok(home.includes('Newport News small businesses') && home.includes('name="q"') && home.includes('href="/azure-hub/submit"') && home.includes('href="/azure-hub/results"') && home.includes('href="/azure-hub/featured"') && home.includes('href="/dashboard"'), 'homepage is the Newport News directory with search and the public nav');
ok(home.includes('security@naser.trade') && !/gmail\.com/i.test(home) && !/rosexdev1|devnaser61/.test(home), 'homepage contact is security@naser.trade');
ok(!/<script>|\son[a-z]+="/i.test(home), 'directory homepage has no inline script');
const resultsPage = await (await call('/azure-hub/results')).text();
ok(resultsPage.includes('id="results"') && resultsPage.includes('Approved listings'), 'results page is the approved card grid');
const submitPage = await (await call('/azure-hub/submit')).text();
ok(['Business name', 'Category', 'Address', 'Phone', 'Short description', 'Optional photo'].every((label) => submitPage.includes(label)), 'submit form has the required fields');
const featured = await (await call('/azure-hub/featured')).text();
ok(featured.includes('$19') && featured.includes('Preview Checkout — Payment Processor Pending Approval (No Charge)') && featured.includes('once') && !/gmail\.com|api\.stripe\.com|squareup/i.test(featured), 'featured page is the $19 one-time preview checkout');
for (const path of ['/home', '/guide', '/ads', '/verify']) {
  const gone = await call(path);
  ok(gone.status === 302 && gone.headers.get('location') === '/', path + ' is taken down');
}

const preview = await (await call('/api/azure-hub/listings')).json();
ok(preview.city === 'Newport News' && preview.listings.every((item) => item.city === 'Newport News' && item.sample), 'default results are Newport News sample previews');
ok(preview.listings.some((item) => item.featured && item.badges.includes('Featured') && item.badges.includes('Sample preview')), 'featured samples are badged');
const searched = await (await call('/api/azure-hub/listings?q=Norfolk')).json();
ok(searched.listings.some((item) => item.city === 'Norfolk') && searched.listings.every((item) => /norfolk/i.test(JSON.stringify(item))), 'search can reach the wider 757 directory');

const denied = await call('/api/azure-hub/listings', { method: 'POST', headers: { Origin: 'https://naser.trade', 'Content-Type': 'application/json' }, body: JSON.stringify(listing) });
ok(denied.status === 401, 'submit requires sign-in');

const gLogin = await call('/auth/google?next=azure-submit');
const gst = cookieOf(gLogin, 'naser_oauth').slice('naser_oauth='.length);
queries.length = 0;
const gcb = await call('/auth/google/callback?code=c&state=' + gst, { headers: { Cookie: 'naser_oauth=' + gst + '; naser_next=azure-submit' } });
const gsess = cookieOf(gcb, 'naser_session');
ok(gcb.status === 302 && gcb.headers.get('location') === 'https://naser.trade/azure-hub/submit', 'Google sign-in returns to the submit form');
ok(!queries.some((sql) => /discord_id/i.test(sql)), 'Google sign-in does not look up discord_id');
queries.length = 0;
const created = await call('/api/azure-hub/listings', {
  method: 'POST',
  headers: { Origin: 'https://naser.trade', 'Content-Type': 'application/json', Cookie: gsess },
  body: JSON.stringify(listing)
});
const createdBody = await created.json();
ok(created.status === 201 && createdBody.listing.status === 'pending' && String(createdBody.listing.id).length > 10, 'Google account submits a pending listing');
ok(!queries.some((sql) => /discord_id/i.test(sql)), 'submitting a listing does not look up discord_id');
const owner = sqlite.prepare('SELECT owner_uid, status, city FROM directory_listings WHERE business_name = ?').get(listing.businessName);
ok(String(owner.owner_uid).startsWith('acct:') && owner.status === 'pending' && owner.city === 'Newport News', 'pending row is owned by the Google account id');
const hidden = await (await call('/api/azure-hub/listings?q=Denbigh')).json();
ok(!hidden.listings.some((item) => item.businessName === 'Denbigh Day Old'), 'pending listings stay off the public results');

const ownerCookie = sessionFor('300000000000000001', 'naser', 'discord');
const stranger = await call('/api/staff/directory', { headers: { Cookie: sessionFor('123456789012345678', 'member', 'discord') } });
ok(stranger.status === 403, 'directory approval is staff only');
const queue = await (await call('/api/staff/directory', { headers: { Cookie: ownerCookie } })).json();
ok(queue.listings.some((item) => item.id === createdBody.listing.id), 'staff can read the pending queue');
const approved = await call('/api/staff/directory', {
  method: 'POST',
  headers: { Origin: 'https://naser.trade', 'Content-Type': 'application/json', Cookie: ownerCookie },
  body: JSON.stringify({ id: createdBody.listing.id, decision: 'approved' })
});
ok(approved.status === 200, 'staff can approve a listing');
const live = await (await call('/api/azure-hub/listings?q=Denbigh')).json();
ok(live.listings.some((item) => item.businessName === 'Denbigh Day Old' && !item.sample), 'approved listings appear on the results grid');

let network = false;
globalThis.fetch = async () => { network = true; throw new Error('no network during preview checkout'); };
const checkout = await call('/api/azure-hub/checkout/placeholder', {
  method: 'POST',
  headers: { Origin: 'https://naser.trade', 'Content-Type': 'application/json', Cookie: gsess },
  body: JSON.stringify({ sku: 'featured', listingId: createdBody.listing.id })
});
const checkoutBody = await checkout.json();
ok(checkout.status === 200 && checkoutBody.checkout.label === 'Preview Checkout — Payment Processor Pending Approval (No Charge)' && checkoutBody.checkout.amountCents === 1900 && checkoutBody.checkout.charge === false && checkoutBody.checkout.recurring === false && checkoutBody.checkout.provider === 'placeholder' && network === false, 'featured checkout is a no-charge placeholder');
const order = sqlite.prepare('SELECT status, provider, amount_cents, recurring FROM directory_orders').get();
ok(order.status === 'preview' && order.provider === 'placeholder' && order.amount_cents === 1900 && order.recurring === 0, 'preview order is stored and does not feature the listing by itself');
ok(sqlite.prepare('SELECT featured FROM directory_listings WHERE id = ?').get(createdBody.listing.id).featured === 0, 'preview checkout does not mark the listing featured');
globalThis.fetch = realFetch;
console.log(process.exitCode ? 'azure-hub FAILED' : 'azure-hub passed');
