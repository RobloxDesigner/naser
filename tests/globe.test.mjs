import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
let failed = 0;
const ok = (cond, name) => { console.log(`${cond ? 'ok' : 'FAIL'} ${name}`); if (!cond) failed++; };

// The globe is COBE (MIT) wrapped with globe.js into one plain, same-origin script by build.mjs.
const vendor = readFileSync(root + '/vendor/cobe.js', 'utf8');
ok(/^\/\*! cobe@2\./.test(vendor), 'vendor/cobe.js names the COBE 2.x version it came from');
ok(/export\s*\{\s*\w+\s+as\s+default\s*\}\s*;?\s*$/.test(vendor), 'vendor/cobe.js ends with its default export, which build.mjs rewrites');
ok(/MIT License/i.test(readFileSync(root + '/vendor/cobe.LICENSE', 'utf8')), 'COBE license text is kept next to the vendored file');

const script = readFileSync(root + '/dist/public/globe.js', 'utf8');
ok(script.includes('createGlobe') && script.includes('globe-wrap'), 'dist globe.js has COBE and the globe code');
ok(!/\bexport\s*\{/.test(script) && !/\bexport\s+default\b/.test(script) && !/^\s*import\s/m.test(script), 'dist globe.js has no ES module syntax');
ok(script.startsWith('(() => {') && script.trimEnd().endsWith('})();'), 'dist globe.js is one self-contained function (no globals)');

const headers = readFileSync(root + '/dist/public/_headers', 'utf8');
ok(/\/globe\.js\n\s+Cache-Control: public, max-age=31536000, immutable/.test(headers), 'globe.js is cached for a year (it is linked with a content hash)');

const src = readFileSync(root + '/dist/server/index.js', 'utf8');
const worker = (await import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'))).default;
const r = await worker.fetch(new Request('https://www.naser.trade/home'), { SITE_ORIGIN: 'https://www.naser.trade' }, { waitUntil() {} });
const html = await r.text();
const csp = r.headers.get('content-security-policy') || '';
ok(/<script src="\/globe\.js\?v=[0-9a-f]{10}" defer><\/script>/.test(html), 'homepage loads globe.js with a content hash');
ok(/<figure id="globe-wrap" class="globe" aria-hidden="true"><canvas id="globe"><\/canvas><\/figure>/.test(html), 'homepage has the decorative globe canvas, hidden from screen readers');
ok(/script-src 'self'/.test(csp) && !/script-src[^;]*unsafe/.test(csp), 'the CSP still only allows same-origin scripts (no unsafe-inline or unsafe-eval)');

if (failed) process.exit(1);
