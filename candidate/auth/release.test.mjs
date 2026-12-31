import assert from 'node:assert/strict';
import {createHmac} from 'node:crypto';
import {withReleaseGate} from './release-gate.mjs';
import {markup,javascript} from './public-ui.mjs';
import {readFileSync as read,existsSync,writeFileSync as save,mkdirSync} from 'node:fs';
import {Script} from 'node:vm';
const root='https://shop.invalid', target=root+'/api/square/webhook';
const env={SQUARE_ENVIRONMENT:'sandbox',SQUARE_SANDBOX_NOTIFICATION_URL:target,SQUARE_SANDBOX_WEBHOOK_SIGNATURE_KEY:'offline-only'};
const sent=new Set();
let hit=0,seenBody,seenURL,cancelled=false,account=null;
const gate=withReleaseGate({
 scheduled(){return 1},
 async fetch(req){
   hit++; seenURL=new URL(req.url);
   const p=seenURL.pathname;
   if(p==='/api/square/webhook'){
     seenBody=await req.text();
     const event=JSON.parse(seenBody);
     sent.add(event.event_id);
     return new Response(null,{status:204});
   }
   if(p==='/auth/discord/callback') {
     const headers=new Headers({location:cancelled?'/?auth=cancelled#membership':'/dashboard'});
     headers.append('set-cookie','naser_oauth=; Secure; HttpOnly; Path=/; Max-Age=0; SameSite=Lax');
     headers.append('set-cookie',cancelled?'naser_next=; Secure; Max-Age=0':'naser_session=fixture; SameSite=Lax; HttpOnly; Secure; Path=/');
     return new Response(null,{status:302,headers});
   }
   if(p==='/auth/discord')return new Response(null,{status:302,headers:{location:'https://discord.com/oauth2/authorize'}});
   if(p==='/api/me')return Response.json({enabled:true,user:account,membership:null,tiers:{gold:true,champion:true,silver:true}});
   if(p==='/api/membership/logout')return new Response(null,{status:204,headers:{'set-cookie':'naser_session=; Max-Age=0; Path=/; HttpOnly; Secure'}});
   if(p.startsWith('/api/profile/'))return new Response(null,{status:401});
   return new Response('ordinary');
 }
},{testSignatureGuard:true});
const call=(p,opts={},values=env)=>gate.fetch(new Request(root+p,opts),values,{});
assert.equal(gate.scheduled(),1);
assert.equal((await call('/shop')).status,200);
assert.equal((await call('/website')).status,200);
const noHit=hit;
for(const tier of ['silver','gold','champion']){
 const r=await call('/api/membership/checkout',{method:'POST',body:JSON.stringify({tier})},{SQUARE_ENVIRONMENT:'production',MEMBER_BILLING_RELEASE:'approved'});
 assert.equal(r.status,503);
}
assert.equal(hit,noHit);
for(const user of [null,{id:'local'}]){
 account=user;
 let response=await call('/api/me');
 assert.match(response.headers.get('cache-control'),/no-store/);
 let s=await response.json();
 assert.ok(s.enabled&&s.checkoutUnavailable);
 assert.deepEqual(s.user,user);assert.deepEqual(s.tiers,{silver:false,champion:false,gold:false});
}
assert.equal((await call('/api/profile/listing')).status,401);
const start=await call('/auth/discord');
assert.equal(seenURL.searchParams.get('next'),'dashboard');
assert.equal(start.headers.get('location'),'https://discord.com/oauth2/authorize');
for(cancelled of [true,false]){
 const r=await call('/auth/discord/callback');
 assert.equal(r.headers.get('location'),cancelled?'/dashboard?auth=cancelled':'/dashboard');
 assert.equal(r.headers.getSetCookie().length,2);
 assert.match(r.headers.getSetCookie()[1],cancelled?/Max-Age=0/:/HttpOnly/);
 assert.match(r.headers.get('cache-control'),/no-store/);
}
const out=await call('/api/membership/logout',{method:'POST',headers:{origin:root}});
assert.equal(out.status,204);assert.match(out.headers.get('set-cookie'),/Max-Age=0/);
assert.equal((await call('/api/membership/logout',{method:'POST'})).status,403);
console.log('PASS gated checkout + tier flags, native auth delegation, cancel/session cookie preservation and logout (stub origin)');
const msg='{"event_id":"unit-only","type":"payment.updated","note":"café ✓"}';
const sign=(str)=>createHmac('sha256',env.SQUARE_SANDBOX_WEBHOOK_SIGNATURE_KEY).update(str).digest('base64');
const send=(signature,body=msg,config=env)=>call('/api/square/webhook',{method:'POST',headers:signature?{'x-square-hmacsha256-signature':signature}:{},body},config);
const original=sign(target+msg),before=hit;
for(const sig of [undefined,'malformed',sign(root+msg),sign(target+msg+' ')])assert.equal((await send(sig)).status,403);
assert.equal((await send(original,msg+' ')).status,403);
assert.equal((await send(original,msg,{})).status,503);
assert.equal((await send(original,msg,{...env,SQUARE_ENVIRONMENT:'production'})).status,503);
assert.equal(hit,before);
for(let i=0;i<2;i++){
 assert.equal((await send(original)).status,204);
 assert.equal(seenBody,msg);
}
assert.equal(hit,before+2);assert.equal(sent.size,1);
console.log('PASS signed raw webhook forwarding, invalid signature/URL/body refusal, unconfigured refusal and redelivery to mock handler');
if(!existsSync('./inspect/dashboard.html')){console.log('SKIP site fixture checks: supply the matching trusted templates locally');process.exit(0)}
mkdirSync('rendered',{recursive:true});
for(const [p,name] of Object.entries({'/':'index','/u/naser':'u-naser','/dashboard':'dashboard','/home':'home','/guide':'guide'})){
 const content=read('inspect/'+name+'.html','utf8');
 const html=markup(p,content);
 assert.ok(html.includes('href="/shop"'));
 assert.doesNotMatch(html,/data-tier=|>Subscribe<|1 week free trial|Connect Discord after payment|Secure sign-in pending|OAuth configuration is not active yet/i);
 if(name!=='dashboard'){
   assert.equal((html.match(/>Planned</g)||[]).length,3);
   for(const tag of ['$2.99','$7.99','$11.99'])assert.ok(html.includes(tag));
 }
 save('rendered/'+name+'.html',html);
}
for(const file of ['dashboard.js','naser-profile-v5.js','naser-site-v6.js']){
 const src=await javascript('/'+file,read('inspect/'+file,'utf8'));
 new Script(src);save('rendered/'+file,src);
}
save('rendered/shop.html',await (await call('/shop')).text());
console.log('PASS current page fixtures: guest UI, guides, local script syntax, three plan prices and labels');
