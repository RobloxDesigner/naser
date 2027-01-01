// Original NASER profile studio. The authenticated existing profile API remains the sole writer.
const PATH = "/profile-studio";
const CSS = String.raw`
:root{color-scheme:dark;--ink:#edf8ff;--muted:#aec3dc;--line:#30455f;--panel:#101e33;--bg:#071020;--green:#59e5ff;--deep:#174469;font:16px/1.48 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink)}[hidden]{display:none!important}
a{color:var(--green)}button,input,textarea,select{font:inherit}a,button,input,textarea,select{outline-offset:4px}a:focus-visible,button:focus-visible,input:focus-visible,textarea:focus-visible,select:focus-visible{outline:3px solid #66f1ff}button,a{touch-action:manipulation}
.wrap{max-width:1100px;margin:auto;padding:clamp(16px,4vw,40px)}
header.studio-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:24px}
.brand{display:flex;align-items:center;gap:10px;text-decoration:none;font-weight:850;color:var(--ink);letter-spacing:.05em}.mark{background:var(--deep);color:white;width:36px;height:36px;display:grid;place-items:center;border-radius:12px;font-size:22px;box-shadow:0 3px 0 #0c2e27}
.crumb{font-size:.84rem;color:var(--muted)}h1,h2,p{margin:0}h1{font-size:clamp(30px,5vw,46px);letter-spacing:-.045em;line-height:1.05}h2{font-size:1.15rem;letter-spacing:-.02em}p{color:var(--muted)}.heading{margin:0 0 20px}.heading p{margin-top:5px}
.grid{display:grid;grid-template-columns:minmax(0, .9fr) minmax(0,1.1fr);gap:18px;align-items:start}
.card{border-radius:26px;background:var(--panel);border:1px solid var(--line);padding:22px;box-shadow:0 10px 28px #16352b0d;min-width:0}
.hero{background:linear-gradient(140deg,#163d56,#0d192f 75%);overflow:hidden;padding-top:26px}
.profile-top{display:flex;align-items:center;gap:18px}.identity{flex:1;min-width:0;overflow-wrap:anywhere}
.avatar{width:86px;height:86px;flex:none;border-radius:30px;display:grid;place-items:center;background:#152a49;color:white;font-size:30px;font-weight:800;overflow:hidden;border:5px solid #fff;box-shadow:0 0 0 3px var(--ring,#269b72),0 7px 14px #214b4330}.avatar img{width:100%;height:100%;object-fit:cover}
.avatar[data-accent=gold]{--ring:#b88514}.avatar[data-accent=blue]{--ring:#438aca}.avatar[data-accent=purple]{--ring:#906ed6}.avatar[data-accent=pink]{--ring:#cf6397}.avatar[data-accent=red]{--ring:#c95360}.avatar[data-accent=white]{--ring:#adb8b4}
.identity h2{font-size:1.5rem;line-height:1.13}.identity p{font-size:.9rem}
.bio{margin:18px 0 15px;white-space:pre-wrap;overflow-wrap:anywhere;color:var(--ink)}
.address{display:flex;gap:6px;align-items:center;border-top:1px solid var(--line);padding:12px 0;min-width:0}.address a{min-width:0;overflow-wrap:anywhere;font-weight:700}.address button{margin-left:auto;flex:none}
.metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin:12px 0}.metric{padding:10px 8px;background:#08152baa;border-radius:14px;text-align:center;border:1px solid var(--line)}.metric strong{display:block;font-size:1.35rem}.metric span{font-size:.8rem;color:var(--muted)}
.actions{display:flex;gap:9px;flex-wrap:wrap;margin:15px 0 0}.button,button{display:inline-flex;align-items:center;justify-content:center;min-height:44px;text-decoration:none;border:1px solid var(--line);border-radius:13px;padding:9px 14px;background:#182e49;color:var(--ink);font-weight:750;cursor:pointer}.primary{background:var(--green);border-color:var(--green);color:#041426;box-shadow:0 4px 22px #25c9ff22}.button:hover,button:hover{filter:brightness(.965)}button:disabled,input:disabled,textarea:disabled,select:disabled{opacity:.55;cursor:not-allowed}.is-disabled{pointer-events:none;opacity:.5}.profile-pills{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.pill{font-size:.79rem;background:#113854;color:#6ef5ff;border-radius:999px;padding:5px 10px;font-weight:750}
.section{margin-top:18px}.section h2{margin-bottom:8px}.section p{font-size:.9rem}.form{display:grid;gap:14px;margin-top:18px}.field{display:grid;gap:5px}.field label{font-size:.85rem;font-weight:800}.field small,.sub{color:var(--muted);font-size:.8rem}input,textarea,select{min-height:46px;min-width:0;width:100%;border:1px solid #46617d;border-radius:12px;padding:11px 13px;background:#081427;color:var(--ink)}textarea{resize:vertical;min-height:100px}.two{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.status{min-height:1.5em;font-size:.88rem;color:var(--muted);overflow-wrap:anywhere}.status[data-error=yes]{color:#ff9eae}
.rule{border:0;border-top:1px solid var(--line);margin:6px 0}.toggle-line{display:grid;grid-template-columns:1fr auto;gap:10px;align-items:center}.toggle-line label{font-weight:750}.switch{width:24px;height:24px;min-height:0;accent-color:var(--green)}
.links{list-style:none;padding:0;margin:14px 0 0;display:grid;gap:7px}.link-card{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:10px;border:1px solid var(--line);border-radius:13px;padding:10px;overflow-wrap:anywhere;text-decoration:none;color:var(--ink)}.link-card strong{font-size:.92rem}.link-card small{display:block;color:var(--muted)}.link-mark{display:grid;place-items:center;background:#123356;width:36px;height:36px;border-radius:12px;font-weight:850;color:var(--green)}.link-card span:last-child{color:var(--green)}
.nav{position:sticky;bottom:0;display:flex;justify-content:center;z-index:10;background:#09152a;border-top:1px solid #273e59;padding:5px max(8px,env(safe-area-inset-left)) max(8px,env(safe-area-inset-bottom));gap:5px}
.nav a{flex:1;max-width:170px;min-width:0;min-height:56px;text-decoration:none;display:grid;justify-items:center;align-content:center;gap:3px;color:#bccee7;font-size:.76rem;font-weight:690;border-radius:12px}.nav a[aria-current=page]{color:#fff;background:#174369}.nav .glyph{font-size:1.32rem;line-height:1}
.foot{font-size:.8rem;text-align:center;margin:24px auto 4px}.foot a{margin:0 6px}.guest-actions{display:flex;gap:9px;flex-wrap:wrap;margin-top:14px}.studio-entry-link{display:inline-flex;padding:9px 14px;border-radius:12px;background:#59e5ff;color:white!important;font-weight:750;text-decoration:none}
html{scroll-padding-bottom:calc(100px + env(safe-area-inset-bottom))}
body{min-height:100vh;background:radial-gradient(ellipse at 75% 0,#0f354d,transparent 56%),var(--bg)}
.grid:has(#summary[hidden]){grid-template-columns:minmax(0,640px)}
.editor{background:linear-gradient(142deg,#132944,#0d192e);padding:clamp(18px,4vw,36px)}
.editor h2{font-size:1.42rem;letter-spacing:-.035em}
.editor .status{margin:6px 0 14px;color:var(--green)}
.editor .status[data-error=yes]{color:#ff9eae}
.metric,.grid>*{min-width:0;overflow-wrap:anywhere}
.two{grid-template-columns:repeat(2,minmax(0,1fr))}
.heading:before{content:"NASER HUB  /  CREATOR TOOLS";color:var(--green);display:block;letter-spacing:.16em;font-size:.69rem;font-weight:800;margin-bottom:10px}
.nav{margin:0 auto 10px;max-width:610px;border:1px solid var(--line);border-radius:24px;box-shadow:0 8px 44px #0006}
.foot a{display:inline-flex;min-height:44px;align-items:center}
.button:hover,button:enabled:hover,.link-card:hover,.nav a:hover{border-color:var(--green);filter:brightness(1.13)}
@media(max-width:730px){.wrap{padding:18px 14px 20px}.grid{grid-template-columns:1fr}.card{padding:18px;border-radius:22px}.nav{position:fixed;left:7px;right:7px;bottom:env(safe-area-inset-bottom);padding:4px}body{padding-bottom:calc(95px + env(safe-area-inset-bottom))}.heading{margin-bottom:15px}.profile-top{gap:14px}.avatar{width:72px;height:72px;border-radius:25px}.crumb{display:none}.guest-actions>*{width:100%}.grid>#summary{display:contents}.grid>div:last-child{grid-row:2}.hero{grid-row:1}.grid>#summary>.section{grid-row:3;margin:0}}
@media(max-width:365px){.two{grid-template-columns:1fr}.metrics{gap:4px}.metric{padding-inline:3px}.card{padding:14px}.nav a{font-size:.68rem}.actions .button,.actions button{flex:1}}
`;
const HTML = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="robots" content="noindex"><meta name="theme-color" content="#09152a"><title>Profile Studio | NASER</title><link rel="icon" href="/favicon.ico"><link rel="stylesheet" href="/profile-studio.css"></head><body>
<main id="main" class="wrap"><header class="studio-head"><a class="brand" href="/"><span class="mark" aria-hidden="true">N</span>NASER</a><span class="crumb">Your creator workspace</span><a class="button" href="/dashboard">Dashboard</a></header>
<div class="heading"><h1>Profile studio</h1><p>Manage your page, links and listing in one place.</p></div>
<div class="grid"><div id="summary" hidden>
<section class="card hero" aria-labelledby="profile-name"><div class="profile-top"><div id="avatar" class="avatar" data-accent="green" aria-hidden="true"><span id="initials">N</span><img id="avatar-image" hidden alt=""></div><div class="identity"><h2 id="profile-name">Your profile</h2><p id="profile-handle">Create or edit your NASER page</p><div id="pills" class="profile-pills"></div></div></div>
<p class="bio" id="preview-bio">Your bio will appear here.</p><div class="metrics"><div class="metric"><strong id="views">–</strong><span>Views</span></div><div class="metric"><strong id="clicks">–</strong><span>Clicks</span></div><div class="metric"><strong id="link-count">–</strong><span>Links</span></div></div>
<div class="address" id="profile-address" hidden><a id="public-url" href="/dashboard"></a><button id="copy" type="button">Copy</button></div>
<div class="actions"><button id="share" type="button" class="primary" disabled>Share profile</button><a class="button" id="preview" href="/dashboard" hidden>Open public page</a></div><p class="status" id="share-status" role="status"></p></section>
<section class="card section" aria-labelledby="links-heading"><h2 id="links-heading">Your link cards</h2><p>Search the links already saved on your page.</p><label class="field"><span class="sub">Search links</span><input id="filter" type="search" placeholder="Search by platform or name" disabled></label><ul id="links" class="links"></ul><p id="link-empty">Sign in to see your saved links.</p><a id="advanced-links" href="/dashboard" class="button" hidden>Manage links and services</a></section>
</div><div>
<section class="card editor"><h2 id="editor-title">Your creator page</h2><p id="account-status" class="status" role="status">Checking account…</p>
<button id="retry" hidden type="button">Try again</button><div id="guest" hidden><p>Put your games, social links and projects on one free page. You’ll need the NASER HQ Member role.</p><div class="guest-actions"><a class="button primary" id="signin" href="/auth/discord?next=dashboard">Sign in with Discord</a><a class="button" href="/guide">Get started</a></div></div>
<form class="form" id="edit" hidden><div class="two"><div class="field"><label for="name">Display name</label><input id="name" maxlength="32" required autocomplete="nickname"></div><div class="field"><label for="handle">Username</label><input id="handle" maxlength="20" pattern="[A-Za-z0-9_]{3,20}" required autocapitalize="none" spellcheck="false"><small>3–20 letters, digits or underscores.</small></div></div>
<div class="field"><label for="bio">Bio</label><textarea id="bio" maxlength="190" rows="4"></textarea><small id="bio-count">0 / 190</small></div>
<div class="field"><label for="accent">Profile accent</label><select id="accent"><option value="green">Forest</option><option value="blue">Ocean</option><option value="gold">Amber</option><option value="purple">Iris</option><option value="pink">Blush</option><option value="red">Coral</option><option value="white">Slate</option></select><small id="accent-perk">Uses your existing plan settings.</small></div>
<p class="sub">Your account avatar comes from your linked sign-in. Verification and memberships are managed separately.</p>
<div class="actions"><button class="primary" id="save" type="submit">Save profile</button><button id="reset" type="button">Discard changes</button></div><p id="save-status" class="status" role="status"></p></form></section>
<section class="card section" id="visibility" hidden><h2>Directory visibility</h2><div class="toggle-line"><div><label for="listed">Show in directory</label><p>Hides or shows your directory listing. It does not make your public profile private.</p></div><input class="switch" id="listed" type="checkbox" disabled></div><p class="status" id="visibility-status" role="status"></p><p>To remove your page or manage account privacy, open your <a href="/dashboard">dashboard</a> or <a href="/privacy">privacy settings</a>.</p></section>
</div></div><p class="foot"><a href="/privacy">Privacy</a><a href="/report">Support and reports</a><a href="/delete-account">Delete account</a></p></main>
<nav class="nav" aria-label="NASER navigation"><a href="/"><span class="glyph" aria-hidden="true">⌂</span>Home</a><a href="/home"><span class="glyph" aria-hidden="true">◈</span>Hub</a><a href="/directory"><span class="glyph" aria-hidden="true">▦</span>Directory</a><a href="/dashboard#dashboard-inbox"><span class="glyph" aria-hidden="true">▤</span>Inquiries</a><a href="/profile-studio" aria-current="page"><span class="glyph" aria-hidden="true">●</span>Profile</a></nav>
<script src="/profile-studio.js" defer></script></body></html>`;
const JS = String.raw`
"use strict";
const $=id=>document.getElementById(id);
let listingVersion=0,account=null,snapshot=null,displayedLinks=[],saving=false,listBusy=false;
const status=(id,message,error=false)=>{$(id).textContent=message;$(id).dataset.error=error?"yes":"no"};
const safeHref=value=>{if(typeof value!=="string"||!value)return null;try{const u=new URL(value,location.origin);return u.protocol==="https:"&&!u.username&&!u.password?u.href:null}catch{return null}};
async function request(path,options={}){const r=await fetch(path,{...(typeof AbortSignal!=="undefined"&&AbortSignal.timeout?{signal:AbortSignal.timeout(15000)}:{}),...options,credentials:"same-origin",cache:"no-store",headers:{"Accept":"application/json",...(options.body?{"Content-Type":"application/json"}:{}),...options.headers}});let data=null;try{data=await r.json()}catch{}if(r.status===401 && !options.method && path==="/api/profile")return {enabled:true,user:null};if(!r.ok)throw new Error(data?.error||"Request failed ("+r.status+"). Try again.");if(!data||typeof data!=="object"||Array.isArray(data)||data.error||(path.endsWith("/listing")&&typeof data.listed!=="boolean"))throw new Error("Unexpected response. Check your dashboard before retrying.");return data}
function count(v){return Number.isFinite(v)?new Intl.NumberFormat().format(v):"–"}
function currentFields(){return {displayName:$("name").value.trim(),handle:$("handle").value.trim().toLowerCase(),bio:$("bio").value,accent:$("accent").value}}
function renderPreview(fields){
 $("profile-name").textContent=fields.displayName||"Your profile";$("profile-handle").textContent=fields.handle?"@"+fields.handle:"Create or edit your NASER page";
 $("initials").textContent=(fields.displayName||"N").slice(0,2).toUpperCase();$("preview-bio").textContent=fields.bio||"Your bio will appear here.";
 $("avatar").dataset.accent=fields.accent||"green";$("bio-count").textContent=fields.bio.length+" / 190";
}
function cards(){
 const q=$("filter").value.trim().toLowerCase();$("links").replaceChildren();
 for(const l of displayedLinks.filter(l=>[l.platform,l.name,l.value].join(" ").toLowerCase().includes(q))){
   const li=document.createElement("li"),url=safeHref(l.url),a=document.createElement(url?"a":"div");a.className="link-card";
   if(url){a.href=url;a.rel="noopener noreferrer";a.target="_blank"}
   const badge=document.createElement("span");badge.className="link-mark";badge.textContent=String(l.name||l.platform||"L").slice(0,2).toUpperCase();
   const copy=document.createElement("span"),title=document.createElement("strong"),sub=document.createElement("small");title.textContent=l.name||l.platform||"Link";sub.textContent=l.value||"";copy.append(title,sub);
   const arrow=document.createElement("span");arrow.textContent=url?"↗":"";a.append(badge,copy,arrow);li.append(a);$("links").append(li);
 }
 $("link-empty").textContent=$("links").children.length?"":q?"No matching links.":"No links saved. Manage links in your dashboard.";
}
function render(p){
 snapshot=p||null;const editable=account?.access?.eligible!==false && p?.eligible!==false && (account?.access?.eligible===true||p?.eligible===true);
 $("name").value=p?.displayName||account?.user?.name||"";$("handle").value=p?.handle||"";$("bio").value=p?.bio||"";
 $("accent").value=p?.accent||"green";if(!$("accent").value)$("accent").value="green";
 $("accent").disabled=!editable||!account?.perks?.accent;$("accent-perk").textContent=account?.perks?.accent?"Changes the accent on your page.":"Your account uses the default accent.";
 for(const id of ["name","handle","bio","save","reset"])$(id).disabled=!editable;
 renderPreview(currentFields());$("summary").hidden=false;$("editor-title").textContent="Edit your profile";$("edit").hidden=false;$("guest").hidden=true;
 $("pills").replaceChildren();
 const pill=document.createElement("span");pill.className="pill";pill.textContent=p?.hidden?"Page hidden":p?.eligible===false?"Not eligible":(account?.plan||"free").toUpperCase()+" plan";$("pills").append(pill);
 const avatarUrl=p?.avatar&&/^\/api\/avatars\/[0-9]+(?:\?[^#]*)?$/.test(p.avatar)?p.avatar:"";$("avatar-image").hidden=!avatarUrl;
 if(avatarUrl){$("avatar-image").src=avatarUrl;$("initials").hidden=true}else{$("avatar-image").removeAttribute("src");$("initials").hidden=false}
 $("views").textContent=count(p?.stats?.views);$("clicks").textContent=count(p?.stats?.clicks);displayedLinks=Array.isArray(p?.links)?p.links:[];$("link-count").textContent=count(displayedLinks.length);
 $("filter").disabled=false;$("advanced-links").hidden=false;cards();
 const visible=Boolean(p?.handle&&!p.hidden&&p.eligible!==false),url=visible?new URL("/u/"+encodeURIComponent(p.handle),location.origin).href:"";
 $("profile-address").hidden=!visible;$("preview").hidden=!visible;$("share").disabled=!visible;$("public-url").textContent=url;$("public-url").href=url||"/dashboard";$("preview").href=url||"/dashboard";
 $("visibility").hidden=!p;
 status("account-status",editable?"Signed in. Save to update your page.":"Your profile access requires an eligible linked account. Open your dashboard.");
}
function payload(fields,p){return {...fields,
 banner:p?.banner||"none",links:(p?.links||[]).map(l=>({platform:l.platform,value:l.value})),ids:p?.ids||[],
 callOut:p?.callOut||"",location:p?.location||"",timezone:p?.timezone||"",background:p?.background||"",music:p?.musicUrl||"",layout:p?.layout||{}};
}
async function listing(){
 const version=++listingVersion;
 $("listed").disabled=true;
 if(!snapshot||snapshot.hidden||!snapshot.eligible||$("save").disabled){status("visibility-status","Listing is unavailable for this page.");return}
 try{const data=await request("/api/profile/listing");if(version!==listingVersion )return;$("listed").checked=data.listed===true;$("listed").disabled=false;status("visibility-status","Your current listing status.")}
 catch(e){status("visibility-status",e.message,true)}
}
async function load(){
 $("retry").hidden=true;
 $("guest").hidden=true;
 status("account-status","Checking your account…");
 try{
  account=await request("/api/profile");
  if(!account.user){
   $("guest").hidden=false;
   $("signin").hidden=account.enabled!==true;
   $("retry").hidden=account.enabled===true;
   status("account-status",account.enabled?"Sign in to continue.":"Sign-in is unavailable right now.");
   return;
  }
  render(account.profile);
  await listing();
 }catch{
  status("account-status","Couldn’t load your profile. Check your connection or open Dashboard.",true);
  $("retry").hidden=false;
 }
}
$("retry").addEventListener("click",load);
$("edit").addEventListener("input",()=>{renderPreview(currentFields());status("save-status","Unsaved changes")});
$("reset").addEventListener("click",()=>{if(!saving){render(snapshot);status("save-status","Changes discarded")}});
$("edit").addEventListener("submit",async e=>{e.preventDefault();if(saving||listBusy||$("save").disabled||$("edit").hidden)return;saving=true;const controls=["save","name","handle","bio","accent","reset","listed"].map($);const previous=controls.map(el=>el.disabled);controls.forEach(el=>el.disabled=true);status("save-status","Saving…");
 try{const profile=await request("/api/profile",{method:"PUT",body:JSON.stringify(payload(currentFields(),snapshot))});if(!profile.handle||!profile.displayName)throw Error("Save not confirmed. Check your dashboard.");account.profile=profile;render(profile);status("save-status","Profile saved.");await listing()}catch(e){controls.forEach((el,i)=>el.disabled=previous[i]);status("save-status",e.message,true)}finally{saving=false}
});
$("listed").addEventListener("change",async()=>{if(listBusy||saving||$("listed").disabled)return;listBusy=true;$("save").disabled=true;const next=$("listed").checked;$("listed").disabled=true;try{const d=await request("/api/profile/listing",{method:"PUT",body:JSON.stringify({listed:next})});$("listed").checked=d.listed===true;status("visibility-status","Directory visibility saved.")}catch(e){$("listed").checked=!next;status("visibility-status",e.message,true)}finally{listBusy=false;$("save").disabled=false;$("listed").disabled=false}});
$("filter").addEventListener("input",cards);
$("avatar-image").addEventListener("error",()=>{$("avatar-image").hidden=true;$("initials").hidden=false});
async function share(copyOnly){const url=$("public-url").href;if($("profile-address").hidden)return;try{if(!copyOnly&&navigator.share){await navigator.share({title:snapshot.displayName,url});status("share-status","Profile shared.")}else if(navigator.clipboard){await navigator.clipboard.writeText(url);status("share-status","Profile link copied.")}else{status("share-status","Select and copy the profile link above.")}}catch(e){status("share-status",e.name==="AbortError"?"Share cancelled.":"Use the visible link to share your profile.")}}
$("copy").addEventListener("click",()=>share(true));$("share").addEventListener("click",()=>share(false));load();
`;
const commonHeaders={"X-Content-Type-Options":"nosniff","Referrer-Policy":"strict-origin-when-cross-origin","Cache-Control":"no-store","X-Frame-Options":"DENY","Permissions-Policy":"camera=(), microphone=(), geolocation=()"};
export function profileStudioRoute(request) {
  const path=new URL(request.url).pathname.replace(/\/+$/,"")||"/";
  const item=path===PATH?[HTML,"text/html; charset=utf-8"]:path===PATH+".css"?[CSS,"text/css; charset=utf-8"]:path===PATH+".js"?[JS,"text/javascript; charset=utf-8"]:null;
  if(!item)return null;
  if(!["GET","HEAD"].includes(request.method))return new Response(null,{status:405,headers:{...commonHeaders,Allow:"GET, HEAD"}});
  return new Response(request.method==="HEAD"?null:item[0],{headers:{...commonHeaders,"Content-Type":item[1],"Content-Security-Policy":"default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'","Strict-Transport-Security":"max-age=31536000"}});
}
