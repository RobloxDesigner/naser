// Server response edits only for the known site templates. Keep existing account management.
const versions = new Map([
  ['/dashboard.js', 'ba10907f30565c81786a2ae07fcfbef9d4efa314e6e8cacc330f0e8d3c842db7'],
  ['/naser-site-v6.js', '22c81f83154913c49817204c46506e310b190574a25b4f1412d366566f7458be'],
  ['/naser-profile-v5.js','f3d37a4756a16a4fbbc60fe2ff88c335fba9f8e7a02be6b541c9f32f6e6315b1']
]);
const pages = new Set(['/','/home','/guide','/dashboard','/u/naser']);
export const isView = p => pages.has(p) || versions.has(p);
const retry = {
  cancelled:'Sign-in cancelled. You can try again when ready.',
  'oauth-denied':'Discord did not approve sign-in. Try again.',
  'not-configured':'Discord sign-in is temporarily unavailable.',
  'server-required':'Join NASER HQ in Discord, then try again.',
  'member-required':'Finish Member verification in NASER HQ, then try again.',
  'roles-unavailable':'Discord roles could not be checked. Try again shortly.',
  'missing-code':'Discord did not finish sign-in. Start again.',
  'missing-state':'Sign-in expired. Start again from this page.',
  'invalid-state':'Sign-in expired. Start again from this page.',
  'token-exchange':'Discord could not complete sign-in. Try again.',
  'user-info':'Discord could not load your account. Please try again.'
};
export const reason = v => Object.hasOwn(retry,v) ? v : 'oauth-denied';
const stamp='plan-review-1231';
function one(s,from,to){
  if (s.split(from).length!==2) throw new Error('Template changed. Review before integration.');
  return s.replace(from,()=>to);
}
export function markup(path,html){
  let s=html;
  for(const file of versions.keys()){
    const src='src="'+file;
    if(s.includes(src)) s=s.replace(new RegExp('src="'+file.replaceAll('.','[.]')+'(?:[?][^"]*)?"','g'),src+'?v='+stamp+'"');
  }
  if (path==='/dashboard') {
    s=one(s,'<a class="dz-btn dz-ghost" href="/#membership">Manage or cancel</a>',
      '<a class="dz-btn dz-ghost" href="/guide#billing-help">Manage or cancel</a>');
    // Order sign-in before marketing content; keep IDs used by the existing app.
    const section=s.match(/<section id="dz-signin"[\s\S]*?<\/section>/)?.[0];
    if (!section) throw Error('Missing sign-in view');
    s=one(s,section,'');
    s=one(s,'<section id="dz-overview"',section+'\n    <section id="dz-overview"');
    s=s.replace(/<section id="dash-debug"[\s\S]*?<\/section>/,'<div hidden id="dash-debug"></div>')
      .replace('Sign in with the Discord account you use in Naser Hub.', 'Discord asks to identify you and allow joining NASER HQ. No payment required.')
      .replace(/<p>Send your invite link\. When a friend subscribes[^<]*<b>[^<]*<\/b>[^<]*<\/p>/,'<p>Share your page. New paid memberships and referral credits are not available.</p>')
      .replace(/<p class="dz-fine">Credit, not cash:[^<]*<\/p>/,'');
  }
  if (path==='/guide') {
    s=s.replace('Pick your plan.','Preview planned memberships.')
      .replace('Start free. Upgrade any time. Paid plans add a Discord role and its channels.', 'Start with a free page. Paid membership sign-ups are closed.')
      .replace('<p class="gl-tag">Most popular</p>','')
      .replace(/<a class="button(?: primary)?" href="\/#membership">Subscribe<\/a>/g,'<span class="gl-tag">Planned</span>')
      .replace(/<p class="gl-fine">Free trial on your first plan:[\s\S]*?<\/p>/,'<p class="gl-fine">Proposed monthly prices in USD for adults 18+. <a class="text-link" href="/shop">View Shop</a></p>')
      .replace(/<p><strong>🤝 Invite friends,[\s\S]*?<\/p>/,'')
      .replace(/<details><summary>How do I subscribe\?[\s\S]*?<\/details>/,'<details><summary>Can I subscribe?</summary><p>Not yet. See <a href="/shop">planned memberships</a>. Please do not send payment.</p></details>')
      .replace(/<details><summary>How do invite links work\?[\s\S]*?<\/details>/,'')
      .replace('<details><summary>How do I manage or cancel?', '<details id="billing-help"><summary>How do I manage or cancel?')
      .replace('claim a page, subscribe and get roles (we only see your username)','claim your page. The Discord consent screen lists the permissions requested');
  }
  if (path==='/'||path==='/u/naser'||path==='/home') {
    s=s.replace(/<section id="membership"[^>]*>[\s\S]*?<\/section>/,section=>section
      .replace('Membership plans</h2>','Planned memberships</h2>')
      .replace('Support the server.</h2>','Planned memberships</h2>')
      .replace('Optional upgrade','Preview only')
      .replace(/<p class="plans-lede">[\s\S]*?<\/p>/,'<p class="plans-lede">Your free page stays free. Paid plans are not open yet.</p>')
      .replace(/<p class="muted">Publishing a city[^<]*<\/p>/,'<p class="muted">Basic listings stay free. Paid plans are not open yet.</p>')
      .replace(/<p class="label">1 week free trial<\/p>/g,'')
      .replace(/<button [^>]*data-tier="(silver|gold|champion)"[^>]*>[^<]*<\/button>/g,'<span class="label" data-availability="planned">Planned</span>')
      .replace('Checking plan availability…','Membership sign-ups are closed.')
      .replace(/Connect Discord after payment( ↗)?/,'Sign in with Discord')
      .replace('href="/auth/discord"','href="/auth/discord?next=dashboard"')
      .replace('18+ · Secure Square checkout · USD + tax','18+ · Planned prices in USD')
      .replace('Prices are in USD plus any tax shown at official Square checkout.', 'Planned monthly prices in USD.')
      .replace('href="/guide#plans"','href="/shop"'))
      .replace('id="nav-plans" href="/#membership" hidden>Plans','id="nav-plans" href="/shop">Shop')
      .replace('Compare memberships','Preview memberships')
      .replace('💎 Upgrades','Planned memberships').replace('roles added automatically after paying','role assignment is pending testing');
  }
  return s.replaceAll('href="/#membership"','href="/shop"');
}
export async function javascript(path,original){
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(original))),x=>x.toString(16).padStart(2,'0')).join('');
 if(versions.get(path)!==hash) throw Error('Asset changed. Do not overwrite newer work.');
 let s=original.replaceAll('\r\n','\n');
 if(path === '/dashboard.js'){
   s=one(s,'const draftKey = "naser.creator-suite.v1";','let draftKey;');
   s=one(s,'  initCreatorSuite();','');
   s=one(s,'    render(me, pr);',`    const stableId = me.user.id ?? me.user.uid ?? pr?.profile?.uid;
    if (stableId != null) {
      draftKey="naser.creator-suite.v2:"+String(stableId);
      initCreatorSuite();
    } else {
      if ($("creator-save-draft")) $("creator-save-draft").disabled=true;
      if ($("creator-clear-draft")) $("creator-clear-draft").disabled=true;
      if ($("creator-suite-status")) $("creator-suite-status").textContent="Draft storage needs a verified account ID.";
    }
    render(me, pr);`);
   s=one(s,'if (me.access) {','if (me.user && ["owner","staff"].includes(me.access)) {');
   s=one(s,'Free plan. Every paid plan starts with a free trial.','Free plan. Paid memberships are planned.');
   s=one(s,'m.tier === "champion" ? "Compare plans" : "Upgrade"','"Preview plans"');
   s=one(s,'me = await r.json();',`if (!r.ok) throw Error("account unavailable");
      me = await r.json();
      if (!me || typeof me.enabled !== "boolean") throw Error("bad account response");`);
   s=one(s,'if (!me.enabled || new URLSearchParams(location.search).get("auth") === "not-configured") {',`const errors=${JSON.stringify(retry)};
      const problem=new URLSearchParams(location.search).get("auth");
      const message=$("dz-signin").querySelector("p");
      if (Object.hasOwn(errors,problem)) message.textContent=errors[problem];
      if (!me.enabled) {`);
   s=one(s,'$("dz-state").hidden = true;\n    $("dz-app").hidden = false;',`$("dz-state").hidden = true;
    $("dz-app").hidden = false;
    const sessionOwner=me.user.id ?? me.user.uid;
    let checking=false;
    async function revalidate(){
      if(checking || document.hidden) return;
      checking=true;
      $("dz-app").hidden=true;
      try {
        const res=await fetch("/api/me",{cache:"no-store",credentials:"same-origin"});
        if(!res.ok) throw Error();
        const next=await res.json();
        if (!next?.user || sessionOwner==null || (next.user.id ?? next.user.uid)!==sessionOwner ||
            next.access?.eligible!==me.access?.eligible || next.user.staff!==me.user.staff || next.access?.owner!==me.access?.owner || (next.access!==me.access && (typeof next.access==="string" || typeof me.access==="string"))) {
          location.replace("/dashboard");return;
        }
        $("dz-state").hidden=true;
        $("dz-app").hidden=document.hidden;
      } catch {
        $("dz-state").textContent="Can't verify your session. Reconnect and reload.";
        $("dz-state").hidden=false;
      } finally { checking=false; }
    }
    addEventListener("pagehide",()=>{ $("dz-app").hidden=true; });
    addEventListener("pageshow",e=>{ if(e.persisted) revalidate(); });
    document.addEventListener("visibilitychange",()=>{ if(document.hidden) $("dz-app").hidden=true; else revalidate(); });`);
   s=one(s,'await fetch("/api/membership/logout", { method: "POST", credentials: "same-origin" }).catch(() => {});\n    location.reload();',`$("dz-app").hidden = true;
    try {
      const out=await fetch("/api/membership/logout",{method:"POST",credentials:"same-origin"});
      if (!out.ok) throw Error();
      location.replace("/dashboard");
    } catch {
      $("dz-state").hidden=false;
      $("dz-state").textContent="Couldn't confirm sign-out. Try again.";
    }`);
   s=one(s,'  load();\n})();',`  load().catch(()=>{ $("dz-app").hidden=true; $("dz-state").hidden=false; $("dz-state").textContent="Couldn't load your dashboard. Please reload."; });
})();`);
 } else {
   if(path==='/naser-site-v6.js') {
     s=one(s,'if (!me?.access) return;', 'if (!me?.user || !["owner","staff"].includes(me.access)) return;');
     s=one(s,'if (!q) { showLog(d.log); return; }','if (!q) { if(!Array.isArray(d.log)){panel.hidden=true;return;} showLog(d.log); return; }');
     s=one(s,'const { reports } = await r.json();','const { reports } = await r.json(); if(!Array.isArray(reports))return;');
   }
   s=s.replaceAll('Payments are temporarily unavailable. Free pages and the directory remain open.', 'Paid memberships are planned. Free pages and the directory remain open.')
      .replaceAll('Membership checkout is temporarily unavailable. Please check back soon.', 'Paid memberships are planned. Sign-in is currently unavailable.')
      .replaceAll('"#membership":"/#membership"','"#membership":"/shop"')
      .replaceAll('"/home#membership"','"/shop"');
 }
 return s;
}
