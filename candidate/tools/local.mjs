// In-memory storage and fixture identities only. NOT a production authentication system.
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {withMarketplace} from '../market.mjs';
import {normalizeMedia} from './clean.mjs';
export function harness(){
 const db=new DatabaseSync(':memory:');db.exec(readFileSync(new URL('../schema.sql',import.meta.url),'utf8'));
 const prepare=(s,args=[])=>{
  const stmt=db.prepare(s);
  return {bind(...args){return prepare(s,args)},first(){return stmt.get(...args)},all(){return {results:stmt.all(...args)}},run(){return {meta:stmt.run(...args)}}}
 };
 const files=new Map();
 const env={MARKET_STATUS:'test',MARKET_DB:{prepare,batch(seq){db.exec('BEGIN');try{const out=seq.map(s=>s.run());db.exec('COMMIT');return out}catch(e){db.exec('ROLLBACK');throw e}}},
 MARKET_MEDIA:{put:(id,b)=>files.set(id,b),get:id=>files.has(id)?{body:files.get(id)}:null,delete:id=>files.delete(id)}};
 let viewer=null,throttled=false;
 const worker=withMarketplace({async fetch(req){
  const k={'/':'index','/home':'home','/dashboard':'dashboard','/website':'website'}[new URL(req.url).pathname];
  if(!k)return new Response('No page',{status:404});
  try{return new Response(readFileSync(new URL('../fixture/'+k+'.html',import.meta.url)),{headers:{'Content-Type':'text/html'}})}catch{return new Response('<div class="nr-hero-side"></div><div id="naser-react-app"></div><nav class="dz-nav" aria-label="Member menu"></nav>',{headers:{'Content-Type':'text/html'}})}
 }},{identity:async()=>viewer?{uid:viewer,marketAdult:viewer!=='teen',inGoodStanding:true,marketModerator:viewer==='reviewer'}:null,limit:async()=>!throttled,urgent:async data=>data.email.endsWith("@example.invalid"),normalizeMedia});
 function as(id){viewer=id}
 const fetch=(p,o={},base='https://market.test')=>worker.fetch(new Request(base+p,o),env,{});
 async function api(p,x,extra={}){
 const r=await fetch('/api/marketplace/'+p,x===undefined?extra:{method:'POST',body:JSON.stringify(x),headers:{'content-type':'application/json','X-Market':'1',Origin:'https://market.test'},...extra});
 return [r.status,await r.json()]}
 return {as,api,db,env,files,fetch,limit:v=>throttled=v};
}
