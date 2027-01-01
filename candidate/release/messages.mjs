// Same-origin creator inquiries only. Do not persist messages or send them to analytics.
function messagesClient() {
  const $ = id => document.getElementById('mi-'+id)
  const inquiries='/api/profile/inquiries', alerts='/api/alerts'
  let items=[], prefs, busy=false, generation=0
  async function api(url,method='GET',data) {
    const run=generation, ctl=new AbortController(), timer=setTimeout(()=>ctl.abort(),12000)
    try {
      const res=await fetch(url,{credentials:'same-origin',cache:'no-store',redirect:'error',
        method,signal:ctl.signal,...(data?{headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{})})
      if (run!==generation) throw Error()
      if (res.status===401) { clear(); guest(true); throw Error() }
      if (!res.ok) throw Error()
      const result=res.status===204?{}:await res.json()
      if (generation!==run || result.error || result.ok===false) throw Error()
      return result
    } finally { clearTimeout(timer) }
  }
  function clear() {
    generation++
    items=[]; prefs=null
    $('list').replaceChildren(); $('search').value=''
    $('inbox').hidden=$('login').hidden=$('settings').hidden=true
    $('note').textContent=$('count').textContent=$('state').textContent=''
    $('email').disabled=$('push').disabled=true
    $('email').checked=$('push').checked=false
  }
  function guest(enabled) {
    $('state').textContent=enabled?'Sign in to view your project inquiries.':'Sign-in is temporarily unavailable.'
    $('login').hidden=!enabled
  }
  function element(tag,text) {
    const node=document.createElement(tag); node.textContent=text||''; return node
  }
  function draw() {
    const term=$('search').value.trim().toLowerCase()
    const visible=items.filter(i=>[i.senderName,i.serviceTitle,i.brief,i.senderContact].join(' ').toLowerCase().includes(term))
    $('list').replaceChildren()
    $('count').textContent=visible.length?visible.length+' shown · '+visible.filter(i=>i.status==='new').length+' unread':
      items.length?'No matches. Try another search.':'No inquiries yet. Requests from your creator page will appear here.'
    for(const i of visible) {
      const row=element('details'), summary=element('summary'), date=new Date(i.createdAt)
      const meta=element('small',[i.senderName,Number.isFinite(+date)?date.toLocaleDateString():''].filter(Boolean).join(' · '))
      const status=element('span',i.status==='new'?'Unread':i.status==='archived'?'Archived':'Read')
      summary.append(element('strong',i.serviceTitle||'Project inquiry'),status,meta)
      row.append(summary,element('p',i.brief),element('small',i.senderContact))
      const email=String(i.senderContact||'').trim();
      if(/^[a-z0-9._+-]{1,64}@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(email)&&email.length<=254){
        const draft=element('a','Reply by email ↗')
        const [localPart,domain]=email.split('@')
        draft.href='mailto:'+encodeURIComponent(localPart)+'@'+encodeURIComponent(domain)+'?subject=NASER%20project%20inquiry'
        row.append(draft)
      }
      if(i.status==='new' && i.id!=null) {
        const button=element('button','Mark read'), note=element('small')
        note.setAttribute('role','status')
        button.onclick=async()=>{
          button.disabled=true; note.textContent='Saving…'
          try {
            await api(inquiries,'PATCH',{id:i.id,status:'read'})
            i.status='read'; draw()
            $('search').focus({preventScroll:true})
          } catch { note.textContent='Could not confirm. Refresh and try again.'; button.disabled=false }
        }
        row.append(button,note)
      }
      $('list').append(row)
    }
  }
  const scope='/naser-notifications/'
  const supported=()=>!!(navigator.serviceWorker && window.PushManager && window.Notification)
  async function current() {
    if (!supported()) return null
    const reg=await navigator.serviceWorker.getRegistration(scope)
    return reg?.scope===location.origin+scope ? reg.pushManager.getSubscription():null
  }
  async function settings(data) {
    const run=generation
    const sub=await current().catch(()=>null)
    if(run!==generation) return
    prefs=data
    $('email').disabled=data.emailReady!==true&&data.email!==true
    $('email').checked=!$('email').disabled && data.email===true
    $('push').disabled=data.push!==true&&!(supported() && data.pushReady===true && data.publicKey && Notification.permission!=='denied')
    $('push').checked=data.push===true
    $('note').textContent=[$('email').disabled?'Email unavailable.':'',$('push').disabled?'Push unavailable on this device.':data.push&&!sub?'Push is enabled for your account, not confirmed on this device.':''].join(' ').trim()
  }
  async function toggle(event) {
    const input=event.target, on=input.checked, isPush=input===$('push'), run=generation
    input.checked=!on
    if (busy || !prefs) return
    busy=$('refresh').disabled=$('email').disabled=$('push').disabled=true
    $('note').textContent='Saving…'
    let created, saved=false
    try {
      const change=isPush?{push:on}:{email:on}
      if (isPush && on) {
        if(await Notification.requestPermission()!=='granted' || generation!==run) throw Error()
        const reg=await navigator.serviceWorker.register('/naser-push.js',{scope})
        // A first installation can resolve registration before push is available.
        const worker=reg.installing || reg.waiting || reg.active
        if (!reg.active && worker && worker.state!=='activated') {
          await new Promise((resolve,reject)=>{
            const finish=()=>{
              clearTimeout(timer)
              worker.removeEventListener('statechange',check)
              if (worker.state==='activated') resolve()
              else reject(Error())
            }
            const check=()=>{ if(['activated','redundant'].includes(worker.state)) finish() }
            const timer=setTimeout(finish,10000)
            worker.addEventListener('statechange',check)
            check()
          })
        }
        if (generation!==run) throw Error()
        const prior=await current()
        const sub=prior||(created=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:prefs.publicKey}))
        change.subscription=sub.toJSON()
      }
      if (generation!==run) throw Error()
      const data=await api(alerts,'PUT',change)
      if(data[isPush?'push':'email']!==on) throw Error()
      saved=true
      if(isPush && !on) await (await current())?.unsubscribe()
      await settings(data)
      if(input.checked!==on) throw Error()
      $('note').textContent=on?'Alerts enabled.':'Alerts turned off.'
    } catch {
      if(!saved && created) await created.unsubscribe().catch(()=>{})
      if(run===generation) {
        $('email').disabled=$('push').disabled=true
        $('note').textContent='Could not confirm your settings. Refresh to check.'
      }
    } finally {busy=$('refresh').disabled=false;if(run!==generation&&!document.hidden&&$('login').hidden)load()}
  }
  async function load() {
    if(busy) return
    clear()
    const run=generation
    $('refresh').disabled=true; $('state').textContent='Checking your account…'
    try {
      const me=await api('/api/me')
      if(!me.user) return guest(me.enabled===true)
      $('settings').hidden=false
      $('note').textContent='Checking availability…'
      api(alerts).then(settings).catch(()=>{if(run===generation) $('note').textContent='Alert settings unavailable. Refresh to retry.'})
      const result=await api(inquiries)
      if(!Array.isArray(result.inquiries)) throw Error()
      items=result.inquiries; draw()
      $('inbox').hidden=false; $('state').textContent=''
    } catch { if(run===generation) $('state').textContent='Inbox unavailable. Check your connection and refresh.' }
    finally { $('refresh').disabled=false }
  }
  $('refresh').onclick=load; $('search').oninput=draw
  $('email').onchange=$('push').onchange=toggle
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();else load()})
  window.addEventListener('pagehide',clear)
  window.addEventListener('pageshow',e=>{if(e.persisted) load()})
  load()
}
const inboxHtml=`<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Messages | Naser Hub</title><link rel="stylesheet" href="/naser-messages.css">
<script defer src="/naser-messages.js"></script></head><body class="naser-repaired">
<a class="mi-skip" href="#main">Skip to content</a>
<main id="main"><div class="mi">
<small>NASER HUB / CREATOR INBOX</small>
<div class="mi-top"><h1>Messages</h1><button id="mi-refresh">Refresh</button></div>

<p role="status" id="mi-state"></p><noscript>Enable JavaScript to open your inbox.</noscript>
<a id="mi-login" hidden href="/dashboard">Continue to sign in →</a>
<section id="mi-inbox" hidden><h2>Project inquiries</h2>
<input aria-label="Search inquiries" type="search" placeholder="Search by name or project" id="mi-search" autocomplete="off">
<p id="mi-count" role="status"></p><div id="mi-list"></div></section>
<details id="mi-settings" hidden><summary>Notification settings</summary>
<label><input type="checkbox" id="mi-email" disabled>Email alerts</label>
<label><input type="checkbox" id="mi-push" disabled>Push notifications</label>
<small>Enabling push here replaces the previous device. Turning it off stops all push alerts.</small>
<small role="status" id="mi-note"></small></details>
</div></main></body></html>`
const inboxCss=`
:root{color-scheme:dark;--mi-bg:#07111f;--mi-text:#eef7ff;--mi-card:#102238;--mi-accent:#69e9ff;--mi-line:#304961;--mi-sub:#b3c8df}
html[data-nh-mode=light]{color-scheme:light;--mi-bg:#f1f7fe;--mi-text:#12243a;--mi-card:white;--mi-accent:#006584;--mi-line:#a7bccf;--mi-sub:#455e77}
body.naser-repaired{margin:0;background:var(--mi-bg);color:var(--mi-text)}
.mi-skip:not(:focus){position:absolute;left:-9999px}
.mi,.mi *{box-sizing:border-box;min-width:0;overflow-wrap:anywhere}
.mi{font:16px/1.5 system-ui,sans-serif;max-width:760px;padding:32px 16px 132px;margin:auto}
.mi [hidden]{display:none!important}.mi :focus-visible{outline:3px solid var(--mi-accent);outline-offset:3px}
.mi h1{margin:0;font-size:clamp(2rem,7vw,3rem);letter-spacing:-.05em}
.mi h2{font-size:1.15rem}.mi-top{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.mi a,.mi-skip,.mi>small,.mi span{color:var(--mi-accent)}
.mi>small{letter-spacing:.15em;font-weight:750;font-size:.74rem}
.mi section,.mi details,.mi input[type=search],.mi button{background:var(--mi-card);color:inherit;border:1px solid var(--mi-line);border-radius:20px;padding:16px;margin-top:16px;font:inherit}
.mi section h2{margin:0}.mi section details,.mi input[type=search]{background:var(--mi-bg);border-radius:14px}
.mi input[type=search]{width:100%}.mi button{display:block;cursor:pointer;padding:9px 16px;margin:8px 0;color:var(--mi-accent);font-weight:650;min-height:44px}
.mi button:disabled{opacity:.65}.mi summary{cursor:pointer;font-weight:650;padding:10px 0}.mi span{font-size:.85rem;margin-left:12px}
.mi details a[href^="mailto:"]{display:flex;align-items:center;min-height:44px;margin-top:6px;width:fit-content}
.mi small,.mi p{display:block;color:var(--mi-sub)}.mi details p{white-space:pre-wrap;color:inherit}
.mi label{display:flex;gap:10px;align-items:center;min-height:48px}.mi input[type=checkbox]{width:20px;height:20px}
`
export function messagesRoute(req) {
  const path=new URL(req.url).pathname
  if(!["/messages","/naser-messages.js","/naser-messages.css"].includes(path)) return null
  const files=new Map([['/messages',['text/html',inboxHtml]],['/naser-messages.css',['text/css',inboxCss]],['/naser-messages.js',['text/javascript','('+messagesClient.toString()+')()']]])
  if(!files.has(path)) return null
  const [type,body]=files.get(path)
  const headers={'content-type':type+'; charset=utf-8','cache-control':'private, no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer','x-robots-tag':'noindex','content-security-policy':"default-src 'none'; script-src 'self'; style-src 'self'; worker-src 'self'; connect-src 'self'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"}
  if(!['GET','HEAD'].includes(req.method)) return new Response(null,{status:405,headers:{...headers,Allow:'GET, HEAD'}})
  return new Response(req.method==='HEAD'?null:body,{headers})
}
