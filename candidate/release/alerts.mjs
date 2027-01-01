// The only outbound channel is a private Worker service binding. Never fetch a browser URL.
const headers = {'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'};
const json = (data,status=200) => Response.json(data,{headers,status});
const unavailable = () => json({error:'Alerts unavailable. Changes are not confirmed.'},503);
const off = {email:false,push:false,emailReady:false,pushReady:false};
const plain = v => v && typeof v==='object' && !Array.isArray(v);
const script = `
self.addEventListener('push',event=>{
  event.waitUntil(self.registration.showNotification('Naser Hub',{
    body:'Open Messages to check your inbox.',tag:'naser-inbox'
  }));
});
self.addEventListener('notificationclick',event=>{
  event.notification.close();
  event.waitUntil(self.clients.openWindow('/messages'));
});`;
function key(value,n){
  if(typeof value!=='string'||!/^[A-Za-z0-9_-]{1,88}={0,2}$/.test(value))return false;
  try{
    const bytes=atob(value.replace(/-/g,'+').replace(/_/g,'/'));
    return bytes.length===n && (n!==65||bytes.charCodeAt(0)===4);
  }catch{return false;}
}
export function subscription(s){
  if(!plain(s)||typeof s.endpoint!=='string'||s.endpoint.length>2048||
    !key(s.keys?.p256dh,65)||!key(s.keys?.auth,16))throw Error();
  const u=new URL(s.endpoint);
  if(u.href!==s.endpoint || u.username || u.password || u.hash || u.search ||
     !['https://fcm.googleapis.com','https://updates.push.services.mozilla.com','https://web.push.apple.com'].includes(u.origin)
     || !/^\/[A-Za-z0-9_:./~-]+$/.test(u.pathname))throw Error();
  return {endpoint:u.href,keys:{auth:s.keys.auth,p256dh:s.keys.p256dh}};
}
async function update(req){
  if(Number(req.headers.get('content-length'))>4096)throw Error();
  const reader=req.body.getReader(), decoder=new TextDecoder('utf-8',{fatal:true});
  let size=0, raw='';
  for(;;){
    const {done,value}=await reader.read();
    if(done)break;
    if((size+=value.byteLength)>4096){await reader.cancel();throw Error();}
    raw+=decoder.decode(value,{stream:true});
  }
  const input=JSON.parse(raw+decoder.decode()), patch={};
  if(!plain(input)||Object.keys(input).some(k=>!['push','email','subscription'].includes(k)))throw Error();
  for(const field of ['email','push'])if(Object.hasOwn(input,field)){
    if(typeof input[field]!=='boolean')throw Error();
    patch[field]=input[field];
  }
  if(!Object.keys(patch).length)throw Error();
  if(patch.push)patch.subscription=subscription(input.subscription);
  else if(input.subscription!=null)throw Error();
  return patch;
}
async function call(env,path,body){
  const response=await env.NASER_ALERTS.fetch(new Request('https://alerts.internal/v1/'+path,{
    method:'POST',redirect:'error',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)
  }));
  if(!response.ok)throw Error();
  return response.json();
}
function project(data){
  if(!plain(data)||Object.keys(off).some(k=>typeof data[k]!=='boolean'))throw Error();
  const {email,push,emailReady,pushReady,publicKey}=data;
  if(pushReady&&!key(publicKey,65))throw Error();
  return {email,push,emailReady,pushReady,...(pushReady?{publicKey}:{})};
}
export function canonicalUid(uid){
  if(Number.isSafeInteger(uid)&&uid>0)return String(uid);
  if(typeof uid==='string'&&uid.trim()===uid&&uid.length>0&&uid.length<=256&&!/[\x00-\x1f\x7f]/.test(uid))return uid;
  return null;
}
export async function alertRoute(req,env,ctx,sessionOf){
  const u=new URL(req.url);
  if(u.pathname==='/naser-push.js'){
    if(!['GET','HEAD'].includes(req.method))return json({error:'Method not allowed'},405);
    return new Response(req.method==='HEAD'?null:script,{headers:{...headers,
      'Content-Type':'text/javascript; charset=utf-8','Service-Worker-Allowed':'/naser-notifications/',
      'Content-Security-Policy':"default-src 'none'; script-src 'none'; connect-src 'none'"}});
  }
  if(u.pathname!=='/api/alerts')return null;
  if(!['GET','PUT'].includes(req.method))return json({error:'Method not allowed'},405);
  const write=req.method==='PUT';
  if((write&&req.headers.get('origin')!==u.origin)||
    (req.headers.has('sec-fetch-site')&&req.headers.get('sec-fetch-site')!=='same-origin'))
    return json({error:'Same origin required'},403);
  if(write&&!/^application\/json(?:;|$)/i.test(req.headers.get('content-type')||''))return json({error:'JSON required'},415);
  try{
    const uid=canonicalUid((await sessionOf(req,env))?.uid);
    if(!uid)return json({error:'Sign in required'},401);
    if(!env.NASER_ALERTS?.fetch)return write?unavailable():json(off);
    let patch;
    if(write){
      try{patch=await update(req);}catch{return json({error:'Invalid alert settings'},400);}
    }
    const current=project(await call(env,'preferences/read',{uid}));
    if(!write)return json(current);
    if((patch.email&&!current.emailReady)||(patch.push&&!current.pushReady))return unavailable();
    const saved=project(await call(env,'preferences/update',{uid,patch}));
    if(['email','push'].some(k=>k in patch&&saved[k]!==patch[k]))return unavailable();
    return json(saved);
  }catch{return unavailable();}
}
// Call only after the inbox write commits. No message body, sender details or browser endpoint here.
export async function notifyInquiry(env,handle){
  if(!env.NASER_ALERTS?.fetch||typeof handle!=='string'||!/^[a-z0-9_.-]{1,64}$/.test(handle))return false;
  try{return (await call(env,'inquiry',{handle})).accepted===true;}catch{return false;}
}
