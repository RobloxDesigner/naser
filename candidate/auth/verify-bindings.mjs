// Run only from the verified Windows source. This tool never starts Cloudflare login, installs packages, prints secret values or changes settings.
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
function list(args) {
 const bytes=execFileSync(process.execPath,[resolve(process.argv[2]),...args,'--name','naser-trade','--json'],
   {encoding:'utf8',timeout:35000,stdio:['ignore','pipe','ignore'],env:{...process.env,WRANGLER_SEND_METRICS:'false',CI:'1'}});
 return JSON.parse(bytes);
}
function current(){
 const deployments=list(['deployments','list']);
 const newest=deployments.sort((a,b)=>Date.parse(b.created_on)-Date.parse(a.created_on))[0];
 if (newest?.versions?.length!==1||newest.versions[0].percentage!==100)throw Error('Multiple active versions');
 return newest.versions[0].version_id;
}
try{
 if(!process.argv[2]||!/wrangler\.js$/i.test(process.argv[2])||!/^name\s*=\s*["']naser-trade["']\s*$/m.test(readFileSync('wrangler.toml','utf8')))throw Error();
 const id=current(),ver=list(['versions','view',id]),bindings=ver?.resources?.bindings;
 if(!Array.isArray(bindings)||current()!==id)throw Error();
 const wanted=['SQUARE_PRODUCTION_TOKEN','SQUARE_PRODUCTION_WEBHOOK_KEY','DISCORD_CLIENT_SECRET','DISCORD_BOT_TOKEN','SESSION_SECRET'];
 let ok=true;
 for(const key of wanted){
   const secret=bindings.some(x=>x.name===key&&x.type==='secret_text');
   if(!secret)ok=false;
   console.log(key,secret?'secret binding found':'required secret binding not confirmed');
 }
 console.log('Worker version:',id);
 console.log('Review gate URL binding:',bindings.some(x=>x.name==='SQUARE_PRODUCTION_NOTIFICATION_URL')?'present':'absent');
 console.log('Bindings cannot confirm validity, delivery or approval.');
 if(!ok)process.exitCode=2;
}catch{console.error('Blocked: verify project, current deployment, local Wrangler and authorized Cloudflare session.');process.exitCode=2}
