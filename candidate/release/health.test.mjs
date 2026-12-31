import test from 'node:test';
import assert from 'node:assert/strict';
import {healthRoute} from './health.mjs';
const req=(p,method='GET')=>new Request('https://naser.trade'+p,{method,headers:{Cookie:'private',Authorization:'Bearer private','CF-Connecting-IP':'203.0.113.1'}});
const verified={location:true,tiers:{silver:true,gold:true,champion:true},checks:{private:'value'}};
test('other requests pass through',async()=>assert.equal(await healthRoute(req('/shop'),{},null,()=>{},()=>{}),null));
test('public liveness honors rate limits, strips identity and reports degradation',async()=>{
 const result=await healthRoute(req('/api/health'),{},null,r=>{
  assert.equal(new URL(r.url).pathname,'/api/status');assert.equal(r.headers.get('cookie'),null);assert.equal(r.headers.get('authorization'),null);
  return Response.json({overall:'degraded',services:[{private:'value'}]});
 },()=>{throw Error('unneeded')});
 assert.equal(result.status,200);assert.deepEqual(await result.json(),{status:'degraded',service:'NASER HQ',statusPage:'/api/status'});
 const denied=await healthRoute(req('/api/square/health'),{},null,()=>new Response(null,{status:429,headers:{'Retry-After':'60'}}),()=>{throw Error('unneeded')});
 assert.equal(denied.status,429);assert.equal(denied.headers.get('Retry-After'),'60');
});
test('Square status verifies read-only catalog independently of closed billing; no private results',async()=>{
 const next=()=>Response.json({overall:'degraded'});
 let res=await healthRoute(req('/api/square/health'),{},null,next,()=>verified);
 assert.equal(res.status,200);assert.deepEqual(await res.json(),{catalogReady:true,newMembershipCheckout:'closed',paymentCompletion:'unverified',webhookDelivery:'unverified'});
 res=await healthRoute(req('/api/square/health'),{},null,next,()=>({location:true,tiers:{silver:true}}));assert.equal(res.status,503);assert.equal((await res.json()).catalogReady,false);
 res=await healthRoute(req('/api/square/health','HEAD'),{},null,next,()=>verified);assert.equal(await res.text(),'');
 res=await healthRoute(req('/api/square/health','POST'),{},null,next,()=>verified);assert.equal(res.status,405);
});
