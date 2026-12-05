(function planner(){
 const form=document.querySelector('#plan'), list=document.querySelector('#drafts'), status=document.querySelector('#status'), fallback=document.querySelector('#fallback');
 const key='naser-ad-drafts-v1';
 let drafts=[];
 function render(id=''){
   list.replaceChildren(new Option('New campaign',''),...drafts.map(d=>new Option(d.brand,d.id)));
   list.value=id;
 }
 function select(){
   const draft=drafts.find(d=>d.id===list.value);
   form.reset();
   for(const field of new FormData(form).keys())form.elements[field].value=draft?.[field]||'';
   fallback.hidden=true;
 }
 function persist(next,id){
   try{localStorage.setItem(key,JSON.stringify(next))}
   catch{status.textContent='Storage unavailable. Copy your brief to keep it.';return false}
   drafts=next;render(id);return true;
 }
 try{drafts=JSON.parse(localStorage.getItem(key)||'[]');render()}
 catch{drafts=[];status.textContent='Saved drafts are unavailable.'}
 list.onchange=()=>{select();status.textContent=''};
 form.onsubmit=e=>{
   e.preventDefault();
   const id=list.value||crypto.randomUUID(), draft={...Object.fromEntries(new FormData(form)),id};
   if(persist([...drafts.filter(d=>d.id!==id),draft],id))status.textContent='Draft saved on this device.';
 };
 document.querySelector('#remove').onclick=()=>{
   if(list.value && confirm('Delete this saved campaign?') && persist(drafts.filter(d=>d.id!==list.value),'')){select();status.textContent='Draft deleted.'}
 };
 document.querySelector('#copy').onclick=async()=>{
   if(!form.reportValidity())return;
   const brief=Array.from(new FormData(form),([k,v])=>k+': '+v).join('\n');
   try{await navigator.clipboard.writeText(brief);status.textContent='Brief copied. Paste it into your support ticket.'}
   catch{fallback.hidden=false;fallback.value=brief;fallback.focus();fallback.select();status.textContent='Copy the selected brief below.'}
 };
})();
