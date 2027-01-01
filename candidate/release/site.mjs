import base,{sessionOf,nrProbeSquare} from "./active.mjs";
import {healthRoute} from "./health.mjs";
import {withReleaseGate} from "./auth/release-gate.mjs";
import {javascript} from "./auth/public-ui.mjs";
import {protect} from "./security/edge.mjs";
import {enhance,shellAsset,fallbackLink,hubRoute} from "./creator-shell.mjs";
import {profileStudioRoute} from "./profile-studio.mjs";
import {messagesRoute} from "./messages.mjs";
import {alertRoute,notifyInquiry} from "./alerts.mjs";
import {operationGate} from "./ops.mjs";
const release=operationGate(withReleaseGate(base),{alertRoute,notifyInquiry,sessionOf});
const views=new Set(['/','/home','/u/naser','/dashboard','/guide','/directory','/website','/support','/company','/privacy','/terms','/refunds','/disclosures','/verify','/delete-account','/report','/directory/list','/directory/promote']);
const shortLinks=new Map([['/inbox','/messages'],['/message','/messages'],['/notifications','/messages#mi-settings'],['/policies','/legal'],['/community','/hub'],['/announcements','/updates']]);
const protectedSite=protect(release,{
 verifiedEdgeAddress:r=>r.headers.get("CF-Connecting-IP"),
 resolveAccount:async(r,e)=>{if(!(r.headers.get("cookie")||"").includes("naser_session="))return null;return (await sessionOf(r,e))?.uid||null}
});
export default {...protectedSite,async fetch(req,env,ctx){
 const u=new URL(req.url), p=u.pathname.replace(/\/+$/,'')||'/';
 if(u.hostname==="www.naser.trade" && ['GET','HEAD'].includes(req.method)) return Response.redirect('https://naser.trade'+u.pathname+u.search,308);
 if(['GET','HEAD'].includes(req.method)){
   const short=shortLinks.get(p);
   if(short&&!u.search)return new Response(null,{status:302,headers:{Location:short,'Cache-Control':'no-store'}});
   if(p==='/home'&&!u.search)return new Response(null,{status:302,headers:{Location:'/hub','Cache-Control':'no-store'}});
   if(['/hub','/messages','/legal','/cookies','/updates','/unsubscribe','/profile-studio'].includes(p)&&u.pathname!==p)
    return new Response(null,{status:308,headers:{Location:p+u.search,'Cache-Control':'no-store'}});
 }
 const studio=shellAsset(req)||profileStudioRoute(req)||messagesRoute(req)||hubRoute(req);
 if(studio){
   if(studio.status===200&&studio.headers.get('Content-Type')?.startsWith('text/html')&&req.method==='GET')return new Response(enhance(p,await studio.text()),{headers:studio.headers});
   return studio;
 }
 if((p==='/membership'||p==='/plans')&&['GET','HEAD'].includes(req.method))return new Response(null,{status:302,headers:{Location:'/shop#membership','Cache-Control':'no-store'}});
 if(p==='/naser-dashboard-reviewed.js'&&['GET','HEAD'].includes(req.method)){
   const res=await env.ASSETS.fetch(new Request(new URL('/dashboard.js',u)));
   if(!res.ok)return res;
   const body=await res.text();
   let code=body;
   try{code=await javascript('/dashboard.js',body);}catch{}
   return new Response(req.method==='HEAD'?null:code,{headers:{'Content-Type':'text/javascript; charset=utf-8','X-Content-Type-Options':'nosniff','Cache-Control':'private, no-store'}});
 }
 const health=await healthRoute(req,env,ctx,protectedSite.fetch.bind(protectedSite),nrProbeSquare);
 if(health)return health;
 const response=await protectedSite.fetch(req,env,ctx);
 // Do not replace a real endpoint or redirect a POST or callback.
 const alias=fallbackLink(p);
 if(alias&&response.status===404&&['GET','HEAD'].includes(req.method)&&!u.search)
   return new Response(null,{status:302,headers:{Location:alias,'Cache-Control':'no-store'}});
 if((!views.has(p)&&!/^\/u\/[a-z0-9_]{1,32}$/i.test(p))||req.method!=='GET'||response.status!==200||!(response.headers.get("content-type")||"").includes("text/html"))return response;
 let html=await response.text();
 if(p==='/dashboard')html=html.replace(/<div class="dz-gate">\s*<b>Get the free \$100 role for 30 days<\/b>[\s\S]*?<\/div>\s*<\/div>/,'<div class="dz-gate"><b>Memberships are planned</b><p>Paid sign-ups are closed. No payment is needed for a free page.</p><a class="dz-btn dz-ghost" href="/shop">Compare plans</a></div>');
 if(p==='/home')html=html.replace(/<li><a [^>]+>🎁 Free trial<\/a>[^]*?<\/li>/,'').replace('Grant the free 30-day $100 trial role by hand when someone opens a claim ticket.','Membership enrollment is closed. Do not collect payments or promise roles.');
 if(p==='/guide')html=html.replace(/<p><strong>🎁 Free \$100 role for 30 days:<\/strong>[\s\S]*?<\/p>/,'');
 const view=p==='/'&&[...u.searchParams.keys()].some(k=>!k.startsWith('utm_'))?'account':u.searchParams.get('view');
 html=enhance(p,html,view);
 const headers=new Headers(response.headers);
 for(const key of ['content-length','content-encoding','content-range','etag','last-modified','content-md5','digest'])headers.delete(key);
 headers.set('Cache-Control','private, no-store');
 return new HTMLRewriter().on('script[src^="/dashboard.js?"]',{element(el){el.setAttribute('src','/naser-dashboard-reviewed.js')}}).on('a[href="/#membership"],a[href="/guide#plans"]',{element(el){el.setAttribute("href","/shop#membership")}})
 .on('button[data-tier]',{element(el){el.replace('<span class="label" data-availability="planned">Planned</span>',{html:true})}})
 .transform(new Response(html,{status:response.status,headers}));
}};
