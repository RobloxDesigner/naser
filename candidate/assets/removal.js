const form=document.querySelector('#request'),output=document.querySelector('#result');
const item=new URLSearchParams(location.search).get('item');
if(/^[0-9a-f-]{36}$/.test(item||''))document.querySelector('#where').value=item;
form.onsubmit=async e=>{
 e.preventDefault();form.querySelector('button').disabled=true;
 try{
 const res=await fetch('/api/marketplace/removal',{method:'POST',credentials:'omit',headers:{'X-Market':'1','content-type':'application/json'},body:JSON.stringify({...Object.fromEntries(new FormData(form)),confirmed:true})});
 const data=await res.json();if(!res.ok||!data.caseId)throw Error();
 form.reset();form.replaceChildren(output);output.textContent='Request received. Save your case number: '+data.caseId;
 }catch{output.textContent='Delivery not confirmed. Try again or use Support now.';form.querySelector('button').disabled=false}
};
