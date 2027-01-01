// Private binding adapter. No public entrypoint, live provider, or default memory storage.
import {canonicalUid,subscription} from './alerts.mjs';
const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
const blank=()=>({email:false,push:false,subscription:null,emailAddress:null});
const plain=v=>v&&typeof v==='object'&&!Array.isArray(v);
const eligible=a=>a?.active===true&&a?.alertsAllowed===true;
const validEmail=a=>eligible(a)&&a.emailVerified===true&&typeof a.email==='string'&&
 a.email.length<=254&&/^[^\s@]+@[^\s@]+$/.test(a.email);
const sameAccount=(a,uid)=>canonicalUid(a?.uid)===uid;
const validHandle=h=>typeof h==='string'&&/^[a-z0-9_.-]{1,64}$/.test(h);
/**
 * deps.storage.withAccount(uid, callback): atomic per-user serialized transaction (or
 * Durable Object), callback receives {read(),write(state)}. Serialize delivery and
 * consent changes as well. deps.storage.claimInquiry(id,uid,channel): durable
 * atomic dedup/quota check. Never delete dedup while event remains eligible.
 * deps.account(uid): trusted account, {uid,active,alertsAllowed,emailVerified,email}.
 * deps.resolveInquiry(handle): trusted committed {id,uid,handle,createdAt}; must
 * return null for stale/reassigned/ambiguous handles, non-new event or hidden owner.
 * deps.email.send({to,text,unsubscribeToken,id}) and sign/verifyUnsubscribe:
 * purpose-bound signed expiring single-purpose token; never echo private values.
 * deps.push.send({subscription,id}): generic prompt, no arbitrary payload; provider
 * must validate endpoint ownership, point, allowlist/restrict network, no redirects.
 * deps.push.verifySubscription(uid,sub): validates possession and device uniqueness.
 */
export function createAlertsService(deps){
 const off={email:false,push:false,emailReady:false,pushReady:false};
 const now=deps.now||Date.now;
 function readiness(a){
  const emailReady=Boolean(validEmail(a)&&deps.email?.send&&deps.signUnsubscribe&&deps.verifyUnsubscribe);
  const pushReady=Boolean(eligible(a)&&deps.push?.send&&deps.push?.verifySubscription&&deps.push.publicKey);
  return {emailReady,pushReady,...(pushReady?{publicKey:deps.push.publicKey}:{})};
 }
 function projection(a,s){
   const ready=readiness(a);
   return {email:!!(s.email&&s.emailAddress===a?.email&&validEmail(a)),push:!!(s.push&&s.subscription&&eligible(a)),...ready};
 }
 const transact=(uid,fn)=>deps.storage.withAccount(uid,async tx=>fn(tx,(await tx.read())||blank()));
 return {async fetch(req){
  try {
   const url=new URL(req.url);
   if(url.origin!=='https://alerts.internal'||req.method!=='POST'||url.search)return json({},404);
   if(Number(req.headers.get('content-length'))>8192)return json({},400);
   const body=await req.text();
   if(body.length>8192)return json({},400);
   const data=JSON.parse(body);
   if(!plain(data))return json({},400);
   if(url.pathname==='/v1/unsubscribe'){
    const uid=canonicalUid(await deps.verifyUnsubscribe?.(data.token));
    if(!uid||typeof data.token!=='string')return json({},400);
    await transact(uid,async(tx,s)=>{await tx.write({...s,email:false,emailAddress:null});});
    return json({revoked:true});
   }
   if(url.pathname==='/v1/inquiry'){
    if(!validHandle(data.handle))return json({accepted:false},400);
    const event=await deps.resolveInquiry(data.handle), uid=canonicalUid(event?.uid);
    if(!uid||!event.id||event.handle!==data.handle||typeof event.createdAt!=='number'||
      event.createdAt>now()||event.createdAt<now()-60_000)return json({accepted:false});
    return transact(uid,async(tx,s)=>{
     const a=await deps.account(uid);
     if(!sameAccount(a,uid)||!eligible(a))return json({accepted:false});
     const state=projection(a,s);
     let accepted=false;
     if(state.emailReady&&state.email&&await deps.storage.claimInquiry(event.id,uid,'email')){
      try {
       const token=await deps.signUnsubscribe(uid);
       if(token){await deps.email.send({to:a.email,text:'Open Naser Hub Messages to check your inbox.',unsubscribeToken:token,id:event.id});accepted=true;}
      }catch{}
     }
     if(state.pushReady&&state.push&&await deps.storage.claimInquiry(event.id,uid,'push')){
      try{await deps.push.send({subscription:subscription(s.subscription),id:event.id});accepted=true;}catch{}
     }
     return json({accepted});
    });
   }
   const uid=canonicalUid(data.uid);
   if(!uid)return json({},400);
   if(!['/v1/preferences/read','/v1/preferences/update'].includes(url.pathname))return json({},404);
   return transact(uid,async(tx,s)=>{
    const a=await deps.account(uid);
    if(!sameAccount(a,uid))return json(off,404);
    if(url.pathname.endsWith('/read'))return json(projection(a,s));
    const p=data.patch;
    if(!plain(p)||Object.keys(p).some(k=>!['email','push','subscription'].includes(k))||
      !['email','push'].some(k=>k in p)||['email','push'].some(k=>k in p&&typeof p[k]!=='boolean')||
      ('subscription'in p&&p.push!==true))return json({},400);
    const ready=readiness(a),next={...s};
    if(p.email===true&&!ready.emailReady||p.push===true&&!ready.pushReady)return json({},409);
    if('email'in p){next.email=p.email;next.emailAddress=p.email?a.email:null;}
    if('push'in p){
      next.push=p.push;
      if(p.push){
        next.subscription=subscription(p.subscription);
        if(!await deps.push.verifySubscription(uid,next.subscription))return json({},409);
      }else next.subscription=null;
    }
    await tx.write(next);
    return json(projection(a,next));
   });
  }catch{return json({error:'Private alert service unavailable'},503);}
 }};
}
