// Test only, no Cloudflare network or credential access.
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
const tmp=mkdtempSync(join(tmpdir(),'d1-test-'));
try{
 writeFileSync(join(tmp,'wrangler.toml'),'name = "naser-trade"\n[[d1_databases]]\ndatabase_name = "fixture"\n');
 writeFileSync(join(tmp,'wrangler.js'),`
const arg=process.argv.slice(2), cmd=arg.slice(0,2).join(' ');
const res={
 'deployments list':[{created_on:'2026-12-31',versions:[{percentage:100,version_id:'test-only'}]}],
 'versions view':{resources:{bindings:[{type:'d1',id:'test-id'}]}},
 'd1 list':[{name:'fixture',uuid:process.env.MISMATCH?'different':'test-id'}],
 'd1 time-travel':arg[2]==='info'?{bookmark:'do-not-display-marker'}:null
}; if(!res[cmd])process.exit(1);console.log(JSON.stringify(res[cmd]));`);
 const check=(env={})=>spawnSync(process.execPath,[fileURLToPath(new URL('./D1-check.mjs', import.meta.url)),join(tmp,'wrangler.js'),'fixture'],{cwd:tmp,env,encoding:'utf8'});
 const ok=check();assert.equal(ok.status,0);assert.match(ok.stdout,/Earlier recovery point/);assert.doesNotMatch(ok.stdout,/do-not-display-marker/);
 assert.equal(check({MISMATCH:'yes'}).status,2);
 console.log('PASS binding match and mismatch, bookmark redaction (mock Wrangler)');
}finally{rmSync(tmp,{recursive:true,force:true})}
