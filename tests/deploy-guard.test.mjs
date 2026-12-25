import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { root } from "./helpers.mjs";

const run = (args, env) => spawnSync(process.execPath, args, { cwd: root, encoding: "utf8", env: { PATH: process.env.PATH, ...env } });

test("Cloudflare builds stop unless DEPLOY_SITE names the site", async () => {
  // Only the blocked case runs the real build script, so dist/ is not rebuilt under other tests.
  const build = run(["scripts/build.mjs"], { WORKERS_CI: "1", WRANGLER_CI_OVERRIDE_NAME: "naser-hub" });
  assert.equal(build.status, 1);
  assert.match(build.stderr, /would publish the "root" site to naser-hub/);
  for (const site of ["hub", "hq"]) {
    const guard = "scripts/deploy-guard.mjs";
    assert.equal(run([guard, site], { WORKERS_CI: "1" }).status, 1);
    assert.equal(run([guard, site], { WORKERS_CI: "1", DEPLOY_SITE: "root" }).status, 1);
    assert.equal(run([guard, site], { WORKERS_CI: "1", DEPLOY_SITE: site }).status, 0);
    assert.equal(run([guard, site], {}).status, 0);
    assert.match(await readFile(join(root, site, "wrangler.toml"), "utf8"), new RegExp(`command = "node \\.\\./scripts/deploy-guard\\.mjs ${site}"`));
  }
});
