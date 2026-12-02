// Owner-only profits page. Kept in its own file: the site CSP blocks inline scripts.
const $=i=>document.getElementById(i),$$=(t,x)=>{const e=document.createElement(t);e.textContent=x;return e};
const money=c=>'$'+((c||0)/100).toFixed(2);
function tbl(el,head,rows){el.textContent='';const h=document.createElement('tr');head.forEach(x=>h.appendChild($$('th',x)));el.appendChild(h);
 if(!rows.length){const r=document.createElement('tr'),c=$$('td','Nothing yet.');c.colSpan=head.length;r.appendChild(c);el.appendChild(r)}
 rows.forEach(r=>{const tr=document.createElement('tr');r.forEach(x=>tr.appendChild($$('td',x)));el.appendChild(tr)})}
async function load(){const r=await fetch('/api/staff/profits');const d=await r.json();const t=d.total||{};
 $('k1').textContent=t.sales||0;$('k2').textContent=money(t.gross_cents);$('k3').textContent=money(t.costs_cents);$('k4').textContent=money(t.net_cents);
 tbl($('by'),['Plan','Sales','Gross','Net'],d.byPlan.map(p=>[p.plan,p.sales,money(p.gross_cents),money(p.net_cents)]));
 tbl($('rc'),['When','Plan','Who','Gross','Net'],d.recent.map(s=>[new Date(s.created_at).toLocaleDateString(),s.plan+(s.refunded?' (refunded)':''),s.sponsor_name||s.discord_id||'-',money(s.gross_cents),money(s.net_cents)]));
 $('c1').value=d.costs.feeBps/100;$('c2').value=d.costs.feeFixed/100;$('c3').value=d.costs.other/100}
const send=(u,m,b)=>fetch(u,{method:m,headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});
$('sf').onsubmit=async e=>{e.preventDefault();const r=await send('/api/staff/sale','POST',{plan:$('sp').value,grossCents:Math.round($('sa').value*100),discordId:$('sd').value.trim()||undefined});$('msg').textContent=r.ok?'Sale recorded.':'Could not record.';if(r.ok)load()};
$('cf').onsubmit=async e=>{e.preventDefault();const r=await send('/api/staff/costs','PUT',{feePct:$('c1').value,feeFixed:$('c2').value,other:$('c3').value});$('msg').textContent=r.ok?'Costs saved.':'Could not save.'};
(async()=>{let r;try{r=await fetch('/api/staff/overview')}catch{$('state').textContent='Could not reach the server.';return}
 if(r.status===401){$('state').textContent='Sign in to continue.';$('login').hidden=false;return}
 if(r.status===403){$('state').textContent='This account is not staff.';return}
 if(!r.ok){$('state').textContent='Not available right now.';return}
 const o=await r.json();if(o.level!=='owner'){$('state').textContent='Profits are owner only.';return}
 $('state').hidden=true;$('app').hidden=false;load()})();
