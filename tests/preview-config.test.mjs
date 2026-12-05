// Workers Builds runs `npx wrangler preview` with no --config flag. The committed
// wrangler.toml has to make that succeed, and must refuse to deploy placeholders.
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
const ok = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok  ', m); };

const toml = readFileSync(root + '/wrangler.toml', 'utf8');
const ignore = readFileSync(root + '/.gitignore', 'utf8');
const lines = toml.split(/\r?\n/);
const previewLine = lines.findIndex((line) => line === 'previews = {}');
const varsHeader = lines.findIndex((line) => line === '[vars]');
ok(previewLine > 0 && varsHeader > previewLine, 'previews is an empty top-level table, not nested under [vars]');
ok(toml.includes('command = "node tools/cloudflare-build.mjs"'), 'preview builds the site before upload');
ok(toml.includes('REPLACE_WITH_YOUR_D1_DATABASE_ID') && !/sk_live_|whsec_|xoxb-/.test(toml), 'committed config has placeholders and no live secrets');
ok(!/^wrangler\.toml$/m.test(ignore) && /^wrangler\.local\.toml$/m.test(ignore), 'production config stays gitignored and the preview config is committed');

const refused = spawnSync(process.execPath, ['tools/cloudflare-build.mjs'], {
  cwd: root, env: { ...process.env, WRANGLER_COMMAND: 'deploy' }, encoding: 'utf8'
});
ok(refused.status === 1 && /Refusing to deploy/.test(refused.stderr + refused.stdout), 'wrangler deploy of the preview config is refused');
