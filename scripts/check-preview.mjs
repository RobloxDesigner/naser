// Non-publishing checks for Cloudflare Workers Builds. This script never
// invokes a deploy command, uploads an asset or reads a provider credential.
import {spawnSync} from 'node:child_process';
import {readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {checkBuildFiles,checkTrackedFiles} from './secret-guard.mjs';
import {packStudio} from '../candidate/release/pack-profile-studio.mjs';

const root=fileURLToPath(new URL('..',import.meta.url));
function run(args,input) {
 const result=spawnSync(process.execPath,args,{cwd:root,stdio:[input?'pipe':'ignore','inherit','inherit'],input});
 if(result.error)throw result.error;
 if(result.status!==0)throw Error('Preview validation failed: '+args.join(' '));
}
checkTrackedFiles();
for(const site of ['root','hub','hq'])checkBuildFiles(site);
run(['scripts/build.mjs']);
for(const file of ['dist/server/index.js','hq/src/entry.mjs','hub/src/hub-entry.mjs'])run(['--check',file]);
run(['--input-type=module','--check'],await packStudio());
const suites=['candidate/release','candidate/security','candidate/auth','candidate/auth/shop']
 .flatMap(d=>readdirSync(join(root,d)).filter(f=>f.endsWith('.test.mjs')).map(f=>join(d,f)));
run(['--test',...suites]);
console.log('Preview validated locally. No release or upload performed.');
