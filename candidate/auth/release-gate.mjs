// Middleware for the EXISTING naser-trade module. Do not deploy standalone.
// Preserve the native session verifier, OAuth exchange, role ACLs and fulfillment handler.
import {shop} from './shop/shop.mjs';
import {markup, javascript, reason, isView} from './public-ui.mjs';
const closed=Object.freeze({silver:false,gold:false,champion:false});
const privateHeaders={'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'};
const unavailable=(status=503,error='Unavailable')=>Response.json({error},{status,headers:privateHeaders});
function copy(response, replacement) {
  const h=new Headers(response.headers);
  for (const [k,v] of Object.entries(privateHeaders)) h.set(k,v);
  if(replacement!==undefined){
    for(const k of ['etag','content-length','content-encoding','content-range','last-modified','content-md5','digest']) h.delete(k);
  }
  return new Response(replacement===undefined ? response.body : replacement,{status:response.status,statusText:response.statusText,headers:h});
}
function guardedLogin(res, origin) {
  const out=copy(res), loc=out.headers.get('location');
  if(!loc || res.status<300 || res.status>=400) return out;
  const dest=new URL(loc,origin);
  if (dest.origin===origin && dest.searchParams.has('auth')) {
    // Do not retain codes or provider messages in an error redirect.
    out.headers.set('location','/dashboard?auth='+reason(dest.searchParams.get('auth')));
  }
  return out;
}
const encoder=new TextEncoder();
export async function verifyEvent(request, notificationUrl, signatureKey){
  if(!notificationUrl || request.url!==notificationUrl || !signatureKey || request.method!=='POST') return false;
  const sig=request.headers.get('x-square-hmacsha256-signature') || '';
  if(!/^[A-Za-z0-9+/]{43}=$/.test(sig)) return false;
  const binary=atob(sig);
  if(btoa(binary)!==sig) return false;
  const received=Uint8Array.from(binary,c=>c.charCodeAt(0));
  const left=encoder.encode(notificationUrl);
  const right=new Uint8Array(await request.clone().arrayBuffer());
  const input=new Uint8Array(left.length+right.length);
  input.set(left);input.set(right,left.length);
  const key=await crypto.subtle.importKey('raw',encoder.encode(signatureKey),{name:'HMAC',hash:'SHA-256'},false,['verify']);
  return crypto.subtle.verify('HMAC',key,received,input);
}
async function signed(request,env,next) {
  if (request.method!=='POST') return unavailable(405);
  // These bindings must refer to THIS subscription, not to a client-supplied host.
  const mode=env.SQUARE_ENVIRONMENT;
  const prod=mode==='production';
  if(!prod && mode!=='sandbox') return unavailable();
  const key=prod?env.SQUARE_PRODUCTION_WEBHOOK_KEY:env.SQUARE_SANDBOX_WEBHOOK_SIGNATURE_KEY;
  const target=prod?env.SQUARE_PRODUCTION_NOTIFICATION_URL:env.SQUARE_SANDBOX_NOTIFICATION_URL;
  if(!key||!target||!target.startsWith('https://'))return unavailable();
  if(prod && target!=='https://naser.trade/api/square/webhook')return unavailable();
  if(!prod && ['naser.trade','www.naser.trade'].includes(new URL(target).hostname))return unavailable();
  if(!await verifyEvent(request,target,key))return unavailable(403,'Invalid event');
  // Never acknowledge failure: let Square retry. The original handler remains responsible
  // for event routing, database idempotency and grants; don't create another event queue.
  return next(request);
}
export function withReleaseGate(base,{testSignatureGuard=false}={}){
 if(typeof base?.fetch!=='function')throw Error('Existing Worker required');
 return {...base,async fetch(request,env,ctx){
  const u=new URL(request.url);
  const p=u.pathname.replace(/\/+$/,'')||'/';
  const next=r=>base.fetch(r,env,ctx);
  if(u.pathname==='/shop'||u.pathname==='/shop/')return shop(request,env,ctx,next);
  if(p==='/api/membership/checkout')return unavailable(503,'Planned memberships only. Paid sign-ups are closed.');
  if(p==='/api/square/webhook'){
    // Do not change an existing webhook implicitly. Verify this extra layer in isolated staging only.
    return testSignatureGuard ? signed(request,env,next) : next(request);
  }
  if(p==='/api/me' && request.method==='GET'){
    const result=await next(request);
    if(!result.ok)return copy(result);
    let data;
    try {data=await result.json()}catch{return unavailable()}
    if(typeof data?.enabled!=='boolean')return unavailable();
    const out=copy(result,JSON.stringify({...data,tiers:closed,checkoutUnavailable:true}));
    out.headers.set('Content-Type','application/json; charset=utf-8');
    return out;
  }
  if (p==='/auth/discord'||p==='/auth/discord/callback'){
    if (request.method!=='GET')return unavailable(405);
    if(p==='/auth/discord' && !u.searchParams.has('next')){
      u.searchParams.set('next','dashboard');
      request=new Request(u,request);
    }
    return guardedLogin(await next(request),u.origin);
  }
  if(p==='/api/membership/logout'){
    if(request.method!=='POST')return unavailable(405);
    if(request.headers.get('origin')!==u.origin)return unavailable(403);
    return copy(await next(request));
  }
  if(p==='/api/profile'||p.startsWith('/api/profile/')||p.startsWith('/api/referrals/')||p.startsWith('/api/membership/')){
    return copy(await next(request));
  }
  if(request.method!=='GET'||!isView(p))return next(request);
  const uncached=new Request(request);
  for (const h of ['if-modified-since','if-none-match','range','if-range']) uncached.headers.delete(h);
  const res=await next(uncached);
  if(res.status!==200)return res;
  const type=res.headers.get('content-type')||'';
  if(!/text\/html|javascript/i.test(type)) return res;
  const body=await res.text();
  if(p.endsWith('.js')){
    try {return copy(res,await javascript(p,body));}
    catch {return copy(res,body);} // newer app? preserve it; the server gate still applies
  }
  try {return copy(res,markup(p,body));}
  catch {return copy(res,body);}
 }};
}
