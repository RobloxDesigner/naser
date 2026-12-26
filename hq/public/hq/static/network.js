/* No trackers, geolocation, external libraries or private member coordinates. */
(() => {
 const canvas=document.querySelector("#network-globe"), select=document.querySelector("#network-city"), status=document.querySelector("#network-status");
 if(!canvas||!select||!status)return;
 let ctx;
 try{ctx=canvas.getContext("2d")}catch{return} if(!ctx)return;
 const size=640, cx=320, cy=320, R=264, rad=Math.PI/180;
 const dpr=Math.min(2,devicePixelRatio||1); canvas.width=size*dpr; canvas.height=size*dpr; ctx.scale(dpr,dpr);
 const reduce=matchMedia("(prefers-reduced-motion: reduce)"), save=navigator.connection?.saveData;
 let land=[];
 try{const bytes=Uint8Array.from(atob(window.NASER_LAND||""),x=>x.charCodeAt(0)),view=new DataView(bytes.buffer);
 for(let i=0;i+3<view.byteLength;i+=4)land.push([view.getInt16(i,true)/10,view.getInt16(i+2,true)/10]);}catch{}
 let cities=[],longitude=76.473,latitude=25,selected="",drag=null,lastFrame=0,raf=0,visible=true;
 const project=(lat,lng,r=R)=>{
   const p=lat*rad,l=(lng+longitude)*rad,a=latitude*rad;
   return {x:cx+r*Math.cos(p)*Math.sin(l),y:cy-r*(Math.cos(a)*Math.sin(p)-Math.sin(a)*Math.cos(p)*Math.cos(l)),v:Math.sin(a)*Math.sin(p)+Math.cos(a)*Math.cos(p)*Math.cos(l)};
 };
 function trace(points,stroke,width=1) {
   ctx.beginPath();let open=false;
   for(const p of points){if(p.v<0){open=false;continue} if(open)ctx.lineTo(p.x,p.y);else{ctx.moveTo(p.x,p.y);open=true}}
   ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();
 }
 function line(a,b){
   const vector=(p)=>[Math.cos(p.lat*rad)*Math.cos(p.lng*rad),Math.cos(p.lat*rad)*Math.sin(p.lng*rad),Math.sin(p.lat*rad)];
   const x=vector(a),y=vector(b),dot=Math.max(-1,Math.min(1,x.reduce((s,n,i)=>s+n*y[i],0))),w=Math.acos(dot);
   if(w<.0001)return;
   let pts=[];
   for(let i=0;i<=30;i++){const t=i/30,A=Math.sin((1-t)*w)/Math.sin(w),B=Math.sin(t*w)/Math.sin(w),v=x.map((n,j)=>A*n+B*y[j]);
   const p=project(Math.atan2(v[2],Math.hypot(v[0],v[1]))/rad,Math.atan2(v[1],v[0])/rad,R+Math.sin(t*Math.PI)*Math.min(18,8+w*7));pts.push(p)}
   trace(pts,"rgba(100,245,207,.65)",1.5);
 }
 function draw(){
   ctx.clearRect(0,0,size,size);
   const glow=ctx.createRadialGradient(cx,cy,R*.92,cx,cy,R*1.25);glow.addColorStop(0,"rgba(71,204,197,.30)");glow.addColorStop(1,"rgba(71,204,197,0)");ctx.fillStyle=glow;ctx.fillRect(0,0,size,size);
   const g=ctx.createRadialGradient(220,170,10,cx,cy,R);g.addColorStop(0,"#285863");g.addColorStop(.57,"#12313e");g.addColorStop(1,"#05131e");
   ctx.beginPath();ctx.arc(cx,cy,R,0,2*Math.PI);ctx.fillStyle=g;ctx.fill();ctx.strokeStyle="#58a9ad";ctx.lineWidth=1.5;ctx.stroke();
   ctx.save();ctx.beginPath();ctx.arc(cx,cy,R,0,2*Math.PI);ctx.clip();
   for(let p=-60;p<=60;p+=30)trace(Array.from({length:91},(_,i)=>project(p,i*4-180)),"rgba(112,195,201,.16)");
   for(let l=-180;l<180;l+=30)trace(Array.from({length:46},(_,i)=>project(i*4-90,l)),"rgba(112,195,201,.16)");
   for(const p of land){const q=project(p[0],p[1]);if(q.v>0){ctx.fillStyle="rgba(116,231,206,"+(.22+.61*q.v)+")";ctx.fillRect(q.x-1,q.y-1,2,2)}}
   ctx.restore();
   const home=cities.find(c=>c.home);
   if(home)for(const c of cities)if(c!==home&&c.count>0)line(home,c);
   for(const city of cities){const q=project(city.lat,city.lng);city.screen=q;if(q.v<=0)continue;
    const isSelected=city.id===selected;ctx.beginPath();ctx.arc(q.x,q.y,isSelected?13:8,0,2*Math.PI);ctx.fillStyle=city.home?"rgba(175,255,100,.20)":"rgba(91,240,204,.25)";ctx.fill();
    ctx.beginPath();ctx.arc(q.x,q.y,isSelected?4.8:3.5,0,2*Math.PI);ctx.fillStyle=city.home?"#c9ff9d":"#6affd8";ctx.fill();
    if(isSelected){ctx.font="600 15px system-ui";const label=city.name+" · "+city.count;const w=ctx.measureText(label).width+24;const x=Math.min(size-w-8,Math.max(8,q.x+15)),y=Math.max(15,q.y-36);ctx.fillStyle="#071b24";ctx.fillRect(x,y,w,29);ctx.strokeStyle="#477c80";ctx.strokeRect(x,y,w,29);ctx.fillStyle="#ecfff7";ctx.fillText(label,x+12,y+19)}
   }
 }
 function frame(ms){raf=0;if(!visible||document.hidden)return;
   if(ms-lastFrame>=33){if(!drag&&!selected&&!reduce.matches&&!save)longitude+=.10;draw();lastFrame=ms}
   if(!reduce.matches&&!save&&!selected&&!drag)raf=requestAnimationFrame(frame);
 }
 function refresh(){draw();if(!raf&&visible&&!document.hidden&&!reduce.matches&&!save&&!selected&&!drag)raf=requestAnimationFrame(frame)}
 function focusCity(id){const city=cities.find(c=>c.id===id);selected=city?.id||"";select.value=selected;if(city){longitude=-city.lng;latitude=city.lat;status.textContent=city.name+": "+city.count+" approved businesses. Tap the highlighted city or press Enter on the globe to explore."} refresh()}
 function openCity(){const city=cities.find(c=>c.id===selected);if(city)location.assign("/directory?city="+encodeURIComponent(city.name))}
 select.addEventListener("change",()=>focusCity(select.value));
 canvas.addEventListener("keydown",e=>{const keys={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,8],ArrowDown:[0,-8]};if(keys[e.key]){e.preventDefault();selected="";select.value="";longitude+=keys[e.key][0];latitude=Math.max(-80,Math.min(80,latitude+keys[e.key][1]));refresh()}else if(e.key==="Enter"){e.preventDefault();openCity()}});
 canvas.addEventListener("pointerdown",e=>{drag={x:e.clientX,y:e.clientY,moved:0};canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener("pointermove",e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.moved+=Math.abs(dx)+Math.abs(dy);if(drag.moved>5){selected="";select.value="";longitude+=dx*.44;latitude=Math.max(-80,Math.min(80,latitude+dy*.3));draw()}drag.x=e.clientX;drag.y=e.clientY});
 canvas.addEventListener("pointerup",e=>{if(!drag)return;const moved=drag.moved;drag=null;if(moved<7){const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*size/r.width,y=(e.clientY-r.top)*size/r.height;const chosen=cities.find(c=>c.id===selected&&c.screen?.v>0&&Math.hypot(c.screen.x-x,c.screen.y-y)<20);if(chosen){openCity();return}const nearest=cities.filter(c=>c.screen?.v>0).map(c=>[c,Math.hypot(c.screen.x-x,c.screen.y-y)]).sort((a,b)=>a[1]-b[1])[0];if(nearest&&nearest[1]<20){if(selected===nearest[0].id)openCity();else focusCity(nearest[0].id)}}refresh()});
 canvas.addEventListener("pointercancel",()=>{drag=null;refresh()});
 if("IntersectionObserver" in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)refresh();else if(raf){cancelAnimationFrame(raf);raf=0}}).observe(canvas);
 document.addEventListener("visibilitychange",refresh);reduce.addEventListener?.("change",refresh);
 fetch("/hq/api/network",{credentials:"omit"}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>{
  if(d.status!=="ready")throw Error();
  cities=(d.cities||[]).filter(c=>Number.isFinite(c.lat)&&Number.isFinite(c.lng)&&typeof c.name==="string");
  for(const [id,value] of [["city-count",cities.length],["business-count",d.businessCount],["member-count",d.verifiedMembers]])document.getElementById(id).textContent=Number.isSafeInteger(value)?value.toLocaleString():"—";
  select.replaceChildren(new Option("All mapped cities",""));
  for(const c of cities)select.append(new Option(c.name+" · "+c.count,c.id));
  select.disabled=false;
  status.textContent=d.unmapped?d.unmapped+" approved businesses have no supported city coordinates yet. Member counts are aggregate.":"City markers represent approved business totals. Members are counted, not tracked.";
  canvas.parentElement.classList.add("live");refresh();
 }).catch(()=>{select.replaceChildren(new Option("Directory unavailable",""));status.textContent="Live directory data is unavailable. The Blender globe remains available.";});
})();
