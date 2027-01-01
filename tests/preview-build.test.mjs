import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {root} from './helpers.mjs';
import {deployBlocked} from '../scripts/deploy-guard.mjs';
import {enhance, shellAsset, fallbackLink} from '../candidate/release/creator-shell.mjs';
import {packStudio} from '../candidate/release/pack-profile-studio.mjs';
import vm from 'node:vm';
const ui='<html><head></head><body class="glass naser-repaired"><header class="topbar"></header><section class="nr-hero"></section><main id="main"></main><footer class="wrap footer"></footer></body></html>';

test('preview compilation is separate from three fail-closed Wrangler hooks',()=>{
 const build=readFileSync(join(root,'scripts/build.mjs'),'utf8');
 assert.match(build,/checkBuildFiles\("root"\)/);
 assert.doesNotMatch(build,/stopIfBlocked|wrangler deploy/);
 for(const [site,name] of [['root','naser-trade'],['hub','naser-hub'],['hq','naser-hub']]){
  const cfg=readFileSync(join(root,site==='root'?'':site,'wrangler.toml'),'utf8');
  assert.match(cfg,new RegExp('command = "node (?:[.][.]/)?scripts/deploy-guard[.]mjs '+site+'(?: && node scripts/build[.]mjs)?"'));
  assert.ok(deployBlocked(site,{WORKERS_CI:'1',WORKERS_CI_BRANCH:'review/ui',DEPLOY_SITE:site,WRANGLER_CI_OVERRIDE_NAME:name}));
  assert.ok(deployBlocked(site,{WORKERS_CI:'1',WORKERS_CI_BRANCH:'main',DEPLOY_SITE:site,WRANGLER_CI_OVERRIDE_NAME:'naser-llc-connector'}));
 }
});
test('packed release keeps private module external and contains both public modules once',async()=>{
 const src=await packStudio();
 assert.match(src,/from ".\/active.mjs"/);
 assert.doesNotMatch(src,/from ".\/(?:creator-shell|profile-studio).mjs"/);
 assert.equal(src.split('function profileStudioRoute(').length,2);
 assert.equal(src.split('function enhance(').length,2);
 assert.ok(src.includes('protect(release'));
});
test('one top nav, real builder, Dashboard and Studio retained, no active payment buttons',()=>{
 const out=enhance('/',ui);
 assert.equal(out,enhance('/',out));assert.equal(out.split('aria-label="Main navigation"').length,2);
 for(const key of ['/','/messages','/hub','/profile-studio','/home?view=builder#claim','/join','/updates','/support'])
  assert.ok(out.includes('href="'+key+'"'));
 assert.ok(!out.includes('data-tier='));
 assert.equal(enhance('/','untouched'),'untouched');
});
test('single rendering mode for the page builder; hidden React routes do not replace the form',()=>{
 const html=ui.replace('<head>','<head><script type="module" src="/naser-app/naser-app-nr5.js"></script>');
 const out=enhance('/home',html,'builder');
 assert.match(out,/nr-legacy nr-builder/);assert.doesNotMatch(out,/naser-app-nr5/);
 assert.match(enhance('/home',html),/naser-app-nr5/);
});
test('deduplicated community card and commands; dashboard has no obsolete launch date',()=>{
 const legacy=ui.replace('</main>','<section id="discord-communities"><a href="https://discord.gg/expired">Join</a></section><a href="/updates">News</a><section id="commands" class="card"><section id="commands" class="card"></section></main>');
 const page=enhance('/home',legacy);
 assert.doesNotMatch(page,/discord\.gg/);assert.match(page,/href="\/updates"/);
 assert.equal(page.split('id="commands"').length,2);
 const dash=enhance('/dashboard',ui.replace('</main>','Christmas beta plan.<p>Candidate build work is planned for Dec 25</p></main>'));
 assert.doesNotMatch(dash,/Christmas|Dec 25/);
 assert.equal(fallbackLink('/updates'),'/guide#updates');
 assert.equal(fallbackLink('/payments'),'/shop#membership');
 assert.equal(fallbackLink('/quote'),'/website#website-inquiry');
 assert.equal(fallbackLink('/api/membership/checkout'),null);
});
test('analytics opt-in precedes the legacy module, public tools compile and accept reads only',async()=>{
 const page=enhance('/',ui.replace('<head>','<head><script type="module" src="/naser-analytics-v5.js"></script>'));
 assert.doesNotMatch(page,/src="\/naser-analytics-v5.js"/);
 assert.match(page,/data-nh-analytics/);
 for(const path of ['/naser-interface-v2-tools.js','/naser-interface-v2.js','/naser-interface-v2.css']){
  const request=method=>shellAsset(new Request('https://naser.trade'+path,{method}));
  const body=await request('GET').text();if(path.endsWith('.js'))new vm.Script(body);
  assert.equal(request('POST').status,405);assert.equal(await request('HEAD').text(),'');
 }
});
