import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {alertRoute,notifyInquiry} from './alerts.mjs';
const testAddress=local=>[local,'example.test'].join('@');
const origin='https://example.test';
const session=async()=>({uid:'user1'});
const run=(env={},patch,who=session,src=origin,path='/api/alerts')=>alertRoute(new Request(origin+path,
 patch===undefined?{}:{method:'PUT',headers:{origin:src,'content-type':'application/json'},body:JSON.stringify(patch)}),env,{},who);
const pub=Buffer.alloc(65,4).toString('base64url');
const sub={endpoint:'https://web.push.apple.com/Q1',keys:{auth:Buffer.alloc(16).toString('base64url'),p256dh:pub}};
function mock(){
 const calls=[],state={email:false,push:false,emailReady:true,pushReady:true,publicKey:pub,private:'never return'};
 return {calls,state,NASER_ALERTS:{async fetch(req){
  const data=await req.json();calls.push(data);
  assert.equal(new URL(req.url).origin,'https://alerts.internal');
  if(req.url.endsWith('/inquiry'))return Response.json({accepted:data.handle==='mine'&&state.push});
  assert.equal(data.uid,'user1');
  for(const k of ['push','email'])if(k in (data.patch||{}))state[k]=data.patch[k];
  return Response.json(state);
 }}};
}
test('disabled is not confirmation',async()=>{
 assert.deepEqual(await (await run()).json(),{push:false,email:false,emailReady:false,pushReady:false});
 assert.equal((await run({},{email:true})).status,503);
 assert.equal(await notifyInquiry({},'mine'),false);
});
test('anonymous, cross-origin, invalid, oversized, injection and unsafe endpoints refused',async()=>{
 const e=mock();
 assert.equal((await run(e,undefined,async()=>null)).status,401);
 assert.equal((await run(e,{email:true},session,'https://other.test')).status,403);
 for(const patch of [{},{uid:'alien',push:false},{email:testAddress('example')},{email:'a'.repeat(5000)},{push:true},
 ...['https://localhost/ok','https://web.push.apple.com@localhost/test','https://web.push.apple.com.bad.test/test','https://web.push.apple.com:8080/test'].map(endpoint=>({push:true,subscription:{...sub,endpoint}}))])
  assert.equal((await run(e,patch)).status,400);
 assert.equal(e.calls.length,0);
});
test('opt in, hand off exact handle only, opt out even during outage',async()=>{
 const e=mock();
 const r=await run(e,{email:true,push:true,subscription:sub});
 assert.equal(r.status,200);
 assert.match(r.headers.get('cache-control'),/no-store/);
 assert.deepEqual(await r.json(),{email:true,push:true,emailReady:true,pushReady:true,publicKey:pub});
 assert.equal(await notifyInquiry(e,'mine'),true);
 assert.deepEqual(e.calls.at(-1),{handle:'mine'});
 assert.equal(await notifyInquiry(e,'someoneelse'),false);
 e.state.emailReady=e.state.pushReady=false;
 assert.equal((await run(e,{push:false,email:false})).status,200);
 assert.equal(await notifyInquiry(e,'mine'),false);
 assert.equal((await run(e,{email:true})).status,503);
});
test('provider errors private',async()=>{
 const e={NASER_ALERTS:{fetch:async()=>{throw Error('secret')}}};
 const res=await run(e);
 assert.equal(res.status,503);
 assert.doesNotMatch(await res.text(),/secret/);
 assert.equal(await notifyInquiry(e,'mine'),false);
});
test('isolated service worker opens inbox only and ignores arbitrary payloads',async()=>{
 assert.equal(await run({},undefined,session,origin,'/'),null);
 const res=await run({},undefined,session,origin,'/naser-push.js');
 assert.equal(res.headers.get('service-worker-allowed'),'/naser-notifications/');
 const actions={},seen=[];
 vm.runInNewContext(await res.text(),{self:{addEventListener:(k,f)=>actions[k]=f,registration:{showNotification:(title,options)=>seen.push(options.body)},clients:{openWindow:url=>seen.push(url)}}});
 for(const action of ['push','notificationclick'])actions[action]({notification:{close(){}},waitUntil(){},data:'https://other.test/'});
 assert.deepEqual(seen,['Open Messages to check your inbox.','/messages']);
});

import {createAlertsService} from './alert-service.mjs';
test('numeric session id normalizes without accepting non-integer ids',async()=>{
 const e={NASER_ALERTS:{fetch:async req=>{
  assert.equal((await req.json()).uid,'17');
  return Response.json({email:false,push:false,emailReady:false,pushReady:false});
 }}};
 assert.equal((await run(e,undefined,async()=>({uid:17}))).status,200);
 assert.equal((await run(e,undefined,async()=>({uid:-1}))).status,401);
 assert.equal((await run(e,undefined,async()=>({uid:1.5}))).status,401);
});
test('private service with synthetic storage and providers checks routing, consent, revocation and dedup',async()=>{
 const prefs=new Map(),claims=new Set(),sent=[],ts=1000000;
 const account={uid:42,active:true,alertsAllowed:true,emailVerified:true,email:testAddress('test')};
 let event={id:'event1',uid:42,handle:'mine',createdAt:ts};
 const service=createAlertsService({
   storage:{async withAccount(uid,fn){assert.equal(uid,'42');return fn({read:async()=>prefs.get(uid),write:async data=>prefs.set(uid,data)});},
   async claimInquiry(id,uid,channel){const key=[id,uid,channel].join(':');if(claims.has(key))return false;claims.add(key);return true;}},
   account:async()=>account,now:()=>ts,
   resolveInquiry:async handle=>handle==='mine'?event:null,
   signUnsubscribe:async uid=>'signed-'+uid,
   verifyUnsubscribe:async token=>token==='signed-42'?'42':null,
   email:{send:async x=>sent.push(x)},
   push:{publicKey:pub,verifySubscription:async(uid,s)=>uid==='42'&&s.endpoint===sub.endpoint,send:async x=>sent.push(x)}
 });
 const env={NASER_ALERTS:service},who=async()=>({uid:42});
 assert.equal((await run(env,{push:true,email:true,subscription:sub},who)).status,200);
 assert.equal(await notifyInquiry(env,'alien'),false);
 assert.equal(await notifyInquiry(env,'mine'),true);
 assert.equal(sent.length,2);
 assert.equal(sent[0].to,testAddress('test'));
 assert.equal(sent[1].subscription.endpoint,sub.endpoint);
 assert.equal(await notifyInquiry(env,'mine'),false);
 account.email=testAddress('different');
 event={...event,id:'event2'};
 assert.equal(await notifyInquiry(env,'mine'),true); // push only; changed email invalidates opt-in
 assert.equal(sent.length,3);
 assert.equal((await service.fetch(new Request('https://alerts.internal/v1/unsubscribe',{method:'POST',body:JSON.stringify({token:'signed-42'})}))).status,200);
 assert.equal((await run(env,{push:false},who)).status,200);
 event={...event,id:'event3'};
 assert.equal(await notifyInquiry(env,'mine'),false);
 assert.equal(sent.length,3);
 assert.equal((await service.fetch(new Request('https://public.example/v1/preferences/read',{method:'POST',body:'{}'}))).status,404);
});
