// Public UI only: keep the live profile, builder, listing and sign-in APIs.
const socket = '/naser-interface-v1';
const pathFor = { '/updates':'/guide#updates', '/quote':'/website#website-inquiry', '/payments':'/shop#membership' };
export function fallbackLink(path) { return Object.hasOwn(pathFor,path) ? pathFor[path] : null; }
const line = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const arrow=line("M4 12h15m-6-6 6 6-6 6");
const jump=line("M6 18 18 6M7 6h11v11");
const controller=line("M8.5 6h7c3 0 4 2.8 5 6.5s.8 6.5-1 6.5c-1.5 0-3-2-4.5-3H9c-1.5 1-3 3-4.5 3-1.8 0-2-2.8-1-6.5S5.5 6 8.5 6ZM6 11h4M8 9v4m7-2h.01m2-2h.01");
const badge=line("M7 4h10a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-6l-5 3v-3a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3ZM7 9h9M7 13h5");
const cursor=line("M4 3l16 8-7 2-2 7Zm10 11 6 6");
const clouds=line("M5 20v-4a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v4M7 7a4 4 0 1 0 8 0 4 4 0 0 0-8 0m11-1a4 4 0 0 1 0 6m1 2c2 1 2 3 2 5");
function navbar(p) {
 const links=[['/home','Network'],['/directory','Directory'],['/website','Web design'],['/shop','Shop'],['/support','Support']];
 const list=links.map(([href,name])=>`<a href="${href}"${href==='/shop'?' id="nav-plans"':''}${href===p?' aria-current="page"':''}>${name}</a>`).join('');
 return `<header class="nh-top"><div class="nh-width nh-row"><a class="nh-brand" href="/" aria-label="NASER Hub home"><svg width="35" height="35" viewBox="0 0 36 36" aria-hidden="true"><rect width="36" height="36" rx="11" fill="#83edfa"/><path d="M8 26V10H13L23 20V10H28V26H23L13 16V26Z" fill="#071724"/></svg>NASER<span>HUB</span></a>
 <nav class="nh-links" aria-label="Main navigation">${list}</nav>
 <a href="/dashboard" class="nh-account">Dashboard ${jump}</a>
 <details class="nh-menu"><summary aria-label="Menu">${line("M4 7h16M4 12h16M4 17h16")}</summary><nav aria-label="More pages">${list.replace(' id="nav-plans"','')}<a href="/profile-studio">Profile studio</a></nav></details>
 </div></header>`;
}
// A lightweight network illustration. No third-party map, WebGL, motion or fake live metrics.
const globe=`<svg class="nh-sphere" viewBox="0 0 500 404" fill="none" aria-hidden="true">
 <defs>
 <radialGradient id="nh-sea" cx=".29" cy=".17" r=".92"><stop stop-color="#1e799e"/><stop offset=".46" stop-color="#103255"/><stop offset=".82" stop-color="#091931"/><stop offset="1" stop-color="#1c4570"/></radialGradient>
 <linearGradient id="nh-stroke" x2=".75" y2="1"><stop stop-color="#c7fdff"/><stop offset="1" stop-color="#4478fb"/></linearGradient>
 <pattern id="nh-grid" patternUnits="userSpaceOnUse" width="6" height="6"><circle cx="2" cy="2" r="1.4" fill="#92ebff"/></pattern>
 <clipPath id="nh-limb"><circle cx="250" cy="200" r="156"/></clipPath></defs>
 <g stroke="#63ceff" stroke-opacity=".22"><circle cx="250" cy="200" r="178" stroke-dasharray="2 6"/><ellipse cx="250" cy="200" rx="234" ry="97" transform="rotate(-25 250 200)"/><ellipse cx="250" cy="200" rx="220" ry="132" transform="rotate(35 250 200)"/></g>
 <circle cx="250" cy="200" r="156" fill="url(#nh-sea)" stroke="url(#nh-stroke)" stroke-width="2"/>
 <g clip-path="url(#nh-limb)" transform="rotate(-14 250 200)">
 <g stroke="#a6ecff" stroke-opacity=".24">${[40,78,111,137,151].map(rx=>`<ellipse cx="250" cy="200" rx="${rx}" ry="156"/>`).join('')}<path d="M250 44V356 M85 200H415 M100 160Q250 183 400 160M123 112Q250 143 377 112M159 67Q250 94 341 67M100 240Q250 217 400 240M123 288Q250 257 377 288M159 333Q250 306 341 333"/></g>
 <g fill="url(#nh-grid)"><path d="M65 104 120 79 153 84 198 66 234 82 225 95 195 111 215 123 234 112 255 138 227 148 209 169 190 179 183 198 171 185 151 198 164 217 185 226 172 232 141 208 122 181 110 181 98 166Z M210 225 227 233 259 245 264 258 288 271 273 290 258 303 248 319 229 329 225 362 206 349 207 300 191 276 178 259 183 240Z M236 71 307 36 324 70 265 112 258 93Z M311 154 324 137 352 133 362 110 400 97 429 120 422 176 387 164 375 188 357 162 337 164 329 180 312 176Z M324 186 369 186 387 217 408 222 396 244 379 257 353 310 343 289 340 237 304 229 298 203Z"/></g></g>
 <path d="M176 185Q246 63 352 147M176 185Q123 243 226 289M226 289Q368 319 352 147M176 185Q256 201 296 232L352 147" stroke="#88f0ff" stroke-width="1.6" opacity=".92"/>
 <path d="M48 276C66 349 283 260 386 171Q460 107 452 90" stroke="url(#nh-stroke)" stroke-width="1.8"/>
 ${[[176,185],[226,289],[352,147],[296,232],[400,158],[88,300]].map(([x,y],i)=>`<g transform="translate(${x} ${y})" fill="${i===0?'#f9c76f':'#8bf8ff'}"><circle r="13" opacity=".19"/><circle r="5" stroke="#fff"/></g>`).join('')}
 </svg>`;
const hero=`<section id="nh-start" class="nh-start nh-width" aria-labelledby="nh-title">
 <div class="nh-feature"><div class="nh-text"><p class="nh-label">NASER LLC <span>/</span> CREATOR NETWORK</p>
 <h1 id="nh-title">Your games.<br>Your people.<br><span>One link.</span></h1>
 <p class="nh-intro">Give your projects, socials and game IDs a home at <strong>naser.trade/u/yourname</strong>.</p>
 <div class="nh-actions"><a class="nh-go" href="/home?view=builder#claim">Create a free page ${arrow}</a><a href="/u/naser">See an example</a></div>
 <p class="nh-help">Publishing requires Discord and the <a href="/join">NASER HQ Member role</a>.</p></div>
 <div class="nh-visual" aria-hidden="true">${globe}<span class="nh-pin nh-game">${controller} Games</span><span class="nh-pin nh-connect">${badge} Community</span></div></div>
 <nav aria-label="Explore NASER" class="nh-shortcuts">
 <a href="/profile-studio">${cursor}<span><strong>Profile studio</strong><small>Edit and share your page</small></span>${jump}</a>
 <a href="/directory">${clouds}<span><strong>Directory</strong><small>Browse or list a page</small></span>${jump}</a>
 <a href="/website">${line("M3 4H21V20H3ZM3 9H21M7 6.5H7.2M10 6.5H10.2")}<span><strong>Web design</strong><small>One-page websites from $400</small></span>${jump}</a></nav></section>`;
const css=String.raw`
html:has(.nh-page){scroll-padding-top:80px;background:#070e19}
body.naser-repaired.nh-page{--nr-bg:#070e19;--nr-card:#101c2b;--nr-card2:#172a40;--nr-line:#293d54;--nr-muted:#b1c2d8;--nr-text:#f2f7ff;--nr-accent:#81edff;--nr-dark:#081421;--naser-bg:#070e19!important;--naser-lime:#81edff!important;--naser-panel:#101c2b!important;--naser-text:#f2f7ff!important;--naser-muted:#b1c2d8!important;--naser-line:#293d54!important;background:#070e19!important;color:#f2f7ff!important}
.nh-page :where(a,button,summary,input,textarea,select):focus-visible{outline:3px solid #ffce78!important;outline-offset:3px}
body.nh-page .nh-width{width:min(1120px,100% - 36px);margin:auto}
body.nh-page .nh-top{position:relative;z-index:15;border-bottom:1px solid #203247;background:#080f1c}
.nh-top .nh-row,.nh-top nav,.nh-top a,.nh-top summary,.nh-actions,.nh-actions a,.nh-pin{display:flex;align-items:center}
.nh-row{gap:20px;min-height:74px;justify-content:space-between}
body.nh-page :is(.nh-top,.nh-start) a{color:#ecf4ff;text-decoration:none;font-weight:650;min-height:44px}
.nh-top .nh-brand{font-size:1.08rem;font-weight:900!important;letter-spacing:.03em}
.nh-brand svg{margin-right:10px}.nh-brand span{margin-left:5px;color:#87eeff;font-weight:500}
.nh-links{gap:clamp(12px,2vw,28px)}body.nh-page .nh-top nav a{color:#bed0e6;font-size:.91rem}
body.nh-page .nh-top a:is(:hover,[aria-current]){color:#81edff}
.nh-top a.nh-account{gap:7px;padding:0 16px;border:1px solid #344e69;border-radius:100px;font-size:.9rem}
.nh-account svg,.nh-shortcuts a>svg:last-child{width:17px}
.nh-menu{display:none;position:relative}.nh-menu summary{cursor:pointer;justify-content:center;width:44px;height:44px;list-style:none;border-radius:12px;border:1px solid #344e69}.nh-menu summary::-webkit-details-marker{display:none}
.nh-top .nh-menu nav{display:none}.nh-menu[open] nav{position:absolute;right:0;top:50px;padding:10px 18px;border-radius:18px;background:#112033;border:1px solid #3c526d;box-shadow:0 14px 40px #0007;width:min(250px,85vw);max-height:68dvh;overflow:auto;display:grid}
.nh-start .nh-feature{display:grid;grid-template-columns:1.12fr 1fr;gap:10px;align-items:center;padding:clamp(28px,5vw,70px) 0 34px}
.nh-start .nh-label{font-size:.75rem;font-weight:760;letter-spacing:.14em;color:#87eeff;margin:0 0 15px}
.nh-label span{color:#5c829a;padding:0 5px}
body.nh-page #nh-title{font-size:clamp(3.1rem,6.1vw,5.2rem)!important;letter-spacing:-.061em!important;font-weight:800;line-height:1.01!important;margin:0;color:#f4f8ff!important;overflow-wrap:normal}
#nh-title span{color:#81edff}.nh-start .nh-intro{font-size:clamp(1rem,1.5vw,1.16rem);color:#b7c8dc;margin:19px 0 22px;max-width:40ch;line-height:1.55}
.nh-intro strong{color:#f5f8ff;font-weight:650;overflow-wrap:anywhere}
.nh-actions{gap:12px;flex-wrap:wrap}
.nh-actions a{padding:13px 18px;border-radius:999px;gap:10px;font-size:.95rem;border:1px solid #354861;justify-content:center}
body.nh-page .nh-actions .nh-go{background:#82edff;color:#051625;border-color:#82edff;box-shadow:0 6px 26px #269fc821}
.nh-start .nh-help{font-size:.835rem;color:#b5c8de;margin:14px 0 0}
body.nh-page .nh-help a{color:#b6eaff;text-decoration:underline;text-underline-offset:3px}
.nh-visual{position:relative;min-width:0;background:radial-gradient(ellipse closest-side,#174d87aa,#070e1900 112%)}
.nh-sphere{width:100%;display:block;filter:drop-shadow(0 6px 24px #0771b43b)}
.nh-pin{position:absolute;gap:9px;padding:10px 15px;border-radius:15px;background:linear-gradient(155deg,#203d59fa,#091a29fa);box-shadow:0 10px 22px #02061770;border:1px solid #4f708c;font-size:.9rem;font-weight:660;color:#ecf8ff}
.nh-pin svg{color:#8aefff}.nh-game{left:2%;top:22%}.nh-connect{bottom:18%;right:0}
body.nh-page .nh-shortcuts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:0 0 22px}
.nh-shortcuts a{padding:21px 18px;display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:14px;background:linear-gradient(130deg,#132539,#0d1727);border-radius:20px;border:1px solid #2b435c}
.nh-shortcuts a>svg:first-child{color:#93efff;background:#123c50;border-radius:12px;padding:10px;width:44px;height:44px}
.nh-shortcuts a:nth-child(2)>svg:first-child{color:#bcacff;background:#332d57}
.nh-shortcuts a:nth-child(3)>svg:first-child{color:#79efce;background:#113d3a}
.nh-shortcuts strong,.nh-shortcuts small{display:block}.nh-shortcuts small{color:#b5c8dc;font-size:.84rem;font-weight:450;line-height:1.4;margin-top:2px}
.nh-shortcuts a:hover,.nh-top a.nh-account:hover,.nh-actions a:hover{border-color:#8deaff;box-shadow:0 5px 26px #4ee8ff15}
body.nh-page.naser-repaired .nr-project{gap:10px}
body.nh-page.naser-repaired .nr-project p{margin:0!important}
body.nh-page.naser-repaired .beta-launch-card.wrap{background:#101c2b!important;border-color:#2b435c!important}
body.nh-page.naser-repaired .analytics-consent{position:relative!important;inset:auto!important;margin:16px auto!important;width:min(1120px,100% - 32px)!important;max-height:none!important}
body.nh-page.naser-repaired .analytics-consent-inner{max-width:100%;flex-wrap:wrap}
body.nh-page.naser-repaired :is(.dz-nav,.naser-nav){position:relative!important;inset:auto!important;max-width:100%;padding:12px;flex-wrap:wrap}
body.nh-page.naser-repaired .dz-nav{display:flex;gap:6px;justify-content:center}
body.nh-page.naser-repaired :is(.dz-nav,.naser-nav) a{min-height:44px;display:inline-flex;align-items:center}
body.nh-page.naser-repaired .naser-hero h1{line-height:1.04!important}
body.nh-page.naser-repaired .naser-app{--naser-lime:#81edff!important;--naser-panel:#101c2b!important;--naser-bg:#070e19!important}
body.nh-page.naser-repaired :is(input,select,textarea){font-size:max(1rem,16px)!important;max-width:100%}
body.nh-page .directory-search{min-width:0;display:flex;flex-wrap:wrap;gap:8px}
body.nh-page .directory-search input{min-width:0;flex:1 1 185px}
body.nh-page .directory-search button{min-height:46px;flex:1 0 85px}
body.nh-page .directory-grid article{overflow-wrap:anywhere;min-width:0}
.nh-page .directory-fine{overflow-wrap:anywhere}
@media(max-width:900px){
 .nh-top .nh-links{display:none}.nh-top .nh-row{gap:9px;min-height:66px}.nh-menu{display:block}.nh-top a.nh-account{margin-left:auto;padding:0 12px}.nh-shortcuts a{padding:14px;gap:9px}.nh-shortcuts a>svg:last-child{display:none}
}
@media(max-width:730px){
 body.nh-page .nh-width{width:calc(100% - 32px)}.nh-start .nh-feature{grid-template-columns:1fr;padding:30px 0 6px;gap:4px}
 .nh-visual{width:min(300px,100%);margin:auto}.nh-pin{font-size:.75rem;padding:6px 10px;gap:5px}.nh-pin svg{width:17px}.nh-game{left:-3%}.nh-connect{right:-3%}
 body.nh-page .nh-shortcuts{grid-template-columns:1fr;gap:8px}.nh-shortcuts a{padding:14px;gap:14px}.nh-shortcuts a>svg:last-child{display:block}
 body.nh-page #nh-title{font-size:clamp(2.6rem,12.8vw,4rem)!important}
 .nh-actions a{font-size:.89rem;padding:12px 14px;flex:1 0 auto;min-width:0;max-width:100%}
 .nh-brand svg{width:29px;height:29px;margin-right:7px}.nh-top .nh-brand{font-size:.95rem}
 .nh-top a.nh-account{font-size:.83rem}.nh-account svg{display:none}
 .nh-start .nh-label{font-size:.68rem}
 body.nh-page .naser-scene{min-width:0;max-width:100%}
}
@media(max-width:375px){.nh-top a.nh-account{padding-inline:9px}.nh-top .nh-row{gap:4px}.nh-actions a{flex-basis:100%}.nh-top .nh-brand{font-size:.88rem}}
@media(prefers-reduced-motion:reduce){body.nh-page *,body.nh-page *::before,body.nh-page *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}
`;

const client=String.raw`(function directoryClient(){
 const by=id=>document.getElementById('directory-'+id);
 const grid=by('grid'),status=by('status'),more=by('more'),form=by('search'),input=by('q');
 if(!grid||!status||!more||!form||!input)return;
 const retry=document.createElement('button');
 retry.className='directory-ghost';retry.textContent='Try again';retry.type='button';retry.hidden=true;
 status.after(retry);
 const elem=(type,cls,txt)=>{
   const el=document.createElement(type); if(cls)el.className=cls;
   el.textContent=String(txt??'');return el;
 };
 function row(m){
   const art=elem('article','directory-card'), heading=elem('div','directory-card-head');
   const name=m.displayName||m.handle;
   const icon=elem('span','directory-avatar',String(name).slice(0,1).toUpperCase());
   if(typeof m.avatar==='string'&&/^\/api\/avatars\/\d+(?:\?v=[\w-]+)?$/.test(m.avatar)){
     const img=elem('img');img.alt='';img.loading='lazy';img.src=m.avatar;
     img.addEventListener('error',()=>img.replaceWith(icon),{once:true});heading.append(img);
   }else heading.append(icon);
   const id=elem('div');id.append(elem('h3','',name),elem('p','directory-handle','naser.trade/u/'+m.handle));
   heading.append(id);art.append(heading,elem('p','',m.bio||'Public NASER page'));
   if(Array.isArray(m.services)&&m.services.length){
     const list=elem('ul');
     for(const item of m.services){if(!item?.title)continue;
       const li=elem('li');li.append(elem('span','',item.title),elem('strong','',item.price||'Request a quote'));list.append(li);
     }
     art.append(list);
   }
   const link=elem('a','directory-card-link','Open page →');link.href='/u/'+m.handle;art.append(link);return art;
 }
 let query='',offset=0,pending;const seen=new Set();
 async function load(reset){
   if(reset){pending?.abort();offset=0;grid.replaceChildren();seen.clear()}
   else if(pending)return;
   const current=new AbortController();pending=current;
   const timeout=setTimeout(()=>current.abort(),9000);
   retry.hidden=true;more.hidden=true;more.disabled=true;grid.setAttribute('aria-busy','true');
   status.textContent=offset?'Loading more pages…':'Looking for pages…';
   try{
     const params=new URLSearchParams({offset:String(offset)});if(query)params.set('q',query);
     const r=await fetch('/api/directory?'+params,{headers:{Accept:'application/json'},signal:current.signal});
     if(!r.ok)throw Error(String(r.status));
     const data=await r.json();if(pending!==current)return;
     if(!Array.isArray(data?.members))throw Error();
     const previous=seen.size;
     for(const m of data.members){
       if(typeof m?.handle!=='string'||!/^[a-z0-9_]{1,32}$/i.test(m.handle)||seen.has(m.handle.toLowerCase()))continue;
       grid.append(row(m));seen.add(m.handle.toLowerCase());
     }
     offset+=data.members.length;
     more.hidden=!data.more||seen.size===previous;
     status.textContent=seen.size?seen.size+(seen.size===1?' page shown':' pages shown'):
       query?'No matches. Try a shorter name or clear your search.':'No public pages yet. You can list yours for free.';
   }catch{
     if(pending!==current)return;
     status.textContent=offset?'Could not load more pages. Your results are still here.':'Could not reach the directory. Check your connection.';
     retry.hidden=false;
   }finally{
     clearTimeout(timeout);
     if(current===pending){grid.setAttribute('aria-busy','false');pending=null;more.disabled=false}
   }
 }
 form.addEventListener('submit',ev=>{ev.preventDefault();query=input.value.trim().slice(0,40);load(true)});
 input.addEventListener('input',()=>{if(!input.value&&query){query='';load(true)}});
 retry.addEventListener('click',()=>load(false));more.addEventListener('click',()=>load(false));load(true);
})();`;
export function shellAsset(req){
 const path=new URL(req.url).pathname;
 if(path!==socket+"-tools.js"&&path!==socket+'.css'&&path!==socket+'.js')return null;
 if(!['HEAD','GET'].includes(req.method))return new Response(null,{status:405,headers:{Allow:'GET, HEAD'}});
 const sheet=path.endsWith('.css');
 return new Response(req.method==='HEAD'?null:sheet?css+extras:path===socket+".js"?client:toolsJS,{
   headers:{'Content-Type':(sheet?'text/css':'text/javascript')+'; charset=utf-8','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'}
 });
}
export function enhance(path,html,view="") {
 if((path!=='/profile-studio'&&!html.includes('naser-repaired'))||html.includes(socket+'.css')||!html.includes('</head>'))return html;
 let s=html.replace('</head>',`<link rel="stylesheet" href="${socket}.css"></head>`)
   .replace('<body class="','<body class="nh-page ')
   .replace(/<meta name="theme-color" content="[^"]*">/,'<meta name="theme-color" content="#070e19">')
   .replaceAll('href="https://discord.gg/QGa6YaYdp"','href="/join"')
   .replaceAll('href="/updates"','href="/guide#updates"')
   .replaceAll('aria-label="Hospital Siege open beta launch plan"','aria-label="Hospital Siege development status"');
 if(['/','/u/naser','/directory','/home','/website'].includes(path)){
   s=s.replace(/<header class="topbar">[\s\S]*?<\/header>/,()=>navbar(path));
 }
 if(path==='/'){
   s=s.replace(/<section class="nr-hero">[\s\S]*?<\/section>/,()=>hero)
      .replace('href="#main">Skip to content','href="#nh-start">Skip to content')
      .replace('<meta property="og:type" content="profile">','<meta property="og:type" content="website">')
      .replace(/<meta (property="og:title"|name="twitter:title") content="[^"]*">/g,'<meta $1 content="NASER Hub | Free creator pages">');
 }
 if(path==='/'||path==='/u/naser')s=s.replace(/<meta name="twitter:description" content="[^"]*">/,'<meta name="twitter:description" content="Explore NASER Hub by Naser LLC. Share games, projects and socials on a free creator page.">');
 if(path==='/home'){
   s=s.replace(/<section id="discord-communities"[^>]*>[\s\S]*?<\/section>/,`<section id="discord-communities" class="section" aria-labelledby="discord-communities-heading"><h2 id="discord-communities-heading">Join NASER HQ</h2><p>Meet other creators, follow development and get help in our Discord.</p><div class="actions"><a class="button primary" href="/join">Join the server</a><a class="button" href="/guide#commands">Bot commands</a></div></section>`)
     .replace(/(<section id="commands" [^>]+>)\s*\1/,'$1')
     .replace(/(<a href="\/company" rel="noopener">Company information<\/a>)\s*\1/,'$1')
     .replace('href="/shop#membership">Use the launch guide','href="/guide#start">Use the launch guide')
     .replace('Verified beta status','Project information');
 }
 if(path==='/guide'){
   if(s.includes('id="directory-grid"')&&!s.includes('src="/directory.js"'))s=s.replace('</head>','<script defer src="'+socket+'.js"></script></head>');
   s=s.replaceAll('class="gl-claim" action="/home#profile" method="get">','class="gl-claim" action="/home#claim" method="get"><input type="hidden" name="view" value="builder">');
 }
 if(path==='/directory'){
   s=s.replace('src="/directory.js"',`src="${socket}.js"`)
      .replace('Every city. Every page. One place.','Find a creator or business.')
      .replace('Request a sponsored promo','Listing information')
      .replace('Publishing is free; memberships and sponsored placement are optional paid services.','Publishing is free. Paid placements are not available.')
      .replace('Owners can publish a page for free from any city. Listings are ordered by when the owner chose to publish; paid placement never changes this list.','Browse free listings from any city, newest first.');
 }
 if(path==='/dashboard'){
   s=s.replace('Open beta testing · Hospital Siege','In development · Hospital Siege')
      .replace('Christmas beta plan.','Before the public beta')
      .replace(/<p>Candidate build work is planned for [^<]+<\/p>/,'<p>Public access depends on testing and publishing the Roblox build. Check announcements for confirmed dates.</p>')
      .replace('href="/home?view=builder#profile">+ Create','href="/profile-studio">Profile studio')
      .replace('<nav class="dz-nav"','<a class="nh-back" href="/">← NASER Hub</a><nav class="dz-nav"');
 }
 if(path==='/home'&&!s.includes('naser-repaired nr-legacy')&&['builder','legacy'].includes(view)){
   s=s.replace('class="nh-page ', 'class="nh-page nr-legacy '+(view==='builder'?'nr-builder ':''))
      .replace('<script type="module" src="/naser-app/naser-app-nr5.js"></script>','');
 }
 if(path==='/profile-studio'){
  s=s.replace('<body>', '<body class="nh-page nh-studio"><a class="nh-skip" href="#main">Skip to content</a>').replace('class="nh-page nh-page ','class="nh-page ');
 }
 if(path==='/website'&&!s.includes('class="skip"'))s=s.replace('<header class="nh-top">','<a class="nh-skip" href="#main">Skip to content</a><header class="nh-top">');
 const script='<script type="module" src="/naser-analytics-v5.js"></script>';
 if(s.includes(script))s=s.replace(script,'').replace('<body ','<body data-nh-analytics ');
 if(path==='/')s=s.replace('<footer class="wrap footer">',()=>faq+'<footer class="wrap footer">');

 return s.replace('</body>',()=>toolsMarkup+'<script defer src="'+socket+'-tools.js"></script></body>');
}

// Shared, first-party controls. No analytics script runs before consent.
const toolsMarkup=`
<aside class="nh-dock" aria-label="Quick tools">
 <button type="button" id="nh-search" aria-label="Search NASER">${line('M15 15l6 6M17 10A7 7 0 1 1 3 10a7 7 0 1 1 14 0')}<span>Search</span></button>
 <a href="/support" aria-label="Contact support">${badge}<span>Contact</span></a>
 <button type="button" id="nh-preferences" aria-label="Display and break settings">${line('M3 7h7m5 0h6M3 17h2m5 0h11M10 7a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M5 17a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0')}<span>Settings</span></button>
 <button type="button" id="nh-up" aria-label="Back to top">${line('M12 20V4M5 11l7-7 7 7')}<span>Top</span></button>
</aside>
<dialog class="nh-dialog" id="nh-panel" aria-labelledby="nh-caption">
 <div class="nh-flex"><h2 id="nh-caption">Search NASER</h2><button type="button" id="nh-close" aria-label="Close">×</button></div>
 <div id="nh-find"><label for="nh-term">Pages, tools and help</label><input id="nh-term" type="search" autocomplete="off" maxlength="70" placeholder="Try “game IDs” or “quotes”"><p id="nh-result" role="status"></p><div id="nh-hits"></div></div>
 <div id="nh-prefs" hidden>
 <button type="button" id="nh-dark" aria-pressed="true">Dark mode: on</button>
 <label for="nh-limit">Daily break reminder on this device</label>
 <select id="nh-limit"><option value="0">Off</option><option value="15">15 minutes</option><option value="30">30 minutes</option><option value="45">45 minutes</option><option value="60">60 minutes</option></select>
 <progress id="nh-progress" value="0" max="1" aria-label="Time toward reminder"></progress><small id="nh-time"></small>
 <button type="button" id="nh-cookie">Cookie choices</button>
 <button type="button" id="nh-copy">Copy page link</button><p role="status" id="nh-note"></p>
 <a href="/guide#faq">Frequently asked questions ↗</a>
 </div>
</dialog>
<dialog id="nh-break" class="nh-dialog" aria-labelledby="nh-break-title">
 <svg viewBox="0 0 220 148" width="210" aria-hidden="true"><ellipse cx="110" cy="131" rx="60" ry="6" fill="#282657" opacity=".3"/><g transform="rotate(-17 110 73)"><circle cx="110" cy="70" r="54" fill="#a9a4ff"/><path d="M57 65C7 67 2 111 111 97S220 47 162 60" fill="none" stroke="#b7f5ff" stroke-width="6" stroke-linecap="round"/><path d="M80 55q8 12 16 0m25 0q8 12 16 0m-40 18q11 12 22 0" stroke="white" stroke-width="5" stroke-linecap="round" fill="none"/></g><path fill="#fef6ac" d="m175 10 4 12 12 4-12 4-4 12-4-12-12-4 12-4z"/></svg>
 <h2 id="nh-break-title">Time to stretch?</h2><p>You’ve reached your NASER reminder. Look away from the screen, move around or grab some water.</p>
 <button type="button" id="nh-resume">Keep browsing</button><button type="button" id="nh-adjust">Adjust reminder</button>
</dialog>
<dialog id="nh-confirm" class="nh-dialog" aria-labelledby="nh-confirm-title">
 <h2 id="nh-confirm-title">Discard your unsaved edits?</h2><p>This restores your last saved version.</p>
 <button type="button" id="nh-keep">Keep editing</button><button type="button" id="nh-discard">Discard changes</button>
</dialog>
<aside class="nh-cookies" aria-label="Cookies" hidden><p>We use cookies for sign-in. Allow optional traffic analytics? <a href="/privacy">Privacy</a></p><div><button type="button" id="nh-decline">Necessary only</button><button type="button" id="nh-allow">Allow analytics</button></div></aside>
<div class="nh-meter" aria-hidden="true"><i></i></div>`;
const toolsJS=String.raw`
(()=>{
 const $=id=>document.getElementById('nh-'+id);
 const read=(k)=>{try{return localStorage.getItem(k)}catch{return null}};
 const write=(k,v)=>{try{localStorage.setItem(k,v);return true}catch{return false}};
 const panel=$('panel'), menu=document.querySelector('.nh-menu');
 if(!panel)return;
 for(const id of ['profile-loading','dz-state','updates-status']){
  const el=document.getElementById(id);if(!el)continue;
  const sync=()=>el.setAttribute('aria-busy',String(!el.hidden&&/^Loading/i.test(el.textContent.trim())));
  new MutationObserver(sync).observe(el,{subtree:true,characterData:true,childList:true,attributes:true,attributeFilter:['hidden']});sync();
 }
 const form=document.getElementById('nr-inquiry');
 if(form){
   form.addEventListener('submit',e=>{
     if(form.dataset.submitting==='yes'){e.preventDefault();e.stopImmediatePropagation();return}
     form.dataset.submitting='yes';form.setAttribute('aria-busy','true');
   },true);
   const submit=form.querySelector('button[type=submit],button:not([type])');
   if(submit)new MutationObserver(()=>{if(!submit.disabled){form.dataset.submitting='no';form.setAttribute('aria-busy','false')}}).observe(submit,{attributes:true,attributeFilter:['disabled']});
 }
 const data=[
 ['Home','/','creator network'],['Create your free page','/home?view=builder#claim','sign up username profile games ids'],
 ['Profile studio','/profile-studio','edit links share socials game ids'],['Dashboard','/dashboard','discord login sign in account'],
 ['Messages','/dashboard#dashboard-inbox','inbox inquiries'],['Join NASER HQ','/join','discord community member role'],
 ['Directory','/directory','find creators businesses local 757'],['List a page','/directory/list','city directory business'],
 ['Website quote','/website#website-inquiry','design custom price maintenance'],['Support','/support','contact tickets help'],
 ['Hospital Siege','/home?view=legacy#beta-launch-plan','roblox games development'],['Announcements','/guide#updates','news updates'],
 ['Shop','/shop','planned plans memberships prices gold silver champion'],['Bot commands','/guide#commands','discord help'],
 ['Getting started','/guide#start','guide tutorial'],['FAQ','/guide#faq','questions help'],['Privacy','/privacy','cookies data']
 ];
 function results(){
  const words=$('term').value.trim().toLowerCase().split(/\s+/);
  const list=data.filter(row=>words.every(w=>row.join(' ').toLowerCase().includes(w)));
  $('result').textContent=list.length?list.length+(list.length===1?' result':' results'):'No matching page. Try “profile” or “help”.';
  $('hits').replaceChildren(...list.map(([text,url])=>{const a=document.createElement('a');a.href=url;a.textContent=text;return a}));
 }
 function show(search){
  if(menu)menu.open=false;
  $('caption').textContent=search?'Search NASER':'Your preferences';$('find').hidden=!search;$('prefs').hidden=search;$('note').textContent='';
  if(search){$('term').value='';results()}else report();
  if(!panel.open)panel.showModal();(search?$('term'):$('dark')).focus();
 }
 $('term').addEventListener('input',results);
 $('term').addEventListener('keydown',e=>{if(e.key==='Enter')$('hits').querySelector('a')?.click()});
 $('hits').addEventListener('click',e=>{if(e.target.closest('a'))panel.close()});
 $('close').onclick=()=>panel.close();$('search').onclick=()=>show(true);$('preferences').onclick=()=>show(false);
 document.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&menu?.open){menu.open=false;menu.querySelector('summary').focus()}
   if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!document.querySelector('dialog[open]')){e.preventDefault();show(true)}
 });
 document.addEventListener('click',e=>{if(menu?.open&&!menu.contains(e.target))menu.open=false});
 $('up').onclick=()=>{window.scrollTo({top:0,behavior:'instant'});document.querySelector('.skip,.nh-brand,main')?.focus({preventScroll:true})};
 const mode=dark=>{
   document.documentElement.dataset.nhMode=dark?'dark':'light';$('dark').setAttribute('aria-pressed',String(dark));
   $('dark').textContent='Dark mode: '+(dark?'on':'off');
 };
 mode(read('nh.theme')!=='light');$('dark').onclick=()=>{mode(document.documentElement.dataset.nhMode!=='dark');write('nh.theme',document.documentElement.dataset.nhMode)};
 $('copy').onclick=async()=>{
   const url=location.origin+location.pathname;
   try{await navigator.clipboard.writeText(url);$('note').textContent='Page link copied.'}catch{$('note').textContent='Copy this link: '+url}
 };
 const reset=document.querySelector('#edit #reset');
 if(reset){
  let confirmed=false;
  reset.addEventListener('click',e=>{if(confirmed)return;e.stopImmediatePropagation();e.preventDefault();$('confirm').showModal();$('keep').focus()},true);
  $('keep').onclick=()=>$('confirm').close();
  $('discard').onclick=()=>{$('confirm').close();confirmed=true;try{reset.click()}finally{confirmed=false}};
 }
 // Only NASER-owned credentials controls, never Discord or provider pages.
 for(const field of document.querySelectorAll('input[type=password]:not([hidden])')){
  const b=document.createElement('button');b.type='button';b.textContent='Show password';b.setAttribute('aria-pressed','false');field.after(b);
  b.onclick=()=>{const reveal=field.type==='password';field.type=reveal?'text':'password';b.textContent=reveal?'Hide password':'Show password';b.setAttribute('aria-pressed',String(reveal))};
 }
 const claim=document.querySelector('#claim-form [name=handle]'),wanted=new URLSearchParams(location.search).get('handle');
 if(claim&&!claim.value&&wanted&&/^[a-z0-9_]{3,20}$/i.test(wanted))claim.value=wanted.toLowerCase();
 const key='naser.analyticsConsent',banner=document.querySelector('.nh-cookies');
 const stored=read(key), blocked=navigator.globalPrivacyControl===true;
 const choices=()=>{banner.hidden=false;document.body.classList.add('nh-choosing')};
 function track(){
   if(blocked||read(key)!=='granted'||!document.body.hasAttribute('data-nh-analytics'))return;
   if(document.getElementById('nh-metrics'))return;
   const qs=new URLSearchParams(location.search);
   const fields=['utm_source','utm_medium','utm_campaign'];
   if([...qs].some(([k,v])=>!fields.includes(k)||!/^[a-z0-9_-]{1,48}$/i.test(v))||location.hash)return;
   // Pass only public campaign URLs to the existing opt-in analytics module.
   // Never persist raw queries or forward account, callback or form values.
   const script=document.createElement('script');script.id='nh-metrics';script.type='module';script.src='/naser-analytics-v5.js';document.head.append(script);
 }
 function consent(allow){
  const saved=write(key,allow?'granted':'declined');banner.hidden=true;document.body.classList.remove('nh-choosing');
  if(allow&&saved)track();
  if(!allow&&document.getElementById('nh-metrics')&&saved)location.reload();
 }
 $('cookie').onclick=()=>{panel.close();choices();$('decline').focus()};
 $('allow').disabled=blocked;if(blocked)$('allow').textContent='Privacy signal on';
 $('allow').onclick=()=>consent(true);$('decline').onclick=()=>consent(false);
 if(stored==='granted')track();else if(stored!=='declined'&&!blocked&&document.body.hasAttribute('data-nh-analytics'))choices();
 let limit=Number(read('nh.breakMinutes')); if(![15,30,45,60].includes(limit))limit=0;
 $('limit').value=String(limit);
 const today=()=>new Date().toDateString();
 let day=today(),used=0,shown=false,stamp=Date.now();
 function restore(){
  try{const old=JSON.parse(read('nh.day'));if(old&&old.day===day){used=Math.min(86400000,Math.max(0,Number(old.used)||0));shown=old.shown===true}}catch{}
 }
 if(limit)restore();
 function storeTime(){write('nh.day',JSON.stringify({day,used,shown}))}
 function report(){
  $('time').textContent=limit?Math.floor(used/60000)+' of '+limit+' minutes on this device today.':'Only active time on NASER counts. This is optional.';
  $('progress').hidden=!limit;$('progress').max=limit*60000||1;$('progress').value=used;
 }
 $('limit').onchange=()=>{limit=Number($('limit').value);stamp=Date.now();shown=false;write('nh.breakMinutes',String(limit));if(!limit)used=0;storeTime();report()};
 const beat=()=>{
   const now=Date.now(),elapsed=now-stamp;stamp=now;
   if(!limit)return;
   if(today()!==day){day=today();used=0;shown=false}
   if(document.hidden||!document.hasFocus())return;
   used+=Math.min(15000,Math.max(0,elapsed));report();
   if(used>=limit*60000&&!shown&&!document.querySelector('dialog[open],input:focus,textarea:focus,select:focus,[contenteditable]:focus')&&banner.hidden){
     $('break').showModal();shown=true;
   }storeTime();
 };
 setInterval(beat,10000);window.addEventListener('pagehide',beat);
 document.addEventListener('visibilitychange',()=>{stamp=Date.now();if(!document.hidden&&limit)restore()});
 window.addEventListener('storage',e=>{if(e.key==='nh.day')restore();if(e.key==='nh.breakMinutes'){limit=Number(e.newValue)||0;$('limit').value=String(limit)}});
 $('resume').onclick=()=>$('break').close();$('adjust').onclick=()=>{$('break').close();show(false)};
 const bar=document.querySelector('.nh-meter i');
 const scroll=()=>{bar.style.transform='scaleX('+scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)+')'};
 window.addEventListener('scroll',scroll,{passive:true});scroll();
})();
`;

const extras=String.raw`
.nh-page.nh-studio .nh-dock{position:static;transform:none;margin:14px auto}
body.nh-page.nh-studio{padding-bottom:calc(100px + env(safe-area-inset-bottom))!important}
html[data-nh-mode=light] .nh-studio{--ink:#0d2035;--muted:#435568;--line:#b5c7de;--panel:#fff;--bg:#edf4fa;--green:#075e7a;--deep:#163750;color-scheme:light}
html[data-nh-mode=light] .nh-studio :is(.hero,.metric,.field input,.field select,.field textarea,.link-card,.button:not(.primary),button:not(.primary)){background:white;color:#15263a}
html[data-nh-mode=light] .nh-studio :is(.mark,.primary){background:#075e7a;color:white}
html[data-nh-mode=light] .nh-page .naser-app{--naser-bg:#eef5fd!important;--naser-panel:#fff!important;--naser-lime:#086983!important;--naser-text:#15263a!important;color:#15263a!important;background:#eef5fd!important}
body.nh-page.nh-studio #nh-panel a{color:#aef4ff}
body.nh-page.nh-studio :is(.nh-dock button,.nh-dock a){color:#edf7ff}
body.nh-page .nh-dock svg{flex-shrink:0}
body.nh-page .nh-dialog:not([open]){display:none!important}
body.nh-page :is(.nh-dialog,.nh-cookies,.nh-dock) *{box-sizing:border-box}
body.nh-page #nh-confirm:not([open]){display:none!important}
body.nh-page .nh-dialog .nh-flex{border:none!important}
body.nh-page .nh-cookies[hidden],body.nh-page.nh-choosing .nh-dock{display:none!important}
body.nh-page.nh-studio .nh-cookies{bottom:90px}
.nh-page #nh-find a{color:#c9f5ff}

@media(min-width:1380px){body.nh-page:not(.nh-choosing,.nh-studio) .nh-dock{grid-template-columns:1fr;width:78px;left:auto;right:12px;bottom:auto;top:50%;transform:translateY(-50%)}}
body.nh-page.nh-choosing .nh-cookies button{font-size:14px}
body.nh-page .nh-dock{background:#101e30}
body.nh-page.naser-repaired .gl-claim,.nh-page .nr-standalone{overflow-wrap:anywhere}
body.nh-page.naser-repaired .nr-standalone{margin-inline:auto}
.nh-page .gl-claim-box input{color:var(--nr-text)!important;background:var(--nr-bg)!important}
.nh-page .gl-claim-box input::placeholder{color:#899eb8}
body.nh-page #nh-hits a:after{content:"→"}
html[data-nh-mode=light]{background:#eef5fd;color-scheme:light}
.nh-page{padding-bottom:calc(88px + env(safe-area-inset-bottom))!important}
.nh-skip{position:absolute;left:10px;top:-100px;background:#fff;color:#061322!important;padding:12px;z-index:110}
.nh-skip:focus{top:10px}
body.nh-page .nh-top{position:sticky;top:0;z-index:60}
.nh-top details.nh-menu{margin:0;padding:0;border:0;background:none}
body.nh-page :is(.nh-dock,.nh-dialog,.nh-cookies) :is(button,a,input,select){font:inherit;color:inherit;padding:9px 12px;min-height:44px;border-radius:12px;cursor:pointer;min-width:0;line-height:1.25}
body.nh-page :is(.nh-dialog,.nh-cookies) :is(input,select,button){background:#162b41;color:#edf7ff;border:1px solid #48647b;box-shadow:none}
.nh-page .nh-meter{position:fixed;inset:0 0 auto;z-index:105;height:3px;pointer-events:none}
.nh-meter i{display:block;height:100%;background:#68e3fa;transform-origin:left;transform:scaleX(0)}
.nh-page .nh-dock,.nh-page .nh-cookies{position:fixed;bottom:max(12px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);border-radius:24px;background:#101e30f7;border:1px solid #394d65;box-shadow:0 7px 26px #020a1890;z-index:90;color:#e4f1ff}
.nh-page .nh-dock{width:min(380px,calc(100% - 24px));display:grid;grid-template-columns:repeat(4,1fr);padding:5px}
body.nh-page .nh-dock :is(button,a){border:0;background:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font:600 .73rem/1.1 system-ui;padding:5px;text-decoration:none;box-shadow:none}
.nh-dock svg{color:#94ebff}
body.nh-page :is(.nh-dock,.nh-dialog,.nh-cookies) :is(button,a):is(:hover,:focus-visible){background:#23435d;color:#fff;text-decoration:underline}
.nh-page :where(.nh-cookies,.nh-dialog,.nh-dock,.nh-dialog *)[hidden],.nh-choosing .nh-dock{display:none!important}
.nh-page .nh-cookies{width:min(570px,calc(100% - 20px));padding:14px 18px;max-height:36dvh;overflow:auto;z-index:95}
.nh-page.nh-choosing{padding-bottom:calc(180px + env(safe-area-inset-bottom))!important}
body.nh-page .nh-cookies p{color:#d2deef!important;margin:0 0 10px;font-size:.87rem;line-height:1.4}
.nh-page .nh-cookies div{display:flex;gap:8px;flex-wrap:wrap}
body.nh-page .nh-cookies div button{flex:1;font-size:.875rem;padding:7px 5px}
body.nh-page .nh-cookies a{color:#81edff;padding:0;text-decoration:underline}
dialog.nh-dialog{box-sizing:border-box;position:fixed;inset:0;z-index:150;width:min(460px,calc(100% - 24px));max-height:86dvh;height:fit-content;overflow:auto;overscroll-behavior:contain;background:#0c192a;border:1px solid #39546e;color:#f2f7ff;border-radius:23px;margin:auto;padding:22px;box-shadow:0 20px 65px #020712aa}
.nh-dialog::backdrop{background:rgba(2,9,21,.76);backdrop-filter:blur(4px)}
body.nh-page dialog.nh-dialog h2{font:760 1.42rem/1.22 system-ui!important;letter-spacing:-.03em!important;margin:0 0 10px;color:#fff!important}
body.nh-page dialog.nh-dialog :is(small,label,p){display:block;margin:10px 0;color:#cee0f3!important;font-size:.93rem;line-height:1.4}
.nh-flex{display:flex;justify-content:space-between;align-items:center}
.nh-dialog :is(input,select,progress){width:100%;display:block;accent-color:#81edff}
.nh-dialog button{margin:6px 3px}.nh-dialog #nh-close{margin:0;font-size:1.32rem;width:44px}
.nh-dialog #nh-hits a{display:flex;align-items:center;border-bottom:1px solid #29405a;border-radius:0;text-decoration:none}
.nh-dialog #nh-hits a:after{content:"↗";margin-left:auto;color:#87eeff}
.nh-dialog small{overflow-wrap:anywhere}
dialog#nh-break{background:radial-gradient(circle at 40% 25%,#8573f9,#4a3fc1 62%,#312d86);text-align:center;padding:34px 20px}
body.nh-page dialog#nh-break p{color:white!important}
#nh-break svg{max-width:85%;margin:12px auto;display:block}
#nh-break button{border-radius:40px}
body.nh-page #nh-resume{color:#252058;background:white}
.nh-page .nh-faq{width:min(100% - 32px,1120px);margin:30px auto;padding:20px 0;border-top:1px solid var(--nr-line)}
.nh-page .nh-faq summary{cursor:pointer;min-height:44px;font-weight:650;line-height:1.3;padding:13px 0}
.nh-page .nh-faq p{color:var(--nr-muted);max-width:70ch;margin:0 0 12px}
.nh-page .nh-faq a{color:var(--nr-accent);text-decoration:underline}
.nh-page .nh-faq small{display:block;margin-top:16px;color:var(--nr-muted)}
.nh-page [aria-busy=true]+button,.nh-page [aria-busy=true]{cursor:progress}
.nh-page #profile-loading[aria-busy=true]::before,.nh-page #dz-state[aria-busy=true]::before,.nh-page .directory-panel:has([aria-busy=true]) #directory-status::before{content:"";display:inline-block;border:2px solid #47728e;border-top-color:#81edff;width:14px;height:14px;border-radius:50%;margin-right:8px;animation:nh-spin 1s linear infinite}
@keyframes nh-spin{to{transform:rotate(360deg)}}
body.nh-page :is(.directory-hero,.directory-panel,.dz-box,.dz-nav,.dz-progress,.dz-page,.pro-hero,.gl-hero,.gl-section,.gl-top,.gl-top-inner,.gl-page,.pro-card,.directory-card,.dz-row){background:var(--nr-card)!important;color:var(--nr-text)!important;border-color:var(--nr-line)!important}
body.nh-page :is(.directory-main,.dz-page,.gl-top,.gl-section,.gl-hero) :is(h1,h2,h3,h4,h5,strong,summary,label){color:var(--nr-text)!important}
body.nh-page :is(.directory-main,.dz-page,.gl-section,.gl-hero) :is(p,small,li,.dz-mono,.directory-fine){color:var(--nr-muted)!important}
body.nh-page :is(.directory-main,.gl-section,.gl-top,.gl-hero,.dz-nav,.dz-page) :is(a,button):not(.primary,.directory-primary,.dz-btn,.on){color:var(--nr-accent)!important}
body.nh-page :is(.dz-page,.directory-main,.gl-hero,.gl-section,.gl-top) :is(.primary,.directory-primary,.dz-btn,.gl-top-cta){background:var(--nr-accent)!important;color:var(--nr-dark)!important;border:1px solid var(--nr-accent)!important;box-shadow:none!important}
body.nh-page :is(.directory-main,.gl-section,.dz-page) :is(input,textarea,select){color:var(--nr-text)!important;background:var(--nr-bg)!important;border:1px solid var(--nr-line)!important}
body.nh-page .directory-hero{margin:22px 0 18px;border:1px solid;border-radius:20px;padding:clamp(18px,4vw,40px)}
body.nh-page .directory-hero h1{font:750 clamp(2rem,6vw,4rem)/1.05 system-ui!important;letter-spacing:-.045em}
body.nh-page .directory-lead{margin-block:12px}
body.nh-page .directory-search{display:flex!important;flex-wrap:wrap}
body.nh-page .directory-search input{width:120px;flex:auto}
body.nh-page .directory-main{padding-block:1px}
body.nh-page.dash .dz-nav{padding:8px;display:flex;gap:6px}
body.nh-page.dash:not(:has(#dz-app:not([hidden]))) .dz-nav{display:none!important}
body.nh-page.dash .dz-page{padding:20px 14px;border-radius:22px;max-width:min(1100px,100% - 24px)}
body.nh-page.dash .dz-page>section.dz-overview,body.nh-page.dash #dz-signin:not([hidden])~#dz-overview{margin-top:16px}
body.nh-page.dash #dz-signin:not([hidden])~#dz-overview{display:none!important}
body.nh-page.dash .dz-discord{min-height:46px}
body.nh-page.gl .gl-claim, body.nh-page.gl .gl-claim-box{display:flex!important;min-width:0!important;max-width:100%!important;width:100%;box-sizing:border-box}
body.nh-page.gl .gl-claim{gap:10px;flex-wrap:wrap}
body.nh-page.gl .gl-claim-box{flex:1 1 240px;align-items:center;padding:8px 12px;background:var(--nr-bg)!important;color:var(--nr-text)!important}
body.nh-page.gl .gl-claim-box input{flex:1 1 72px;width:0;min-width:0;border:none!important}
body.nh-page.gl .pro-menu details>div{max-width:min(220px,80vw);left:auto;right:0}
body.nh-page.gl .pro-menu details:first-child>div{right:auto;left:0}
body.nh-page.gl .pro-menu details summary{cursor:pointer}
body.nh-page.gl .pro-menu{width:100%;display:flex;flex-wrap:wrap;gap:6px;padding:0}
body.nh-page.gl .pro-menu details>div{background:var(--nr-card)!important;border-color:var(--nr-line)!important}
body.nh-page.gl .gl-top-inner{flex-wrap:wrap;max-width:100%;gap:6px}
body.nh-page.gl .gl-section :is(div,article,ul,li,a,form,input){min-width:0;max-width:100%;overflow-wrap:anywhere}
body.nh-page.gl :is(.gl-section,.gl-hero,.gl-top-inner){padding-inline:16px}
body.nh-page.gl #directory-search{display:flex;flex-wrap:wrap;gap:10px}
body.nh-page.gl #directory-search input{flex:1 0 135px}
body.nh-page.gl .gl-top{position:relative}
body.nh-page.gl :is(.gl-top,.gl-section,.gl-hero) :is(.gl-claim,.gl-claim-box) *{max-width:100%;min-width:0}
body.nh-page.gl .gl-top .pro-menu{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));width:100%}
body.nh-page.gl .pro-menu :is(summary,a){font-size:.79rem;white-space:normal;min-height:44px;padding:4px;display:flex;align-items:center;justify-content:center}
body.nh-page .claim .claim-points li{color:#d3e2ff!important}
body.nh-page.dash a.nh-back{display:flex;align-items:center;min-height:44px;margin:6px 14px;width:fit-content;color:var(--nr-accent);font-weight:700}
body.nh-page .nh-dock a,body.nh-page .nh-dock button{background:none;box-shadow:none}
body.nh-page.nh-studio .nh-dock{margin:1rem auto 2rem}
body.nh-page.nr-builder .official-banner,body.nh-page.nr-builder #beta-launch-plan{display:none!important}
body.nh-page.nh-choosing :is(#nh-start, #claim){scroll-margin-bottom:180px}
body.nh-page .directory-hero .directory-actions a{border-color:var(--nr-line)!important}
body.nh-page .nh-dialog,.nh-page .nh-dock,.nh-page .nh-cookies{font-family:system-ui,sans-serif!important}
body.nh-page.nh-studio .nh-dialog .nh-flex h2{color:#fff!important}
.nh-page :where(button,a,summary):hover{filter:brightness(1.12)}
body.nh-page.gl .gl-claim .button{white-space:normal;max-width:100%}
body.nh-page .nh-dialog input::placeholder,body.nh-page .directory-search input::placeholder{color:#95a6bd;opacity:1}
html[data-nh-mode=light] body.nh-page{--nr-bg:#f1f6fb;--nr-card:#fff;--nr-card2:#edf4f8;--nr-muted:#405269;--nr-line:#c5d9e5;--nr-text:#0e2035;--nr-accent:#075e7a;--nr-dark:#fff;background:#f1f6fb!important;color:#0e2035!important}
html[data-nh-mode=light] .nh-page :is(.nh-feature,.nh-shortcuts,.nh-intro,.nh-help,.nh-intro strong,.nh-links,.nh-top,.nh-top a,.nh-start a:not(.nh-go),#nh-title,.nh-shortcuts small,.nh-start .nh-label,.nh-start .nh-label span,.nh-brand span,.nh-back){color:#10233e!important}
html[data-nh-mode=light] .nh-page :is(.nh-shortcuts a,.nh-top,.nh-menu[open] nav,.beta-launch-card.wrap,.directory-panel,.nh-faq){background:white!important;border-color:#cbdde8!important}
html[data-nh-mode=light] .nh-page #nh-title span{color:#086983!important}
html[data-nh-mode=light] .nh-page .nh-visual{background:radial-gradient(ellipse closest-side,#b5d6ee,#f1f6fb00)}
html[data-nh-mode=light] .nh-page .nh-actions a{border-color:#88aaba!important}
html[data-nh-mode=light] .nh-page .nh-actions a.nh-go{background:#045872!important;color:white!important}
@media(max-width:600px){.nh-choosing .nh-start{padding-bottom:40px}.nh-page .nh-cookies{padding:10px 12px}.nh-page .nh-cookies p{font-size:.8rem}.nh-page .nh-cookies button{min-width:100px}body.nh-page.gl #directory-search input{max-width:100%}.nh-page .nh-dock{bottom:max(6px,env(safe-area-inset-bottom))}}
@media print{
 .nh-page :is(header,nav,button,.nh-meter,.nh-sphere,.nh-dock,.nh-cookies,.nh-dialog,.skip,form,.nh-visual,.fx,.page-bg,.nh-faq small){display:none!important}
 html body.nh-page,html body.nh-page *{background:none!important;color:black!important;text-shadow:none!important;box-shadow:none!important;overflow:visible!important;padding-bottom:0!important}
 body.nh-page article,body.nh-page .nh-shortcuts a{break-inside:avoid}body.nh-page .nh-feature{display:block}body.nh-page a[href^="https"]:after{content:" (" attr(href) ")";font-size:10pt}
}
`;
const faq=`<section aria-labelledby="nh-faq" class="nh-faq"><h2 id="nh-faq">Quick answers</h2>
<details><summary>How do I get my own link?</summary><p><a href="/join">Join NASER HQ</a>, get the Member role and sign in with Discord. <a href="/home?view=builder#claim">Choose your username</a> for a free public page.</p></details>
<details><summary>Can I keep my profile out of the directory?</summary><p>Yes. Turn off directory visibility in <a href="/profile-studio">Profile studio</a>. Anyone with your public link can still see your page.</p></details>
<details><summary>Is Hospital Siege playable yet?</summary><p>It’s in development. Check <a href="/guide#updates">announcements</a> for confirmed access.</p></details>
<small>Guide updated <time datetime="2027-01-01">January 1, 2027</time> · <a href="/support">Contact support</a></small></section>`;
