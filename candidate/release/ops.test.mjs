import {test} from 'node:test';
import assert from 'node:assert/strict';
import {operationGate} from './ops.mjs';
import {hubRoute,enhance,shellAsset} from './creator-shell.mjs';
import {messagesRoute} from './messages.mjs';
import {alertRoute} from './alerts.mjs';
import {profileStudioRoute} from './profile-studio.mjs';
import {shop} from '../auth/shop/shop.mjs';

const origin='https://naser.trade';
const req=(p,method='GET',consent='',extra={},body={})=>new Request(origin+p,{
 method,headers:{Origin:origin,'Content-Type':'application/json','X-Naser-Consent':consent,...extra},
 ...(['GET','HEAD'].includes(method)?{}:{body:JSON.stringify(body)})
});
function app(status=200){
 const called=[],pushed=[],pending=[];
 const backend={fetch(r){called.push(new URL(r.url).pathname);return Response.json({ok:true},{status})}};
 const api=operationGate(backend,{alertRoute,sessionOf:async()=>null,notifyInquiry:async(_,h)=>{pushed.push(h)}});
 const ctx={waitUntil(p){pending.push(p)}};
 return {called,pushed,run:async(r,env={NASER_ALERTS:{fetch:true}})=>{const res=await api.fetch(r,env,ctx);await Promise.all(pending);return res}};
}
test('Home, Messages and Hub share exactly three primary links and a single selection',async()=>{
 for(const path of ['/hub','/messages','/cookies','/updates','/legal','/profile-studio','/unsubscribe','/shop']){
  const r=req(path);
  const source=messagesRoute(r)||hubRoute(r)||profileStudioRoute(r)||await shop(r,{},null,()=>assert.fail());
  const raw=await source.text(),html=path==='/shop'?raw:enhance(path,raw);
  const tabs=html.match(/<nav class="nh-tabs"[^>]*>[\s\S]*?<\/nav>|<nav aria-label="Main navigation" class="nh-tabs">[\s\S]*?<\/nav>/g);
  assert.equal(tabs.length,1);
  assert.deepEqual([...tabs[0].matchAll(/href="([^"]+)"/g)].map(x=>x[1]),['/','/messages','/hub']);
  assert.equal(tabs[0].split('aria-current=').length,2);
  assert.ok(!html.includes('class="nh-dock"'));
  if(path==='/messages'){assert.doesNotMatch(html,/analytics-v5|data-nh-analytics/);assert.equal(source.headers.get('cache-control'),'private, no-store')}
 }
});
test('no write or notification for missing consent, wrong source, failed or pending writes',async()=>{
 const a=app(),p='/api/profiles/tester/inquiries';
 for(const r of [req(p,'POST'),req(p,'POST','inquiry-v1',{origin:'https://example.test'}),req('/api/profile','PUT'),req(p,'POST','publish-v1')]){
  assert.equal((await a.run(r)).status,403)
 }
 assert.equal(a.called.length,0);
 for(const status of [400,403,429,503,202]){
  const b=app(status);assert.equal((await b.run(req(p,'POST','inquiry-v1'))).status,status);assert.equal(b.pushed.length,0)
 }
 assert.equal((await a.run(req('/api/profile','PUT','publish-v1'))).status,200);
 assert.equal((await a.run(req(p,'POST','inquiry-v1'))).status,200);
 assert.deepEqual(a.pushed,['tester']);
});
test('private preferences require a session, signed revocations require confirmation',async()=>{
 const a=app();assert.equal((await a.run(req('/api/alerts'))).status,401);
 const p='/api/alerts/unsubscribe', token='example-only-unsubscribe';
 const mock={NASER_ALERTS:{fetch:async r=>Response.json({revoked:(await r.json()).token===token})}};
 assert.equal((await a.run(req(p),mock)).status,405);
 assert.equal((await a.run(req(p,'POST','',{origin:'https://example.test'}),mock)).status,403);
 const body={token},length=String(JSON.stringify(body).length);
 assert.equal((await a.run(req(p,'POST','',{'Content-Length':length},body),mock)).status,200)
});
test('unconsented click measurements are discarded; operational logs contain only fixed categories',async()=>{
 const p='/api/profiles/demouser/click',h={cookie:'__Host-naserMeasurement=yes'};
 const a=app();await a.run(req(p,'POST'));await a.run(req(p,'POST','',{...h,'Sec-GPC':'1'}));
 assert.equal(a.called.length,0);await a.run(req(p,'POST','',h));assert.deepEqual(a.called,[p]);
 const before=console.info,events=[];console.info=x=>events.push(x);
 try{
  await a.run(req('/api/profiles/demouser/inquiries?source=redacted','POST','inquiry-v1',{cookie:'test'},{brief:'test only'}),{NASER_OPERATION_LOGS:'enabled'});
 }finally{console.info=before}
 assert.deepEqual(events.map(s=>JSON.parse(s)),[{event:'naser.operation',feature:'inquiries',result:'ok'}]);
});
test('consent controls in real form structures, safe route restore, policy coverage',async()=>{
 const input='<html><head></head><body class="naser-repaired"><form id="nr-inquiry"><button type="submit">Send</button></form></body></html>';
 assert.match(enhance('/website',input),/required data-nh-consent="inquiry"/);
 const r=profileStudioRoute(req('/profile-studio'));assert.match(enhance('/profile-studio',await r.text()),/required data-nh-consent="publish"/);
 const policy=await hubRoute(req('/legal')).text();for(const p of ['/privacy','/cookies','/terms','/refunds','/company','/report'])assert.ok(policy.includes('href="'+p+'"'));
 assert.equal((await hubRoute(req('/cookies','POST'))).status,405);
 assert.equal((await shellAsset(req('/naser-interface-v2-tools.js','POST'))).status,405)
});
