function validate(raw) {
  if (typeof raw !== 'string' || raw.length > 48000) throw Error();
  const {city,track,tasks}=JSON.parse(raw);
  const valid=(s,n)=>typeof s==='string' && s.length<=n && !/[\x00-\x1f]/.test(s);
  if (!valid(city,55)||typeof track!=='string'||!Object.hasOwn(starter,track)||!Array.isArray(tasks)||tasks.length>50) throw Error();
  return {city,track,tasks:tasks.map(({text,done})=>{
    if(!valid(text,120)||!text.trim()||typeof done!=='boolean')throw Error();
    return {text,done};
  })};
}
async function backup(restore) {
  const pass=$('password'), box=$('backup'), msg=$('notice');
  const say=t=>msg.textContent=t;
  if(!window.crypto?.subtle)return say('Secure storage tools unavailable. Use the installed app or HTTPS.');
  if(pass.value.trim().length<12)return say('Use a passphrase of at least 12 characters.');
  if(restore&&!$('replace').checked)return say('Confirm replacement first.');
  const prior=JSON.stringify(state), input=box.value.trim();
  $('controls').disabled=true;
  try {
    const utf=new TextEncoder();
    if(restore && (!input.startsWith('NASER1:')||input.length>65536))throw Error();
    const bytes=restore?Uint8Array.from(atob(input.slice(7)),c=>c.charCodeAt(0)):crypto.getRandomValues(new Uint8Array(28));
    if(bytes.length<28)throw Error();
    const base=await crypto.subtle.importKey('raw',utf.encode(pass.value),'PBKDF2',false,['deriveKey']);
    const secret=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',iterations:600000,salt:bytes.slice(0,16)},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
    const algorithm={name:'AES-GCM',iv:bytes.slice(16,28)};
    if(restore){
      const result=await crypto.subtle.decrypt(algorithm,secret,bytes.slice(28));
      const next=validate(new TextDecoder('utf-8',{fatal:true}).decode(result));
      if(JSON.stringify(state)!==prior)return say('Checklist changed. Try again.');
      localStorage.setItem(key,JSON.stringify(next));
      state=next;for(const el of document.querySelectorAll(".layout input,.layout button,.layout select"))el.disabled=false;render();box.value='';$('status').textContent='Checklist restored on this device.';
      say('Restored.');
    }else{
      const payload=await crypto.subtle.encrypt(algorithm,secret,utf.encode(JSON.stringify(validate(prior))));
      box.value='NASER1:'+btoa(String.fromCharCode(...bytes,...new Uint8Array(payload)));
      say('Copy the full code to a safe place. Keep the passphrase separately.');
    }
  }catch{say('Could not complete backup or restore. Check code, passphrase and device storage.');}
  finally{hidePhrase();pass.value='';$('replace').checked=false;$('controls').disabled=false;}
}
function hidePhrase(){
 $('password').type='password';$('show-pass').textContent='Show passphrase';$('show-pass').setAttribute('aria-pressed','false');
}
document.addEventListener("DOMContentLoaded",()=>{
$('show-pass').onclick=()=>{
 if($('password').type==='text')return hidePhrase();
 $('password').type='text';$('show-pass').textContent='Hide passphrase';$('show-pass').setAttribute('aria-pressed','true');
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)hidePhrase()});
$('export').onclick=()=>backup(false);
$('import').onclick=()=>backup(true);
window.addEventListener('pagehide',()=>{hidePhrase();$('password').value='';$('backup').value='';$('replace').checked=false;});
});
