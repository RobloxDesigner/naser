// Cloudflare Worker integration. Never derive approval or identity from browser form data.
// Import only this file and its runtime dependencies, not the fixture or tools.
import {withMarketplace,eraseAccount,purge} from './market.mjs';
export const installMarket=(current,verifiedUserId)=>{
 const adapter=withMarketplace(current,{
   async identity(req,env,ctx){
     // Pass the canonical *verified server session* resolver, not an ID header.
     const uid=await verifiedUserId(req,env,ctx);
     if(!uid||typeof uid!=='string')return null;
     const grant=await env.MARKET_DB.prepare(
       'SELECT role FROM mk_permissions WHERE uid=? AND expires>unixepoch() AND disabled=0'
     ).bind(uid).first();
     return {uid,marketAdult:!!grant,inGoodStanding:!!grant,marketModerator:grant?.role==='reviewer'};
   },
   async limit(uid,action,env){
     const category=action==='upload'?'media':action==='report'?'safety':'writes';
     return (await env.MARKET_LIMIT.limit({key:category+':'+uid})).success===true;
   },
   async normalizeMedia(src,type,env){
     // Isolated service must decode, re-encode, restrict duration/metadata, scan and quarantine.
     const res=await env.MARKET_SANITIZER.fetch('https://media.internal/clean',{
       method:'POST',headers:{'content-type':type},body:src,redirect:'error'});
     if(!res.ok||res.headers.get('x-scan-result')!=='pass')return null;
     const len=Number(res.headers.get('content-length'));
     if(!(len>0&&len<=20971520))return null;
     return {mime:res.headers.get('content-type'),bytes:new Uint8Array(await res.arrayBuffer())};
   },
   async urgent(input,env){
     const result=await env.MARKET_SAFETY.fetch('https://safety.internal/notices',{
       method:'POST',redirect:'error',headers:{'content-type':'application/json'},body:JSON.stringify(input)});
     return result.ok&&(await result.json()).recorded===true;
   }
 });
 return {...adapter,async fetch(req,env,ctx){
  const needed=['MARKET_LIMIT','MARKET_DB','MARKET_MEDIA','MARKET_SANITIZER','MARKET_SAFETY'];
  if(needed.some(k=>!env[k])||typeof verifiedUserId!=='function'||env.MARKET_STATUS!=='classifieds')return current.fetch(req,env,ctx);
  return adapter.fetch(req,env,ctx);
 }};
};
// Add this to the durable account erasure job before declaring completion.
export async function eraseMarketAccount(env,uid){
 await eraseAccount(env,uid);
 await env.MARKET_DB.prepare('DELETE FROM mk_permissions WHERE uid=?').bind(uid).run();
}
// Call from the existing scheduled jobs, rather than replacing any current handlers.
export async function cleanupMarket(env){
 await env.MARKET_DB.prepare("UPDATE mk_items SET status='ended' WHERE status='live' AND expires<=unixepoch()").run();
 await purge(env);
}
