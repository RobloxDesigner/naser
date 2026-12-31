import {isId, listing, policy, options, rules, price, Reject, requireThat as ok} from './model.mjs';
import {files} from './pages.mjs';
const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY',
 'Content-Security-Policy':"default-src 'none'; style-src 'self'; script-src 'self'; img-src 'self' blob:; media-src 'self' blob:; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'; object-src 'none'",
 'Permissions-Policy':'camera=(), microphone=(), geolocation=(), payment=()'};
const prefix='/api/marketplace/';
const json=(data,status=200)=>Response.json(data,{status,headers});
const uuid=()=>crypto.randomUUID();
const second=()=>Math.floor(Date.now()/1000);
const demo=host=>['127.0.0.1','localhost','market.test'].includes(host);
const links={
 '/':['<div class="nr-hero-side">','<a href="/marketplace"><strong>Member market</strong><span>Browse items or post yours · 18+</span></a><a href="/marketplace/removal"><strong>Report a private image</strong><span>Ask for removal without signing in</span></a>'],
 '/dashboard':['<nav class="dz-nav" aria-label="Member menu">','<a href="/marketplace#post">Post an item</a>'],
 '/home':['<div id="naser-react-app"></div>','<div class="wrap"><a class="button" href="/marketplace">Member market · 18+</a></div>'],
 '/shop':['<main>','<a class="action" href="/marketplace">Browse member listings</a>']
};
async function read(req,limit){
 ok(req.body,400,'A request body is required.');
 ok((Number(req.headers.get('Content-Length'))||0)<=limit,413,'File too large.');
 const reader=req.body.getReader(),chunks=[];let size=0;
 for(;;){let {value,done}=await reader.read();if(done)break;size+=value.length;if(size>limit){await reader.cancel();throw new Reject(413,'File too large.')}chunks.push(value)}
 return new Uint8Array(await new Blob(chunks).arrayBuffer());
}
export async function purge(env){
 const db=env.MARKET_DB;
 await db.prepare('DELETE FROM mk_media WHERE item IS NULL AND created<unixepoch()-86400').run();
 const {results}=await db.prepare('SELECT id FROM mk_removals LIMIT 40').all();
 for(const {id} of results){
   await env.MARKET_MEDIA.delete(id);
   await db.prepare('DELETE FROM mk_removals WHERE id=?').bind(id).run();
 }
}
export async function eraseAccount(env,uid){
 // Invoke as a durable step from the canonical deletion job; retry the object purge.
 await env.MARKET_DB.prepare('DELETE FROM mk_users WHERE uid=?').bind(uid).run();
 await purge(env);
}
export function withMarketplace(app,{identity,normalizeMedia,limit,urgent}){
 return {...app,async fetch(req,env,ctx){
 const route=new URL(req.url),p=route.pathname,api=p.startsWith(prefix);
 const mode=env.MARKET_STATUS, trial=mode==='test'&&demo(route.hostname);
 const open=trial||(mode==='classifieds'&&route.origin==='https://naser.trade'&&env.MARKET_OPERATIONS_APPROVED==='true');
 const isPage=p==='/marketplace'||p.startsWith('/marketplace/');
 if(!api&&!isPage){
   const res=await app.fetch(req,env,ctx);
   if(!open||!Object.hasOwn(links,p)||req.method!=='GET'||res.status!==200||!res.headers.get('content-type')?.includes('text/html'))return res;
   const [anchor,link]=links[p],body=await res.text(),out=new Headers(res.headers);
   for(const h of ['etag','last-modified','content-length','content-encoding','digest'])out.delete(h);
   out.set('Cache-Control','private, no-store');
   return new Response(body.replace(anchor,anchor+link),{headers:out});
 }
 if(!open)return json({error:'Marketplace is not open.'},404);
 try{
   if(isPage){
     const item=Object.hasOwn(files,p)?files[p]:null;
     ok(item&&req.method==='GET',404,'Not found.');
     return new Response(item[1],{headers:{...headers,'Content-Type':item[0]}});
   }
   const action=p.slice(prefix.length),write=req.method==='POST';
   ok(write||req.method==='GET',405,'Unsupported method.');
   if(write)ok(req.headers.get('Origin')===route.origin&&req.headers.get('X-Market')==='1',403,'Please use the site form.');
   if(write&&action==='removal'){
     ok(typeof urgent==='function'&&await limit('public-notice','report',env),503,'Please contact Support.');
     const data=JSON.parse(new TextDecoder().decode(await read(req,9000)));
     const caseId=uuid(), received=second(), values={caseId,received,deadline:received+48*3600};
     for(const [field,max] of Object.entries({where:400,what:1000,email:200,signature:120,who:50})){
       ok(typeof data[field]==='string'&&data[field].trim()&&data[field].length<=max,400,'Complete the form.');
       values[field]=data[field].trim();
     }
     ok(data.confirmed===true&&values.email.includes('@')&&['Person depicted','Authorized representative'].includes(data.who),400,'Check your contact details and statement.');
     ok(await urgent(values,env),503,'Delivery not confirmed.');
     const ref=values.where.toLowerCase().match(/[0-9a-f-]{36}/)?.[0];
     if(isId(ref))await env.MARKET_DB.prepare("UPDATE mk_items SET status='held' WHERE status IN ('live','pending') AND (id=? OR id IN (SELECT item FROM mk_media WHERE digest IN (SELECT digest FROM mk_media WHERE item=?)))").bind(ref,ref).run();
     return json({caseId},202);
   }
   const person=await identity(req,env,ctx);
   ok(person?.uid&&typeof person.uid==='string',401,'Sign in to open the market.');
   ok(person.marketAdult===true&&person.inGoodStanding===true,403,'An approved adult account is required.');
   const u=person.uid,mod=person.marketModerator===true,db=env.MARKET_DB;
   const q=(s,...args)=>args.length?db.prepare(s).bind(...args):db.prepare(s);
   const first=(...args)=>q(...args).first(),all=async(...args)=>(await q(...args).all()).results;
   const change=async(...args)=>(await q(...args).run()).meta.changes;
   const live="i.status='live' AND i.expires>unixepoch() AND s.suspended=0";
   const notBlocked="NOT EXISTS (SELECT 1 FROM mk_blocks b WHERE (b.uid=? AND b.target=i.owner) OR (b.uid=i.owner AND b.target=?))";
   const me=await first('SELECT * FROM mk_users WHERE uid=?',u);
   if(!write&&action==='me')return json({accepted:me?.accepted===policy,version:policy,options,rules,moderator:mod,trial,alias:me?.alias||null,suspended:!!me?.suspended});
   if(write)ok(await limit(u,action,env),429,'Slow down and try again in a minute.');
   let x={};
   if(write&&action!=='upload'){
     ok(req.headers.get('content-type')?.split(';')[0]==='application/json',415,'Use JSON.');
     try{x=JSON.parse(new TextDecoder().decode(await read(req,10000)))}catch{throw new Reject(400,'Invalid request.')}
     ok(x&&typeof x==='object'&&!Array.isArray(x),400,'Invalid request.');
   }
   if(write&&action==='erase'){
     ok(x.confirm==='DELETE MY MARKET DATA',400,'Please confirm removal.');
     await eraseAccount(env,u);return json({removed:true});
   }
   ok(!me?.suspended,403,'Marketplace access paused. Contact support.');
   if(write&&action==='accept'){
     ok(x.version===policy&&x.accept===true,400,'Read and accept the current rules.');
     await change('INSERT INTO mk_users(uid,alias,accepted,accepted_at) VALUES (?,?,?,unixepoch()) ON CONFLICT(uid) DO UPDATE SET accepted=excluded.accepted,accepted_at=excluded.accepted_at',u,'Member '+uuid().slice(0,8),policy);
     return json({ok:true});
   }
   ok(me?.accepted===policy,403,'Review the marketplace rules first.');
   const one=async id=>{
     ok(isId(id),404,'Item not found.');
     const a=await first('SELECT i.*,s.alias FROM mk_items i JOIN mk_users s ON i.owner=s.uid WHERE i.id=? AND (i.owner=? OR ?=1 OR ('+live+' AND '+notBlocked+'))',id,u,mod?1:0,u,u);
     ok(a,404,'Item not found.');return a;
   };
   if(!write&&action==='feed'){
     const view=route.searchParams.get('view')||'browse';
     const query='SELECT i.*,s.alias, (SELECT MAX(b.cents) FROM mk_bids b WHERE b.item=i.id AND b.retracted IS NULL) AS top, (SELECT b.id FROM mk_bids b WHERE b.item=i.id AND b.bidder=? AND b.retracted IS NULL ORDER BY b.cents DESC LIMIT 1) AS myBid FROM mk_items i JOIN mk_users s ON i.owner=s.uid WHERE ';
     let rows;
     if(view==='review'){ok(mod,403,'Reviewer access required.');rows=await all(query+"(i.status IN ('pending','held') OR EXISTS (SELECT 1 FROM mk_flags f WHERE f.item=i.id AND f.resolved IS NULL)) ORDER BY (i.status='held') DESC,i.created LIMIT 25",u)}
     else if(view==='mine')rows=await all(query+'i.owner=? ORDER BY i.created DESC LIMIT 50',u,u);
     else rows=await all(query+live+' AND '+notBlocked+' ORDER BY i.created DESC LIMIT 50',u,u,u);
     const list=rows.map(({owner,request_key,...a})=>({...a,mine:owner===u,media:[],reports:[],status:a.status==='live'&&a.expires<=second()?'ended':a.status}));
     if(rows.length){
       const marks=rows.map(()=>'?').join(','), ids=rows.map(a=>a.id);
       const byId=new Map(list.map(a=>[a.id,a]));
       for(const a of await all('SELECT item,id,mime FROM mk_media WHERE item IN ('+marks+') ORDER BY position',...ids)) byId.get(a.item).media.push({id:a.id,mime:a.mime});
       if(mod&&view==='review')for(const a of await all('SELECT item,kind,reason FROM mk_flags WHERE resolved IS NULL AND item IN ('+marks+')',...ids))byId.get(a.item).reports.push(a.kind+': '+a.reason);
     }
     return json({items:list});
   }
   if(!write&&action.startsWith('media/')){
     const id=action.slice(6);
     const m=await first('SELECT item,mime FROM mk_media WHERE id=?',id);
     ok(m?.item,404,'Not found.'); await one(m.item);
     const file=await env.MARKET_MEDIA.get(id);ok(file,404,'Not found.');
     return new Response(file.body,{headers:{...headers,'Content-Type':m.mime,'Cross-Origin-Resource-Policy':'same-origin'}});
   }
   if(!write&&action==='questions'){
     const messages=await all("SELECT q.id,i.title,q.reply,(i.owner=?) AS incoming FROM mk_questions q JOIN mk_items i ON q.item=i.id JOIN mk_users s ON s.uid=i.owner WHERE (q.buyer=? OR i.owner=?) AND "+live+" ORDER BY q.created DESC LIMIT 50",u,u,u);
     return json({messages});
   }
   ok(write,404,'Not found.');
   if(action==='upload'){
     const mime=req.headers.get('content-type')||'',video=mime.startsWith('video/');
     ok(['image/jpeg','image/png','image/webp','video/mp4','video/quicktime'].includes(mime),415,'Use a JPEG, PNG, WebP, MP4 or MOV file.');
     const max=(video?20:5)*1024*1024;
     const src=await read(req,max);
     ok(src.length>0,400,'Empty file.');
     const clean=await normalizeMedia(src,mime,env);
     ok(clean?.bytes instanceof Uint8Array&&clean.bytes.byteLength>0&&clean.bytes.byteLength<=max&&clean.mime===(video?'video/mp4':'image/jpeg'),422,'Media could not be safely processed.');
     const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',clean.bytes)),v=>v.toString(16).padStart(2,'0')).join('');
     const id=uuid();
     await change('INSERT INTO mk_media(id,owner,mime,digest,created) VALUES(?,?,?,?,unixepoch())',id,u,clean.mime,digest);
     try{await env.MARKET_MEDIA.put(id,clean.bytes)}catch{await change('DELETE FROM mk_media WHERE id=?',id);throw new Reject(503,'Upload failed. Please retry.')}
     return json({id},201);
   }
   if(action==='post'){
     const fields=listing(x);
     ok(x.kind==='sale'||trial,403,'Auctions are not open.');
     const exists=await first('SELECT id,status FROM mk_items WHERE request_key=? AND owner=?',x.key,u);
     if(exists)return json(exists);
     const id=uuid();
     await db.batch([q('INSERT INTO mk_items(id,owner,title,description,cents,kind,duration,category,condition,city,auto,created,request_key) VALUES(?,?,?,?,?,?,?,?,?,?,?,unixepoch(),?)',id,u,...fields,x.key),
       ...x.media.map((m,n)=>q('INSERT INTO mk_pins(item,media,position) VALUES(?,?,?)',id,m,n))]);
     return json({id,status:'pending'},201);
   }
   if(action==='answer'){
     ok(['available','unavailable'].includes(x.reply),400,'Invalid answer.');
     ok(await change("UPDATE mk_questions SET reply=? WHERE id=? AND item IN (SELECT id FROM mk_items WHERE owner=? AND status='live' AND expires>unixepoch())",x.reply,x.id,u),404,'Question not found.');
     return json({ok:true});
   }
   const a=await one(x.id);
   if(action==='moderate'){
     ok(mod&&a.owner!==u,403,'An independent moderator must review this.');
     ok(['approve','reject','suspend'].includes(x.decision),400,'Invalid decision.');
     const ops=[];
     if(x.decision==='approve'){
       ok(['pending','held','live'].includes(a.status)&&(!a.expires||a.expires>second())&&(trial||a.kind==='sale'),409,'Unavailable.');
       ok(x.checked===true,400,'Complete the safety review first.');
       ops.push(q("UPDATE mk_items SET status='live',start=COALESCE(start,unixepoch()),expires=COALESCE(expires,unixepoch()+86400*duration) WHERE id=? AND status IN ('held','pending','live')",a.id));
     }else{
       ops.push(q("UPDATE mk_items SET status='rejected' WHERE id=?",a.id));
       if(x.decision==='suspend'){
         ops.push(q('UPDATE mk_permissions SET disabled=1 WHERE uid=?',a.owner),q('UPDATE mk_users SET suspended=1 WHERE uid=?',a.owner),q("UPDATE mk_items SET status='rejected' WHERE owner=?",a.owner),q('UPDATE mk_bids SET retracted=unixepoch() WHERE bidder=? AND retracted IS NULL',a.owner));
       }
     }
     ops.push(q('UPDATE mk_flags SET resolved=unixepoch() WHERE item=?',a.id));
     await db.batch(ops);return json({ok:true});
   }
   if(action==='remove'||action==='sold'){
     ok(a.owner===u,403,'Only the seller can do this.');
     if(action==='remove'){
       await change('DELETE FROM mk_items WHERE id=? AND owner=?',a.id,u);
       await purge(env);
     }else ok(await change("UPDATE mk_items SET status='sold' WHERE id=? AND owner=? AND kind='sale' AND status='live'",a.id,u),409,'Not an active sale.');
     return json({ok:true});
   }
   ok(a.owner!==u&&a.status==='live'&&a.expires>second(),409,'Not available.');
   if(action==='block'){
     await change('INSERT OR IGNORE INTO mk_blocks(uid,target) VALUES(?,?)',u,a.owner);return json({ok:true});
   }
   if(action==='report'){
     ok(['seller','listing'].includes(x.type)&&options.reasons.includes(x.reason),400,'Choose a reason.');
     const ops=[q('INSERT INTO mk_flags(id,item,reporter,kind,reason,created) VALUES(?,?,?,?,?,unixepoch()) ON CONFLICT(item,reporter,kind) DO UPDATE SET reason=excluded.reason,created=unixepoch(),resolved=NULL',uuid(),a.id,u,x.type,x.reason)];
     if([options.reasons[3],options.reasons[4]].includes(x.reason)){
       ops.push(q("UPDATE mk_items SET status='held' WHERE status IN ('live','pending') AND (id=? OR id IN (SELECT item FROM mk_media WHERE digest IN (SELECT digest FROM mk_media WHERE item=?)))",a.id,a.id));
     }
     await db.batch(ops);return json({ok:true});
   }
   if(action==='ask'){
     ok(a.kind==='sale',409,'Not for sale.');
     await change("INSERT OR IGNORE INTO mk_questions(id,item,buyer,reply,created) SELECT ?,i.id,?,CASE WHEN i.auto=1 THEN 'available' ELSE 'pending' END,unixepoch() FROM mk_items i JOIN mk_users s ON i.owner=s.uid WHERE i.id=? AND "+live+" AND "+notBlocked,uuid(),u,a.id,u,u);
     const question=await first('SELECT reply FROM mk_questions WHERE item=? AND buyer=?',a.id,u);
     ok(question,409,'Not available.');return json(question);
   }
   if(action==='bid'&&trial){
     ok(isId(x.key)&&x.confirm===true,400,'Confirm the test amount.');
     const bid=await first('SELECT id FROM mk_bids WHERE bidder=? AND request_key=?',u,x.key);if(bid)return json(bid);
     const id=uuid();
     await change('INSERT INTO mk_bids(id,item,bidder,cents,created,request_key) VALUES(?,?,?,?,unixepoch(),?)',id,a.id,u,price(x.price),x.key);
     return json({id},201);
   }
   if(action==='retract'&&trial){
     ok(await change('UPDATE mk_bids SET retracted=unixepoch() WHERE item=? AND bidder=? AND retracted IS NULL',a.id,u),409,'Nothing to retract.');
     return json({ok:true});
   }
   throw new Reject(404,'Not found.');
 }catch(e){
   if(e instanceof Reject)return json({error:e.message},e.status);
   if(/daily_limit/.test(e.message))return json({error:'Daily limit reached.'},429);
   if(/wrong_media|bid_unavailable|UNIQUE constraint/.test(e.message))return json({error:'Check media, amount or availability and refresh.'},409);
   return json({error:'Could not complete the request. Please refresh and check before retrying.'},503);
 }
 }};
}
