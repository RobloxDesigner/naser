import assert from 'node:assert/strict';
import {checkCatalog,summary,initialAmount} from './catalog-health.mjs';
const amounts={silver:299,gold:799,champion:1199};
const settings=Object.fromEntries(Object.entries(amounts).map(([k,amount])=>[k,{id:k,amount}]));
const loc='local-fixture';
const plan=k=>({type:'SUBSCRIPTION_PLAN_VARIATION',id:k,subscription_plan_variation_data:{subscription_plan_id:'parent',phases:[{cadence:'MONTHLY',pricing:{type:'STATIC',price_money:{currency:'USD',amount:amounts[k]}}}]}});
const response=(body)=>({status:200,ok:true,data:body});
let calls=0;
async function verify(update=()=>{},cfg=settings){
 calls=0;
 return checkCatalog(async path=>{
  calls++;
  if(path==='locations')return response({locations:[{id:loc,status:'ACTIVE'}]});
  assert.ok(/^catalog\/object\/(silver|gold|champion)$/.test(path));
  const k=path.split('/').at(-1);
  const obj=plan(k);
  if(k==='silver')update(obj,obj.subscription_plan_variation_data.phases[0]);
  return response({object:obj})
 },loc,cfg);
}
assert.equal(summary(await verify()),'NASER_PLAN_STATUS_V1 OK OK OK OK');assert.equal(calls,4);
for(const [code,change] of [
 ['PHASES',(o,p)=>o.subscription_plan_variation_data.phases.push(p,p)],
 ['TYPE',o=>o.type='ITEM'],['LOCATION',o=>o.present_at_all_locations=false],
 ['AMOUNT',(_,p)=>p.pricing.price_money.amount=999],['CADENCE',(_,p)=>p.cadence='WEEKLY'],
 ['CURRENCY',(_,p)=>p.pricing.price_money.currency='CAD'],['PRICE_TYPE',(_,p)=>p.pricing.type='RELATIVE'],
 ['END_DATE',(_,p)=>p.periods=2],['ARCHIVED',o=>o.is_deleted=true],['ID',o=>o.id='x'],['NO_PARENT',o=>delete o.subscription_plan_variation_data.subscription_plan_id]
]){
 const got=await verify(change);assert.equal(got.checks.silver,code);assert.deepEqual(got.tiers,{silver:false,gold:true,champion:true});
}
for(const [status,reason] of [[401,'AUTH'],[403,'PERMISSION'],[404,'NOT_FOUND'],[429,'RATE'],[500,'UPSTREAM']]){
 const got=await checkCatalog(async()=>({status,ok:false,code:'private'}),loc,settings);
 assert.equal(summary(got),'NASER_PLAN_STATUS_V1 '+reason+' NOT_CHECKED NOT_CHECKED NOT_CHECKED');
}
assert.equal((await verify(undefined,{...settings,silver:{id:'gold',amount:299}})).checks.gold,'DUPLICATE');
assert.equal((await verify(undefined,{...settings,silver:{id:'some/path',amount:299}})).checks.silver,'CONFIG');
assert.equal((await checkCatalog(async()=>{throw Error('private')},loc,settings)).checks.location,'NETWORK');
assert.equal((await checkCatalog(async()=>response({locations:[]}),loc,settings)).checks.location,'INACTIVE');
assert.equal(summary({checks:{location:'private'}}),'NASER_PLAN_STATUS_V1 NOT_CHECKED NOT_CHECKED NOT_CHECKED NOT_CHECKED');
console.log('PASS: catalog pricing, identity, cadence, location, duplicates, transport errors, redacted status');
function addTrial(o,p){
 p.ordinal=1;
 o.subscription_plan_variation_data.phases.unshift({ordinal:0,cadence:'WEEKLY',periods:1,pricing:{type:'STATIC',price_money:{currency:'USD',amount:0}}});
}
const week=await verify(addTrial);
assert.equal(week.checks.silver,'TRIAL_WEEK');
assert.equal(initialAmount(week,'silver',299),0);
assert.equal(initialAmount(week,'gold',799),799);
assert.equal(initialAmount(week,'silver',799),null);
assert.equal(initialAmount(null,'silver',299),null);
for(const change of [f=>f.periods=2,f=>f.pricing.price_money.amount=1,f=>f.pricing.type='RELATIVE',f=>f.cadence='MONTHLY',f=>f.ordinal=1]){
 const invalid=await verify((o,p)=>{addTrial(o,p);change(o.subscription_plan_variation_data.phases[0])});
 assert.equal(invalid.checks.silver,'TRIAL_INVALID');
 assert.equal(initialAmount(invalid,'silver',299),null);
}
const unlisted=await verify((o,p)=>{addTrial(o,p);o.present_at_all_locations=false});
assert.equal(unlisted.checks.silver,'LOCATION');
assert.equal(initialAmount(unlisted,'silver',299),null);
assert.equal((await verify((o,p)=>{addTrial(o,p);o.present_at_all_locations=false;o.present_at_location_ids=[loc]})).checks.silver,'TRIAL_WEEK');
console.log('PASS: exact introductory week, invalid offers rejected, location eligibility and initial price');

import {catalogReader} from './catalog-health.mjs';
import {healthRoute} from './health.mjs';
const prod={SQUARE_ENVIRONMENT:'production',SQUARE_PRODUCTION_TOKEN:'demo-value',SQUARE_ACCESS_TOKEN:'demo-other'};
const run=async(env,send)=>checkCatalog(catalogReader(env,send),loc,settings);
for(const [value,expected] of [[null,'NO_TOKEN'],['','NO_TOKEN'],['Bearer example','BEARER_PREFIX'],
 ['"example"','BAD_FORMAT'],['two words','BAD_FORMAT'],['cr\r\nlf','BAD_FORMAT'],
 ['sq0idp-example','APP_ID'],['sandbox-example','WRONG_ENV']]){
 let called=false;
 const r=await run({...prod,SQUARE_PRODUCTION_TOKEN:value},()=>{called=true});
 assert.equal(called,false);assert.equal(summary(r),'NASER_PLAN_STATUS_V1 '+expected+' NOT_CHECKED NOT_CHECKED NOT_CHECKED');
}
assert.equal((await run({...prod,SQUARE_ENVIRONMENT:'qa'},null)).checks.location,'BAD_ENV');
for(const [mode,host,token] of [['production','connect.squareup.com','demo-value'],['sandbox','connect.squareupsandbox.com','demo-other']]){
 const calls=[];
 const result=await run({...prod,SQUARE_ENVIRONMENT:mode},async (url,opts)=>{
   const u=new URL(url);assert.equal(u.origin,'https://'+host);
   assert.equal(opts.headers.Authorization,'Bearer '+token);assert.equal(opts.redirect,'manual');
   assert.equal(opts.method,'GET');assert.ok(!opts.body);calls.push(u.pathname);
   if(u.pathname==='/v2/locations')return Response.json({locations:[{id:loc,status:'ACTIVE'}]});
   return Response.json({object:plan(u.pathname.split('/').at(-1))});
 });
 assert.equal(summary(result),'NASER_PLAN_STATUS_V1 OK OK OK OK');assert.equal(calls.length,4);
}
let redirectCalls=0;
const redirected=await run(prod,async()=>{redirectCalls++;return Response.redirect('https://example.org/',302)});
assert.equal(redirectCalls,1);assert.equal(redirected.checks.location,'UPSTREAM');
for(const path of ['payments','catalog/object/../../users','catalog/object/../','https://example.org/']){
 await assert.rejects(catalogReader(prod,()=>{throw Error('unexpected')})(path),/Not a catalog read/);
}
for(const [code,reason] of [['ACCESS_TOKEN_EXPIRED','EXPIRED'],['ACCESS_TOKEN_REVOKED','REVOKED'],
 ['UNAUTHORIZED','REJECTED'],['INSUFFICIENT_SCOPES','SCOPE'],['APPLICATION_DISABLED','APP_DISABLED'],
 ['CLIENT_DISABLED','CLIENT_DISABLED'],['V1_APPLICATION','OLD_APP'],['V1_ACCESS_TOKEN','OLD_TOKEN'],['sensitive','AUTH']]){
 const outcome=await run(prod,async()=>Response.json({errors:[{code,detail:'sensitive'}]},{status:401}));
 assert.equal(summary(outcome),'NASER_PLAN_STATUS_V1 '+reason+' NOT_CHECKED NOT_CHECKED NOT_CHECKED');
 assert.doesNotMatch(JSON.stringify(outcome),/demo-|sensitive/);
 const res=await healthRoute(new Request('https://naser.trade/api/square/health'),{},null,
  ()=>new Response('ok'),async()=>outcome);
 assert.equal(res.status,503);
 assert.deepEqual(await res.json(),{catalogReady:false,newMembershipCheckout:'closed',paymentCompletion:'unverified',webhookDelivery:'unverified'});
}
console.log('PASS: provider authorization, no cross-environment fallback, GET restrictions, private errors');
