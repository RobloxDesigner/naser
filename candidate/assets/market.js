const $=s=>document.getElementById(s), el=(tag,text='',style='')=>{
 const t=document.createElement(tag);t.textContent=text;if(style)t.className=style;return t
}, add=(parent,...nodes)=>{parent.append(...nodes);return parent},
 link=(text,href)=>Object.assign(el('a',text),{href}),
 button=(text,fn,style='')=>{
 const b=el('button',text,style);b.type='button';b.onclick=async()=>{
  b.disabled=true;try{await fn()}catch(e){alert(e.message)}finally{b.disabled=false}
 };return b;
},money=c=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(c/100);
const local=location.protocol==='file:'||document.documentElement.dataset.local==='preview';
let me,page='browse',list=[],kind='sale',condition='Used',photos=[],key,safetyId,posting=false,epoch=0;
async function api(route,body,file){
 if(local)throw Error('Offline preview only. No uploads or submissions.');
 const res=await fetch('/api/marketplace/'+route,{cache:'no-store',credentials:'same-origin',method:body||file?'POST':'GET',
  headers:{'X-Market':'1',...(body?{'Content-Type':'application/json'}:{})},body:file||(body?JSON.stringify(body):undefined)});
 const data=await res.json().catch(()=>({}));
 if(!res.ok)throw Object.assign(Error(data.error||'Please try again.'),{status:res.status});
 return data;
}
function notice(t){$('notice').textContent=t}
const fill=(id,arr)=>arr.forEach(v=>$(id).add(new Option(v,v)));
function access(title,desc,signin=false){
 $('market').hidden=$('post').hidden=true;
 $('entry').hidden=false;$('entry').replaceChildren(el('h2',title),el('p',desc),signin?link('Sign in with Discord','/auth/discord?next=dashboard'):link('Get support','/support'));
}
async function start(){
 if(local){me=window.demo;setup();compose();return}
 try{me=await api('me')}catch(e){notice('NASER Hub · 18+');access('Member access',e.message,e.status===401);return}
 $('erase').hidden=false;
 if(me.suspended){notice('Access paused.');access('Contact support','You can ask for review or delete your market data.');return}
 if(!me.accepted){
   notice('For approved members 18 and over.');
   const box=$('entry');box.hidden=false;
   const agree=button('Accept rules and continue',async()=>{await api('accept',{accept:true,version:me.version});await start()},'primary');
   box.replaceChildren(el('h2','Before you post'),...me.rules.map(s=>el('p',s)),link('Terms of use','/terms'),link('Privacy notice','/privacy'),agree);return
 }
 for(const line of me.rules) $('guidelines').append(el('p',line));
 $('entry').hidden=true;$('market').hidden=$('post').hidden=false;
 $('review').hidden=!me.moderator;setup();
 await refresh();
 if(location.hash==='#post')compose();
}
function setup(){
 fill('category',me.options.categories);fill('city',me.options.cities);fill('reason',me.options.reasons);
 if(!me.trial){document.querySelector('[data-kind=auction]').textContent='Auction · Planned';document.querySelector('[data-kind=auction]').disabled=true;$('kindFilter').querySelector('[value=auction]').hidden=true}
 for(const c of me.options.conditions){
  const b=button(c,()=>setCondition(c));b.dataset.condition=c;$('conditions').append(b)
 }
}
function setCondition(c){condition=c;for(const b of $('conditions').children)b.setAttribute('aria-pressed',String(b.dataset.condition===c))}
function setKind(val){
 kind=val;
 for(const b of document.querySelectorAll('[data-kind]'))b.setAttribute('aria-pressed',String(b.dataset.kind===val));
 $('duration').hidden=$('testNote').hidden=kind!=='auction';
 $('autoWrap').hidden=kind==='auction';$('priceLabel').textContent=kind==='auction'?'Starting bid':'Price';
}
for(const b of document.querySelectorAll('[data-kind]'))b.onclick=()=>setKind(b.dataset.kind);
function thumbnails(){
 const rail=$('rail');rail.replaceChildren(rail.firstElementChild);
 for(const [i,f] of photos.entries()){
   const item=el('div','','thumb'),media=el(f.video?'video':'img');media.src=f.url;
   const del=button('×',()=>{photos.splice(i,1);URL.revokeObjectURL(f.url);thumbnails()});
   del.setAttribute('aria-label','Remove attachment '+(i+1));rail.append(add(item,media,del));
 }
 for(let i=photos.length;i<3;i++)rail.append(el('div','','placeholder'));
 $('count').textContent=photos.filter(f=>!f.video).length+' / 12 Photos · '+photos.filter(f=>f.video).length+' / 1 Video';
}
$('files').onchange=()=>{
 $('formError').textContent='';
 for(const file of $('files').files){
  const video=file.type.startsWith('video/');
  if(!['image/jpeg','image/png','image/webp','video/mp4','video/quicktime'].includes(file.type)||file.size>(video?20:5)*1024*1024||photos.filter(f=>f.video===video).length>=(video?1:12)){
    $('formError').textContent='Some files did not fit the format, count or size limits.';continue
  }
  photos.push({file,video,url:URL.createObjectURL(file)});
 }
 $('files').value='';thumbnails();
};
function clear(){for(const f of photos)URL.revokeObjectURL(f.url);photos=[];$('item').reset();$('formError').textContent='';thumbnails()}
function compose(){
 clear();setKind('sale');setCondition('Used');key=crypto.randomUUID();$('composer').showModal();document.querySelector('.sheet').scrollTop=0;
 if(local){$('send').textContent='Preview listing · Offline';notice('Private preview. No uploads.');$('post').hidden=false}
}
$('post').onclick=compose;
$('composer').oncancel=e=>{if(posting)e.preventDefault()};
$('composer').onclose=()=>{clear();if(location.hash==='#post'&&!local)history.replaceState(null,'','/marketplace')};
$('cancel').onclick=()=>{if(!posting)$('composer').close()};
$('item').onsubmit=async e=>{
 e.preventDefault();if(posting)return;
 const form=Object.fromEntries(new FormData(e.target));
 if(!/^\d{1,5}(\.\d{1,2})?$/.test(form.price)||Number(form.price)<=0||Number(form.price)>10000){$('formError').textContent='Enter $0.01 to $10,000.';return}
 if(local){$('formError').textContent='Preview only · '+form.title+' · '+condition+' · '+money(Math.round(Number(form.price)*100))+' · '+form.city+'. Nothing was posted.';return}
 posting=true;$('formError').textContent='';$('send').disabled=true;document.querySelector('.sheet').inert=true;
 try{
   const ids=[];
   for(const [i,f] of photos.entries()){
    $('send').textContent='Checking attachment '+(i+1)+' of '+photos.length;
    if(!f.id)f.id=(await api('upload',null,f.file)).id;
    ids.push(f.id)
   }
   $('send').textContent='Submitting…';
   await api('post',{...form,days:Number(form.days),kind,condition,auto:kind==='sale'&&$('auto').checked,key,media:ids});
   $('composer').close();await refresh('mine','Sent for review. Only you and reviewers can see it.');
 }catch(e){$('formError').textContent=e.message;document.querySelector('.sheet').scrollTop=99999}
 finally{posting=false;document.querySelector('.sheet').inert=false;$('send').disabled=false;$('send').textContent='Submit for review'}
};
async function refresh(view=page,note){
 const ticket=++epoch;page=view;
 $('feed').replaceChildren();$('tools').hidden=page==='questions';
 for(const b of $('tabs').children)b.setAttribute('aria-pressed',String(b.dataset.page===page));
 try{
   const data=await api(page==='questions'?'questions':'feed?view='+page);
   if(ticket!==epoch)return;
   list=data.items||data.messages;paint();
   notice(note||(me.trial?'Private test · No money or binding bids.':'Reviewed items · City only · No checkout.'));
 }catch(e){notice(e.message);if(e.status===401)access('Session ended','Sign in again to view listings.',true)}
}
const action=async(kind,id,extra={})=>{const res=await api(kind,{id,...extra});await refresh();return res};
function paint(){
 const root=$('feed');root.replaceChildren();
 if(page==='questions'){
  for(const q of list){
    const box=add(el('article','','tile'),el('b',q.title),el('p',q.incoming?'Someone asked: Is this still available?':'You asked: Is this still available?'),el('small','Reply: '+q.reply));
    if(q.incoming)box.append(add(el('div','','row'),...['available','unavailable'].map(t=>button(t==='available'?'Available':'Unavailable',()=>action('answer',q.id,{reply:t})))));
    root.append(box)
  }
 }else for(const a of list){
  if($('kindFilter').value&&a.kind!==$('kindFilter').value||![a.title,a.city,a.category,a.description].join(' ').toLowerCase().includes($('find').value.trim().toLowerCase()))continue;
  const box=el('article','','tile'),row=el('div','','row');
  if(a.media.length){
    const media=el('div','','rail');for(const m of a.media){
     const clip=m.mime.startsWith('video'),asset=el(clip?'video':'img');
     if(clip){asset.controls=true;asset.preload='metadata';asset.playsInline=true}
     else{asset.alt=a.title;asset.loading='lazy'}
     asset.src='/api/marketplace/media/'+m.id;media.append(asset)
    }box.append(media)
  }
  const auction=a.kind==='auction';
  add(box,el('span',(auction?'Auction preview':'For sale')+' · '+a.status,'badge'),el('h2',a.title),el('p',(auction?(a.top?'Top test bid: ':'Starts at '):'')+money(a.top||a.cents),'price'),el('p',a.description),el('small',a.category+' · '+a.condition+' · '+a.city),el('small',a.mine?'Your listing':a.alias));
  if(auction&&a.expires)box.append(el('small','Test ends '+new Date(a.expires*1000).toLocaleString()));
  if(a.mine){
   if(!auction&&a.status==='live')row.append(button('Mark sold',async()=>{if(confirm('Mark this item sold? No payment will be taken.'))await action('sold',a.id)}));
   row.append(button('Remove',async()=>{if(confirm('Delete this post and its attachments?'))await action('remove',a.id)}));
  }else if(page==='review'){
   for(const r of a.reports)box.append(el('p',r,'error'));
   for(const d of ['approve','reject','suspend'])row.append(button(d==='suspend'?'Suspend seller':d[0].toUpperCase()+d.slice(1),async()=>{
     if(confirm(d==='approve'?'Reviewed all media, title, safety, recall status, ownership, privacy and reports? Publish this listing?':d+'?'))await action('moderate',a.id,{decision:d,checked:true});
   }));
  }else{
   if(auction&&me.trial){
    row.append(button('Test bid',async()=>{
     const price=prompt('Test amount in USD. No real transaction.');
     if(price&&confirm('Record a nonbinding test bid of $'+price+'?'))await action('bid',a.id,{price,key:crypto.randomUUID(),confirm:true})
    },'primary'));
    if(a.myBid)row.append(button('Retract my bids',()=>action('retract',a.id)))
   }else if(!auction)row.append(button('Is this available?',async()=>{const data=await api('ask',{id:a.id});await refresh('questions',data.reply==='pending'?'Question sent.':'Reply: '+data.reply)},'primary'));
   row.append(button('Report',()=>{safetyId=a.id;$('safety').showModal()}),button('Block seller',async()=>{if(confirm('Hide each other’s listings and stop availability questions?'))await action('block',a.id)}));
  }
  box.append(row,link("Request private image removal","/marketplace/removal?item="+a.id));root.append(box)
 }
 if(!root.children.length)root.append(add(el('article','','tile'),el('h2',page==='questions'?'No availability questions':page==='review'?'Nothing awaiting review':'No listings here yet'),el('p',page==='browse'?'Change your search or post the first item.':'Check back later.')));
}
$('flag').onsubmit=async e=>{e.preventDefault();try{await action('report',safetyId,{type:$('target').value,reason:$('reason').value});$('safety').close();notice('Report received for review.')}catch(err){alert(err.message)}};
$('dismiss').onclick=()=>$('safety').close();
for(const b of $('tabs').children)b.onclick=()=>{ $('find').value='';$('kindFilter').value='';refresh(b.dataset.page)};
$('find').oninput=$('kindFilter').onchange=paint;
$('erase').onclick=async()=>{
 if(confirm('Delete your market posts, files, questions, reports, blocks and test bids? This cannot be undone. Your Hub account will remain.')){
  try{await api('erase',{confirm:'DELETE MY MARKET DATA'});location.replace('/marketplace')}catch(e){alert(e.message)}
 }
};
addEventListener('pagehide',()=>{if(!local)$('market').hidden=true});
addEventListener('pageshow',e=>{if(e.persisted&&!local)location.reload()});
start();
