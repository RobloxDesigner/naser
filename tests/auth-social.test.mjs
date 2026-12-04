// Social OAuth (Google / Facebook / Apple). Run after `node build.mjs`.
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
const src = readFileSync(root + '/dist/server/index.js', 'utf8');
const worker = (await import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'))).default;
const sqlite = new DatabaseSync(':memory:');
sqlite.exec(readFileSync(root + '/migrations/0016_auth_identities.sql', 'utf8'));
const mk = (sql, args = []) => ({
  bind: (...a) => mk(sql, a),
  first: async () => sqlite.prepare(sql).get(...args) ?? null,
  run: async () => {
    const info = sqlite.prepare(sql).run(...args);
    return { meta: { changes: info.changes, last_row_id: Number(info.lastInsertRowid) } };
  },
  all: async () => ({ results: sqlite.prepare(sql).all(...args) })
});
const env = {
  ASSETS: { fetch: async () => new Response('ok') },
  DB: { prepare: (s) => mk(s) }, SITE_ORIGIN: 'https://naser.trade', SESSION_SECRET: 'sess',
  GOOGLE_CLIENT_ID: 'gid', GOOGLE_CLIENT_SECRET: 'gsec',
  FACEBOOK_APP_ID: 'fid', FACEBOOK_APP_SECRET: 'fsec',
  APPLE_CLIENT_ID: 'aid', APPLE_CLIENT_SECRET: 'asec'
};
const hostOf = (url) => { try { return new URL(String(url)).hostname; } catch { return ''; } };
const pathOf = (url) => { try { return new URL(String(url)).pathname; } catch { return ''; } };
globalThis.fetch = async (url) => {
  const host = hostOf(url);
  const path = pathOf(url);
  if (host === 'oauth2.googleapis.com' && path === '/token') return Response.json({ access_token: 'gat' });
  if (host === 'openidconnect.googleapis.com') return Response.json({ sub: 'g-sub-1', name: 'G User', email: 'g@example.com' });
  if (host === 'graph.facebook.com' && path.endsWith('/oauth/access_token')) return Response.json({ access_token: 'fat' });
  if (host === 'graph.facebook.com' && path.endsWith('/me')) return Response.json({ id: 'f-1', name: 'F User', email: 'f@example.com' });
  if (host === 'appleid.apple.com' && path === '/auth/token') {
    const payload = Buffer.from(JSON.stringify({ sub: 'a-sub-1', email: 'a@example.com' })).toString('base64url');
    return Response.json({ id_token: `hdr.${payload}.sig` });
  }
  return new Response('?', { status: 500 });
};
const ok = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok  ', m); };
const call = (path, init = {}) => worker.fetch(new Request('https://naser.trade' + path, init), env, { waitUntil() {} });
const cookieOf = (res, name) => {
  const all = typeof res.headers.getSetCookie === 'function' ? res.headers.getSetCookie() : [];
  const joined = all.length ? all : [res.headers.get('set-cookie')].filter(Boolean);
  const hit = joined.find((x) => x.startsWith(name + '='));
  return hit ? hit.split(';')[0] : '';
};

const me0 = await (await call('/api/me')).json();
ok(me0.providers?.google && me0.providers?.facebook && me0.providers?.apple && !me0.providers?.discord, 'exposes social providers without Discord stack');

const gLogin = await call('/auth/google');
ok(gLogin.status === 302 && hostOf(gLogin.headers.get('location')) === 'accounts.google.com', 'google login redirects');
const gst = cookieOf(gLogin, 'naser_oauth').slice('naser_oauth='.length);
const gcb = await call('/auth/google/callback?code=c&state=' + gst, { headers: { Cookie: 'naser_oauth=' + gst } });
const gsess = cookieOf(gcb, 'naser_session');
ok(gcb.status === 302 && gsess.startsWith('naser_session='), 'google callback sets session');
const gme = await (await call('/api/me', { headers: { Cookie: gsess } })).json();
ok(gme.user?.provider === 'google' && String(gme.user.id).startsWith('acct:'), 'google session is acct uid');

const aLogin = await call('/auth/apple');
const ast = cookieOf(aLogin, 'naser_oauth').slice('naser_oauth='.length);
const form = new URLSearchParams({ code: 'c', state: ast, user: JSON.stringify({ name: { firstName: 'Ann', lastName: 'Lee' } }) });
const acb = await call('/auth/apple/callback', {
  method: 'POST',
  headers: { Cookie: 'naser_oauth=' + ast, 'Content-Type': 'application/x-www-form-urlencoded' },
  body: form.toString()
});
ok(acb.status === 302 && cookieOf(acb, 'naser_session').startsWith('naser_session='), 'apple form_post callback sets session');

const fLogin = await call('/auth/facebook');
ok(fLogin.status === 302 && hostOf(fLogin.headers.get('location')) === 'www.facebook.com', 'facebook login redirects');
const fst = cookieOf(fLogin, 'naser_oauth').slice('naser_oauth='.length);
const fcb = await call('/auth/facebook/callback?code=c&state=' + fst, { headers: { Cookie: 'naser_oauth=' + fst } });
ok(fcb.status === 302 && cookieOf(fcb, 'naser_session').startsWith('naser_session='), 'facebook callback sets session');

console.log(process.exitCode ? 'auth-social FAILED' : 'auth-social passed');
