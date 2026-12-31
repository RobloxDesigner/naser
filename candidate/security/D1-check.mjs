// Metadata only. Never creates or restores a database. Use an authorized pinned local Wrangler CLI.
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
import {readFileSync} from 'node:fs';
const [cli,db]=process.argv.slice(2);
function run(args){
 return execFileSync(process.execPath,[resolve(cli),...args],{timeout:30000,encoding:'utf8',stdio:['ignore','pipe','ignore'],env:{...process.env,CI:'1',WRANGLER_SEND_METRICS:'false'}});
}
try{
 if(!cli||!/wrangler\.js$/i.test(cli)||!/^[a-zA-Z0-9][\w-]{0,62}$/.test(db||'')||!db)throw Error();
 const txt=readFileSync('wrangler.toml','utf8');
 if(!/^name\s*=\s*["']naser-trade["']\s*$/m.test(txt)||!txt.split(/\r?\n/).some(t=>t.trim()==='database_name = "'+db+'"'))throw Error();
 const releases=JSON.parse(run(['deployments','list','--name','naser-trade','--json']));
 const deployment=releases.sort((a,b)=>Date.parse(b.created_on)-Date.parse(a.created_on))[0];
 if(deployment.versions.length!==1||deployment.versions[0].percentage!==100)throw Error();
 const version=JSON.parse(run(['versions','view',deployment.versions[0].version_id,'--name','naser-trade','--json']));
 const catalog=JSON.parse(run(['d1','list','--json']));
 const did=catalog.find(v=>v.name===db)?.uuid;
 if(!did||!version.resources.bindings.some(v=>v.type==='d1'&&v.id===did))throw Error();
 for (const minutes of [0,60]){
  const ago=new Date(Date.now()-minutes*60000).toISOString();
  const answer=run(['d1','time-travel','info',db,'--timestamp='+ago,'--json']);
  const meta=JSON.parse(answer);
  if(typeof meta.bookmark!=='string'||meta.bookmark.length<5)throw Error();
  console.log(minutes?'Earlier recovery point found (one hour ago).':'Current recovery point found.');
 }
 console.log('Active D1 matched. No production restore or row reads performed.');
}catch{console.error('INCONCLUSIVE: check active Worker binding, matching config, Wrangler version and login. Nothing restored.');process.exitCode=2}
