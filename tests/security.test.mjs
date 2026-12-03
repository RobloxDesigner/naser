// Security regressions from the v3 pen test. Run after `node build.mjs`.
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { createHmac } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));

// A fake edge cache (Cloudflare's caches.default), to prove Discord lookups are cached.
const store = new Map();
globalThis.caches = { default: {
  match: async (req) => { const hit = store.get(req.url); return hit ? new Response(hit) : undefined; },
  put: async (req, res) => { store.set(req.url, await res.text()); }
} };

const worker = (await import('data:text/javascript;base64,' + Buffer.from(readFileSync(root + '/dist/server/index.js', 'utf8')).toString('base64'))).default;
const sqlite = new DatabaseSync(':memory:');
for (const f of ['0001_memberships.sql', '0002_wallets.sql', '0003_profiles.sql', '0004_profile_perks.sql', '0005_profile_views.sql', '0007_profile_activity.sql', '0014_reports_media.sql']) sqlite.exec(readFileSync(root + '/migrations/' + f, 'utf8'));
const mk = (sql, args = []) => ({
  bind: (...a) => mk(sql, a),
  first: async () => sqlite.prepare(sql).get(...args) ?? null,
  run: async () => ({ meta: { changes: sqlite.prepare(sql).run(...args).changes } }),
  all: async () => ({ results: sqlite.prepare(sql).all(...args) })
});
const MEMBER = '500000000000000005';
const env = { ASSETS: { fetch: async (req) => { const n = new URL(req.url).pathname.slice(1); try { return new Response(readFileSync(root + '/dist/public/' + n)); } catch { return new Response('Not found', { status: 404 }); } } },
  DB: { prepare: (s) => mk(s) }, SITE_ORIGIN: 'https://naser.trade',
  DISCORD_CLIENT_ID: '1', DISCORD_CLIENT_SECRET: 's', DISCORD_BOT_TOKEN: 'bot', DISCORD_GUILD_ID: '999999999999999999',
  SESSION_SECRET: 'sess', STRIPE_SECRET_KEY: 'sk', STRIPE_WEBHOOK_SECRET: 'whsec', OWNER_DISCORD_ID: '100000000000000001',
  PROFILE_REQUIRED_ROLE: MEMBER, STRIPE_PRICE_GOLD: 'price_g', DISCORD_ROLE_GOLD: '222222222222222222'
};
const members = {
  '123456789012345678': [MEMBER],
  '323456789012345678': ['100000000000000014'], // no Member role
  '100000000000000001': [MEMBER]
};
let discordCalls = 0, discordDown = false, stripeCalls = 0;
globalThis.fetch = async (url) => {
  const u = String(url);
  if (u.includes('discord.com')) {
    discordCalls++;
    if (discordDown) return new Response('down', { status: 500 });
    if (u.endsWith('/roles')) return Response.json([{ id: MEMBER, name: 'Member', position: 1, color: 0, hoist: true }]);
    const m = u.match(/\/members\/(\d+)$/);
    if (m) return members[m[1]] ? Response.json({ roles: members[m[1]], user: { avatar: null } }) : new Response('{}', { status: 404 });
  }
  if (u.includes('checkout/sessions')) { stripeCalls++; return Response.json({ url: 'https://checkout.stripe.com/x' }); }
  return new Response('?', { status: 500 });
};
const ok = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok  ', m); };
let pending = [];
const call = (path, init = {}, host = 'naser.trade') => worker.fetch(new Request(`https://${host}${path}`, init), env, { waitUntil: (p) => pending.push(p) });
const settle = async () => { await Promise.allSettled(pending); pending = []; };
const cookieFor = (uid) => {
  const body = Buffer.from(JSON.stringify({ uid, name: 'x', exp: Date.now() + 86400000 })).toString('base64url');
  return `naser_session=${body}.${createHmac('sha256', 'sess').update(body).digest('hex')}`;
};
const alice = cookieFor('123456789012345678'), carol = cookieFor('323456789012345678'), owner = cookieFor('100000000000000001');
const put = (cookie, body) => call('/api/profile', { method: 'PUT', body: JSON.stringify({ links: [], ids: [], ...body }),
  headers: { Cookie: cookie, Origin: 'https://naser.trade', 'Content-Type': 'application/json' } });

// Impersonation and invisible characters
for (const [displayName, what] of [['Naser', 'plain'], ['Na​ser', 'zero-width'], ['N a s e r', 'spaced'], ['ＮＡＳＥＲ', 'full-width'], ['NASER Official', 'official'], ['Admin', 'admin']]) {
  ok((await put(alice, { handle: 'spoofer', displayName })).status === 400, `display name "${what}" impersonation refused`);
}
ok((await put(alice, { handle: 'naser_fan', displayName: 'Fan' })).status === 400, 'handle containing naser refused');
let r = await put(alice, { handle: 'alice', displayName: 'Ali​ce ‮evil', bio: 'safe‮ txet ⁦x⁩ ​' });
let p = await r.json();
ok(r.status === 200 && p.displayName === 'Alice evil' && !/[​‮⁦⁩]/.test(p.bio), 'invisible and direction characters stripped');
ok((await put(owner, { handle: 'naser', displayName: 'Naser' })).status === 200, 'owner can still use their own name');

// Views: one per visitor per day
const view = (ip) => call('/api/profiles/alice', { headers: { 'CF-Connecting-IP': ip } });
for (let i = 0; i < 20; i++) await view('203.0.113.5');
await settle();
await view('203.0.113.6'); await settle();
ok(sqlite.prepare("SELECT views FROM profiles WHERE handle = 'alice'").get().views === 2, '20 hits from one IP + 1 from another = 2 views');
ok(!JSON.stringify(sqlite.prepare('SELECT * FROM profile_views').all()).includes('203.0.113'), 'raw IPs are not stored');

// Discord lookups are cached (30 s per person, 5 min for the role list)
store.clear(); discordCalls = 0;
for (let i = 0; i < 10; i++) await call('/api/profile', { headers: { Cookie: alice } });
ok(discordCalls === 2, `10 signed-in page loads made ${discordCalls} Discord calls (expected 2)`);

// Stale-role refresh backs off when Discord fails, instead of retrying on every view
store.clear(); discordDown = true; discordCalls = 0;
sqlite.exec("UPDATE profiles SET roles_at = 0 WHERE handle = 'alice'");
for (let i = 0; i < 10; i++) { await call('/api/profiles/alice', { headers: { 'CF-Connecting-IP': '198.51.100.' + i } }); await settle(); }
ok(discordCalls <= 1, `Discord outage: 10 views triggered ${discordCalls} lookup(s)`);
ok(Date.now() - sqlite.prepare("SELECT roles_at FROM profiles WHERE handle = 'alice'").get().roles_at > 5 * 3600000, 'retry scheduled ~15 minutes out');
discordDown = false;

// Checkout requires the Member role
store.clear();
const checkout = (cookie) => call('/api/membership/checkout', { method: 'POST', body: '{"tier":"gold"}', headers: { Cookie: cookie, Origin: 'https://naser.trade', 'Content-Type': 'application/json' } });
r = await checkout(carol);
ok(r.status === 403 && stripeCalls === 0, 'no Member role: cannot start a checkout');
ok((await checkout(alice)).status === 200 && stripeCalls === 1, 'verified member can check out');

// Canonical host and headers
r = await call('/u/alice?x=1', {}, 'www.naser.trade');
ok(r.status === 308 && r.headers.get('location') === 'https://naser.trade/u/alice?x=1', 'www redirects to the canonical host');
r = await call('/');
const csp = r.headers.get('content-security-policy') || '';
ok(/script-src 'self'/.test(csp) && /frame-ancestors 'none'/.test(csp) && /object-src 'none'/.test(csp) && !/script-src[^;]*(unsafe-inline|unsafe-eval)/.test(csp), 'strict Content-Security-Policy on pages');
ok(r.headers.get('cross-origin-opener-policy') === 'same-origin', 'COOP set');
const html = await r.text();
ok(!/<script>|\son[a-z]+="/i.test(html), 'no inline scripts or inline event handlers (CSP-safe)');
ok(!/mailto:/i.test(html), 'no email links');

// Role badges: every real role, staff highlighted, spacer/bot-managed roles skipped, fresh on Discord sign-in
{
  const roleList = [
    { id: '700000000000000001', name: 'Owner', position: 12, color: 0xf1c40f },
    { id: '700000000000000002', name: 'Bots', position: 11, color: 0xa84300 },
    { id: '700000000000000003', name: '.', position: 10, color: 0xc7c7c7 },
    { id: '700000000000000004', name: 'Admin', position: 8, color: 0x0d0d0d, permissions: '8' },
    { id: '700000000000000005', name: 'Staff', position: 7, color: 0x71368a },
    { id: '700000000000000006', name: 'Ticket Tool', position: 6, color: 0, managed: true },
    { id: '700000000000000007', name: 'Helpers', position: 5, color: 0, permissions: String(1n << 40n) },
    { id: MEMBER, name: 'Member', position: 3, color: 0x206694 },
    { id: '700000000000000008', name: 'Verified', position: 2, color: 0 }
  ];
  const staffUser = '600000000000000001';
  let held = roleList.map((r) => r.id);
  const before = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    const u = String(url);
    if (u.endsWith('/roles') && !u.includes('/members/')) return Response.json(roleList);
    if (u.endsWith(`/members/${staffUser}`)) return Response.json({ roles: held, user: { avatar: null } });
    if (u.endsWith('/oauth2/token')) return Response.json({ access_token: 'at' });
    if (u.endsWith('/users/@me')) return Response.json({ id: staffUser, username: 'staffer' });
    if (u.includes('/guilds/') && init?.method === 'PUT') return new Response(null, { status: 204 });
    return before(url, init);
  };
  store.clear();
  const staffCookie = cookieFor(staffUser);
  const saved = await (await put(staffCookie, { handle: 'staffer', displayName: 'Staffer' })).json();
  const names = saved.roles.map((r) => r.name);
  ok(JSON.stringify(names) === JSON.stringify(['Owner', 'Bots', 'Admin', 'Staff', 'Helpers', 'Member', 'Verified']), 'every real role shown; "." and integration-managed roles skipped');
  const staffFlags = Object.fromEntries(saved.roles.map((r) => [r.name, r.staff]));
  ok(staffFlags.Owner && staffFlags.Admin && staffFlags.Staff && staffFlags.Helpers && !staffFlags.Member && !staffFlags.Bots, 'Owner, Admin (Administrator permission), Staff and moderator-permission roles marked staff');
  ok(saved.roles.find((r) => r.name === 'Admin').color === '#0d0d0d', 'dark role colors kept');

  // Promote/demote in Discord, then sign in: badges update immediately (cache bypassed)
  held = [MEMBER];
  await call('/api/profiles/staffer'); // warms the 30 s cache with the old roles? (no: profile reads DB) – sign-in must be fresh anyway
  const login = await call('/auth/discord');
  const state = login.headers.get('set-cookie').match(/naser_oauth=([^;]+)/)[1];
  await call(`/auth/discord/callback?code=c&state=${state}`, { headers: { Cookie: 'naser_oauth=' + state } });
  const after = JSON.parse(sqlite.prepare("SELECT roles FROM profiles WHERE handle = 'staffer'").get().roles).map((r) => r.name);
  ok(JSON.stringify(after) === JSON.stringify(['Member']), 'signing in with Discord re-syncs badges straight away');
  globalThis.fetch = before;
}

// Guide page
{
  const guide = await call('/guide');
  const body = await guide.text();
  ok(guide.status === 200 && /How it works\./.test(body) && guide.headers.get('content-security-policy'), '/guide is served with the security headers');
  // v4: the only script allowed is the same-origin Updates loader; no inline scripts, handlers or email links.
  const scripts = body.match(/<script[^>]*>/gi) || [];
  ok(scripts.length === 1 && /^<script src="\/updates\.js\?v=[0-9a-f]{10}" defer>$/.test(scripts[0]) && !/<script[^>]*>[^<]/i.test(body) &&
    !/\son[a-z]+="|mailto:/i.test(body), 'guide has only the updates.js script, no inline scripts, handlers or email links');
  ok(/\/u\/naser/.test(body) && !/KPvVC7GCtz/.test(body) && !/discord\.gg\//.test(body), 'guide sends every outbound link through the NASER Hub');
  ok((await (await call('/sitemap.xml')).text()).includes('https://www.naser.trade/guide'), 'guide is in the sitemap');
}

// Promo codes (e.g. FIRST72) can be entered at Stripe checkout
{
  const before = globalThis.fetch;
  let body = null;
  globalThis.fetch = async (url, init) => {
    const u = String(url);
    if (u.includes('checkout/sessions')) { body = new URLSearchParams(init.body); return Response.json({ url: 'https://checkout.stripe.com/x' }); }
    return before(url, init);
  };
  store.clear();
  const r = await call('/api/membership/checkout', { method: 'POST', body: '{"tier":"gold"}', headers: { Cookie: alice, Origin: 'https://naser.trade', 'Content-Type': 'application/json' } });
  ok(r.status === 200 && body?.get('allow_promotion_codes') === 'true', 'checkout lets members enter promo codes');
  globalThis.fetch = before;
}

// v3 welcome popup: present, CSP-safe, explains the site, only one Discord invite
{
  const home = await (await call('/home')).text();
  ok(/<dialog id="welcome"/.test(home) && /Welcome to Naser Services/.test(home), 'homepage has the v3 welcome popup');
  ok(/id="welcome-open"/.test(home), 'footer can reopen the welcome popup');
  ok(!/<script>|\son[a-z]+="/i.test(home), 'welcome popup adds no inline script');
  const invites = home.match(/discord\.gg\/[A-Za-z0-9]+/g) || [];
  ok(invites.every((i) => i === 'discord.gg/6q2w4ks72c'), 'every Discord link is the main invite');
}

// Claim-your-name check
{
  const check = async (h) => (await call('/api/profiles-available?handle=' + encodeURIComponent(h))).json();
  ok((await check('naser')).available === false, 'name check: existing/reserved name unavailable');
  ok((await check('admin')).reason === 'reserved', 'name check: reserved names flagged');
  ok((await check('N a s e r')).valid === false, 'name check: invalid names rejected');
  const fresh = await check('brand_new_42');
  ok(fresh.valid === true && fresh.available === true, 'name check: free name available (200, no 404)');
  ok((await (await call('/home')).text()).includes('id="claim-form"'), 'homepage opens with the claim-your-name box');
}

// Profile link previews (Discord/X unfurls)
{
  sqlite.exec("DELETE FROM profiles WHERE handle = 'naser'; UPDATE profiles SET uid = 9999 WHERE uid = 1"); // a fresh database: no owner page yet, UID 1 free
  await put(owner, { handle: 'naser', displayName: 'Naser', bio: 'Builder & trader' });
  ok(sqlite.prepare("SELECT uid FROM profiles WHERE handle = 'naser'").get()?.uid === 1, '@naser gets UID 1 when the owner creates the page and UID 1 is free');
  const page = await (await call('/u/naser')).text();
  ok(/<meta property="og:title" content="Naser \(@naser\) · UID \d+">/.test(page), 'profile link unfurls with name, handle and UID');
  ok(/og:description" content="Builder &amp; trader/.test(page), 'profile unfurl uses the bio (escaped)');
  ok(/<link rel="canonical" href="https:\/\/naser.trade\/u\/naser">/.test(page), 'profile unfurl has canonical URL');
  sqlite.exec(`UPDATE profiles SET display_name = '"><script>alert(1)</script>', bio = '<img src=x onerror=alert(1)>' WHERE handle = 'naser'`);
  store.clear(); // direct database edits show up once the 60-second edge copy of the page has expired
  const evil = await (await call('/u/naser')).text();
  ok(!/<script>alert|<img src=x/.test(evil) && /&lt;script&gt;/.test(evil), 'profile unfurl escapes HTML in names and bios');
  ok(!/og:title/.test(await (await call('/u/nobody_here_1')).text()), 'unknown profile gets the generic card');
  const home = await (await call('/home')).text();
  ok(home.includes("og:title\" content=\"Naser Services (NASER HQ) | Your own page, one link\"") && /theme-color" content="#7868ff"/.test(home), "homepage link card updated");
  const schema = JSON.parse(home.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1]);
  ok(schema["@graph"].length === 2 && schema["@graph"].every((v) => v.name === "Naser Services" && v.alternateName === "NASER HQ" && v.url === "https://www.naser.trade/"), "homepage schema identifies Naser Services and its canonical domain");
}

// Cache-busting: pages reference versioned CSS/JS, and versioned URLs still resolve
{
  const home = await (await call('/home')).text();
  const css = home.match(/href="(\/styles\.css\?v=[0-9a-f]{10})"/);
  const js = home.match(/src="(\/site\.js\?v=[0-9a-f]{10})"/);
  ok(css && js, 'homepage links versioned styles.css and site.js');
  ok(css && (await call(css[1])).status === 200 && js && (await call(js[1])).status === 200, 'versioned asset URLs are served');
  const prof = await (await call('/u/naser')).text();
  ok(/\/profile\.js\?v=[0-9a-f]{10}/.test(prof) && /\/styles\.css\?v=/.test(prof), 'profile page links versioned assets');
}
