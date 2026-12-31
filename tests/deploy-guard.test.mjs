import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { root } from "./helpers.mjs";

const run = (args, env) => spawnSync(process.execPath, args, { cwd: root, encoding:"utf8", env:{PATH:process.env.PATH,...env}});
for (const [site,worker] of Object.entries({root:"naser-trade",hub:"naser-hub",hq:"naser-hub"})) {
 test(site+" allows local builds and only exact main deployment targets",async()=>{
  let guard = ["scripts/deploy-guard.mjs",site];
  const base={WORKERS_CI:"1",WORKERS_CI_BRANCH:"main",DEPLOY_SITE:site,WRANGLER_CI_OVERRIDE_NAME:worker};
  for(const override of [{WORKERS_CI_BRANCH:"feature/test"},{WORKERS_CI_BRANCH:""},{DEPLOY_SITE:""},{WRANGLER_CI_OVERRIDE_NAME:"wrong"},{WRANGLER_CI_OVERRIDE_NAME:""}]){
   assert.equal(run(guard,{...base,...override}).status,1);
  }
  assert.equal(run(guard,base).status,0);
  assert.equal(run(guard,{}).status,0);
  if(site!=="root")assert.match(await readFile(join(root,site,"wrangler.toml"),"utf8"),new RegExp('command = "node \\.\\./scripts/deploy-guard\\.mjs '+site+'"'));
 });
}
