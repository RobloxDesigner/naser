import {test} from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import {profileStudioRoute} from "./profile-studio.mjs";
const url="https://naser.trade";
const route=(p,method="GET")=>profileStudioRoute(new Request(url+p,{method}));
test("page, script and styles are same-origin, restricted and uncached",async()=>{
 for(const [p,type] of [["/profile-studio","text/html"],["/profile-studio.css","text/css"],["/profile-studio.js","text/javascript"]]){
  const r=route(p);assert.equal(r.status,200);assert.ok(r.headers.get("Content-Type").startsWith(type));assert.equal(r.headers.get("Cache-Control"),"no-store");assert.match(r.headers.get("Content-Security-Policy"),/frame-ancestors 'none'/);assert.equal(await route(p,"HEAD").text(),"");
 }
 assert.equal(route("/profile-studio","POST").status,405);assert.equal(route("/api/profile"),null);assert.equal(route("/"),null);
 const html=await route("/profile-studio").text();
 assert.match(html,/aria-label="NASER navigation"/);assert.match(html,/\/profile-studio.js/);assert.match(html,/does not make your public profile private/);
 assert.doesNotMatch(html,/<script[^>]*>\s*[^<\s]+/);
});
function node(){return {children:[],dataset:{},value:"",textContent:"",hidden:false,disabled:false,checked:false,href:"",listeners:{},append(...nodes){this.children.push(...nodes)},replaceChildren(){this.children=[]},removeAttribute(){},addEventListener(name,fn){this.listeners[name]=fn}}}
async function clientFixture(account,override){
 const ids=new Map();const get=id=>{if(!ids.has(id))ids.set(id,node());return ids.get(id)};
 const calls=[];let listing=true;
 const document={getElementById:get,createElement:()=>node()};
 const fetch=async(path,opt)=>{calls.push([path,opt]);if(override){const response=await override(path,opt);if(response)return response;}if(path==="/api/profile"&&opt.method==="PUT"){let p=JSON.parse(opt.body);return Response.json({...account.profile,...p,displayName:p.displayName,handle:p.handle,stats:account.profile.stats,eligible:true,hidden:false})}
 if(path==="/api/profile")return Response.json(account);
 if(path==="/api/profile/listing"){if(opt.method==="PUT")listing=JSON.parse(opt.body).listed;return Response.json({listed:listing})}
 throw Error("unexpected route "+path)};
 const ctx=vm.createContext({document,fetch,URL,location:{origin:url},Intl,Number,Array,JSON,navigator:{clipboard:{writeText:async()=>{}}}});
 new vm.Script(await route("/profile-studio.js").text()).runInContext(ctx);
 await new Promise(r=>setImmediate(r));await new Promise(r=>setImmediate(r));return {get,calls};
}
test("guest stays signed out and no writes are attempted",async()=>{
 const {get,calls}=await clientFixture({enabled:true,user:null});
 assert.equal(get("guest").hidden,false);assert.equal(calls.length,1);assert.match(get("account-status").textContent,/Sign in/);
});
test("profile edit preserves stored fields and directory toggle writes only existing endpoint",async()=>{
 const account={user:{name:"Example"},plan:"gold",perks:{accent:true},access:{eligible:true},profile:{handle:"example",displayName:"Example",bio:"Builder",accent:"blue",banner:"none",links:[{platform:"website",name:"Website",value:"https://example.com",url:"https://example.com"}],ids:[{label:"ID",value:"abc"}],callOut:"Hello",location:"Virginia",timezone:"America/New_York",background:"https://example.com/image.png",musicUrl:"",layout:{card:{x:1}},eligible:true,hidden:false,stats:{views:12,clicks:4}}};
 const {get,calls}=await clientFixture(account);
 assert.equal(get("profile-name").textContent,"Example");assert.equal(get("views").textContent,"12");assert.equal(get("listed").checked,true);
 get("name").value="New name";await get("edit").listeners.submit({preventDefault(){}});
 const saved=JSON.parse(calls.find(([p,o])=>p==="/api/profile"&&o.method==="PUT")[1].body);
 assert.equal(saved.displayName,"New name");assert.equal(saved.background,account.profile.background);assert.equal(saved.links[0].value,"https://example.com");assert.equal(saved.ids[0].value,"abc");assert.equal(saved.layout.card.x,1);assert.ok(!Object.hasOwn(saved,"verified")&&!Object.hasOwn(saved,"hidden")&&!Object.hasOwn(saved,"services"));
 assert.equal(get("save-status").textContent,"Profile saved.");get("listed").checked=false;await get("listed").listeners.change();assert.equal(JSON.parse(calls.at(-1)[1].body).listed,false);
});
test("disabled sign-in offers retry, not a dead button",async()=>{
 const {get}=await clientFixture({enabled:false,user:null});
 assert.equal(get("signin").hidden,true);
 assert.equal(get("retry").hidden,false);
});
test("expired session returns to sign-in without writes",async()=>{
 const {get,calls}=await clientFixture({},()=>new Response(null,{status:401}));
 assert.equal(get("signin").hidden,false);
 assert.equal(get("guest").hidden,false);
 assert.equal(calls.length,1);
});
test("malformed success does not erase edits or report a save",async()=>{
 const {get,calls}=await clientFixture({user:{name:"Example"},access:{eligible:true}},(_,o)=>o.method==="PUT"?Response.json({}):null);
 get("name").value="Draft";
 const event={preventDefault(){}};
 const pending=get("edit").listeners.submit(event);
 assert.equal(get("name").disabled,true);
 await get("edit").listeners.submit(event);
 await pending;
 assert.equal(calls.length,2);
 assert.equal(get("name").value,"Draft");
 assert.equal(get("save").disabled,false);
 assert.equal(get("save-status").dataset.error,"yes");
});
test("denied account cannot save or list a formerly eligible profile",async()=>{
 const {get,calls}=await clientFixture({user:{name:"Example"},access:{eligible:false},profile:{eligible:true,handle:"example"}});
 assert.equal(get("save").disabled,true);
 assert.equal(get("listed").disabled,true);
 await get("edit").listeners.submit({preventDefault(){}});
 assert.equal(calls.length,1);
});
