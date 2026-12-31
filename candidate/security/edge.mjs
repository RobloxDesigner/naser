// Front-door limits for the current Cloudflare Worker. Use separate namespaces, never client-supplied identities.
const cfg={
 ACCESS:['NASER_LOGIN_LIMIT',10], READ:['NASER_READ_LIMIT',180], MUTATE:['NASER_WRITE_LIMIT',30],
 POST:['NASER_POST_LIMIT',10], MEDIA:['NASER_MEDIA_LIMIT',24], REPORT:['NASER_SAFETY_LIMIT',30]
};
export const limitPlan=Object.entries(cfg).map(([group,[name,limit]])=>({group,name,limit,period:60}));
const encoder=new TextEncoder();
export function group(req) {
 const p=new URL(req.url).pathname.replace(/\/+$/,'');
 if(p==='/auth/discord'||p==='/auth/discord/callback')return 'ACCESS';
 if(!p.startsWith('/api/'))return null;
 // Provider deliveries are verified by the provider handler, not a customer/IP quota.
 if(p==='/api/square/webhook'||p==='/api/stripe/webhook')return null;
 if(p==='/api/marketplace/removal'||p==='/api/marketplace/report'||p==='/api/report')return 'REPORT';
 if(p==='/api/marketplace/upload')return 'MEDIA';
 if(p==='/api/marketplace/post'||p==='/api/marketplace/bid')return 'POST';
 return ['GET','HEAD','OPTIONS'].includes(req.method)?'READ':'MUTATE';
}
const reply=(code,msg)=>Response.json({error:msg},{status:code,headers:{'Cache-Control':'private, no-store','Retry-After':'60','X-Content-Type-Options':'nosniff'}});
export function protect(base,{resolveAccount,verifiedEdgeAddress}){
 return {...base, async fetch(req,env,ctx){
   const tag=group(req);
   if(!tag)return base.fetch(req,env,ctx);
   const [name]=cfg[tag],limiter=env[name];
   if(!limiter?.limit||!env.LIMIT_KEY_SECRET)return reply(503,'Protection unavailable. Please try again.');
   const fail=()=>reply(429,'Too many requests. Try again in one minute.');
   try{
     // Trusted ingress must overwrite the client address; do not use X-Forwarded-For.
     const ip=verifiedEdgeAddress(req);
     if(!ip)return reply(503,'Request source could not be verified.');
     const key=await crypto.subtle.importKey('raw',encoder.encode(env.LIMIT_KEY_SECRET),{name:'HMAC',hash:'SHA-256'},false,['sign']);
     const can=async(t,id)=>{
       const bytes=await crypto.subtle.sign('HMAC',key,encoder.encode(JSON.stringify([tag,t,id])));
       const bucket=btoa(String.fromCharCode(...new Uint8Array(bytes)));
       const result=await limiter.limit({key:bucket});
       return result.success===true;
     };
     if(!await can('network',ip))return fail();
     if(tag!=='ACCESS'&&tag!=='REPORT'){
       const uid=await resolveAccount(req,env,ctx);
       if(uid&&!await can('account',uid))return fail();
     }
   }catch{return reply(503,'Protection unavailable. Please try again.')}
   return base.fetch(req,env,ctx);
 }};
}
