// Private operational telemetry, not campaign analytics.
// Deliberately exclude URL, queries, body, cookies, IP, account ID and provider error text.
const categories=new Map([['/api/profile','profile'],['/api/profile/inquiries','inbox'],['/api/alerts','alerts'],
 ['/api/directory','directory'],['/api/status','status'],['/api/square/health','catalog'],['/api/alerts/unsubscribe','unsubscribe']]);
const inquiry=/^\/api\/profiles\/([a-z0-9_]{1,32})\/inquiries$/i;
function diagnostic(env,kind,status){
 if(!kind||env?.NASER_OPERATION_LOGS!=='enabled')return;
 const severity=status>=500?'error':status===429?'limited':status>=400?'rejected':'ok';
 try{console.info(JSON.stringify({event:'naser.operation',feature:kind,result:severity}))}catch{}
}
export function operationGate(release,{alertRoute,notifyInquiry,sessionOf}){
 return {...release, async fetch(req,env,ctx){
  const url=new URL(req.url),p=url.pathname.replace(/\/+$/,'')||'/';
  // Consent is a boolean only; never store identity in the preference cookie.
  if(/^\/api\/profiles\/[a-z0-9_]{1,32}\/click$/i.test(p)&&req.method==='POST'&&(
     req.headers.get('Sec-GPC')==='1'||req.headers.get('Origin')!==url.origin||
     !/(?:^|;\s*)__Host-naserMeasurement=yes(?:;|$)/.test(req.headers.get('Cookie')||'')))
   return new Response(null,{status:204,headers:{'Cache-Control':'no-store'}});
  const contact=inquiry.exec(p);
  const expected=(contact&&req.method==='POST')?'inquiry-v1':
    (p==='/api/profile'&&req.method==='PUT')?'publish-v1':null;
  const kind=contact?'inquiries':categories.get(p);
  const denied=(error,status)=>Response.json({error},{status,headers:{'Cache-Control':'private, no-store'}});
  let res;
  try{
   if(expected&&(req.headers.get('Origin')!==url.origin||req.headers.get('X-Naser-Consent')!==expected)){
    res=denied('Review the form, confirm your choices and try again.',403);
   }else if(expected&&!/^application\/json(?:;|$)/i.test(req.headers.get('Content-Type')||'')){
    res=denied('Expected JSON.',415);
   }else if(p==='/api/alerts'||p==='/naser-push.js'){
    res=await alertRoute(req,env,ctx,sessionOf)??denied('Not found',404);
   }else if(p==='/api/alerts/unsubscribe'){
    // Email links use a fragment on /unsubscribe. The signed token is submitted
    // only on explicit confirmation, never as a URL query or in a request log here.
    if(req.method!=='POST')res=denied('Use POST.',405);
    else if(req.headers.get('Origin')!==url.origin||!/^application\/json(?:;|$)/i.test(req.headers.get('Content-Type')||''))res=denied('Use the unsubscribe page.',403);
    else if(!env.NASER_ALERTS?.fetch)res=denied('Alerts service not connected.',503);
    else{
     try{
      const size=Number(req.headers.get('content-length'));
      if(!Number.isInteger(size)||size<1||size>2048)throw Error();
      const {token}=await req.json();
      if(typeof token!=='string'||!/^[a-zA-Z0-9_.~-]{16,1500}$/.test(token))throw Error();
      const reply=await env.NASER_ALERTS.fetch(new Request('https://alerts.internal/v1/unsubscribe',{
       method:'POST',headers:{'Content-Type':'application/json'},redirect:'error',body:JSON.stringify({token})
      }));
      if(!reply.ok||!(await reply.json())?.revoked)throw Error();
      res=Response.json({revoked:true},{headers:{'Cache-Control':'no-store'}});
     }catch{res=denied('Check the link, or turn off email in Messages.',400)}
    }
   }else{
    res=await release.fetch(req,env,ctx);
    if(contact&&req.method==='POST'&&[200,201].includes(res.status)&&
      res.headers.get('content-type')?.includes('application/json')&&env.NASER_ALERTS?.fetch&&typeof ctx?.waitUntil==='function'){
     // No delivery on error payloads. The private service must also independently match a
     // unique committed inquiry and atomically deduplicate the event before sending.
     const check=res.clone();
     const task=(async()=>{
      try{const result=await check.json();
       if(!result||result.error||result.ok===false||!(result.ok===true||result.id||result.success===true))return;
       await notifyInquiry(env,contact[1].toLowerCase());
      }catch{diagnostic(env,'alerts',503)}
     })();
     try{ctx.waitUntil(task)}catch{diagnostic(env,'alerts',503)}
    }
   }
   diagnostic(env,kind,res.status);
   return res;
  }catch{
   if(!kind)throw Error('Service unavailable');
   diagnostic(env,kind,503);return denied('Service unavailable. Please try again.',503);
  }
 }};
}
