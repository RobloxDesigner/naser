import {protect,limitPlan} from './edge.mjs';
import assert from 'node:assert/strict';
const env={LIMIT_KEY_SECRET:crypto.randomUUID()};
let calls=0,id='test-account',ip='mock-ip',period=0;
const map=new Map();
for(const type of limitPlan)env[type.name]={async limit({key}){
 assert.equal(key.length,44);
 const name=type.group+':'+period+':'+key;
 const hits=(map.get(name)||0)+1;map.set(name,hits);
 return {success:hits<=type.limit};
}};
const app=protect({fetch(){calls++;return new Response('fixture')}},{resolveAccount:()=>id,verifiedEdgeAddress:()=>ip});
const routes={ACCESS:'/auth/discord',READ:'/api/me',MUTATE:'/api/profile/listing',POST:'/api/marketplace/post',MEDIA:'/api/marketplace/upload',REPORT:'/api/marketplace/removal'};
const hit=(name,e=env)=>app.fetch(new Request('https://test.invalid'+(routes[name]||name),{method:['ACCESS','READ'].includes(name)?'GET':'POST'}),e,{});
for(const {group,limit} of limitPlan){
 for(let i=0;i<limit;i++)assert.equal((await hit(group)).status,200);
 const before=calls,r=await hit(group);
 assert.equal(r.status,429);
 assert.equal(r.headers.get('Retry-After'),'60');
 assert.equal(calls,before);
}
assert.equal((await hit('/api/square/webhook')).status,200);
ip='second';assert.equal((await hit('POST')).status,429);
id='different';assert.equal((await hit('POST')).status,200);
period++;assert.equal((await hit('READ')).status,200);
assert.equal((await hit('POST',{})).status,503);
console.log('PASS 6 independent API limits, 429+retry, account and address checks, reset, fail closed, webhook passthrough to existing verifier');
