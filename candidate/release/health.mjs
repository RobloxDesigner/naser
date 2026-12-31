// Public health endpoints. Never expose merchant IDs, credentials, or provider responses.
const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
function reply(req,status,body,extra={}){
 return new Response(req.method==='HEAD'?null:JSON.stringify(body),{status,headers:{...headers,...extra}});
}
export async function healthRoute(req,env,ctx,protectedFetch,probeSquare){
 const u=new URL(req.url),p=u.pathname.replace(/\/+$/,'')||'/';
 if(p!=='/api/health'&&p!=='/api/square/health')return null;
 if(!['GET','HEAD'].includes(req.method))return reply(req,405,{error:'Method not allowed'},{Allow:'GET, HEAD'});
 // Use the existing protected read route to enforce the same network quota.
 u.pathname='/api/status';u.search='';
 const h=new Headers(req.headers);h.delete('cookie');h.delete('authorization');
 let status;
 try {status=await protectedFetch(new Request(u,{method:'GET',headers:h}),env,ctx)}
 catch{return reply(req,503,{status:'unavailable'})}
 if(!status.ok)return reply(req,status.status,{status:'unavailable'},status.headers.has('Retry-After')?{'Retry-After':status.headers.get('Retry-After')}:{});
 if(p==='/api/health'){
  try{
   const data=await status.json();
   const overall=['operational','degraded','maintenance','outage','unknown'].includes(data.overall)?data.overall:'unknown';
   return reply(req,200,{status:overall,service:'NASER HQ',statusPage:'/api/status'});
  }catch{return reply(req,503,{status:'unavailable'})}
 }
 try{
  const result=await probeSquare(env);
  const catalogReady=result?.location===true&&['silver','gold','champion'].every(t=>result?.tiers?.[t]===true);
  return reply(req,catalogReady?200:503,{catalogReady,newMembershipCheckout:'closed',paymentCompletion:'unverified',webhookDelivery:'unverified'});
 }catch{return reply(req,503,{catalogReady:false,newMembershipCheckout:'closed',paymentCompletion:'unverified',webhookDelivery:'unverified'})}
}
