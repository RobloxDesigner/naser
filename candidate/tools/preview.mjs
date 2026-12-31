import http from 'node:http';
import {harness} from './local.mjs';
import {policy} from '../model.mjs';
const h=harness();
const roles=['seller','buyer','reviewer','guest','teen'];
for(const role of roles.slice(0,3)){h.as(role);await h.api('accept',{version:policy,accept:true})}
http.createServer(async (req,res)=>{
 try{
  if(req.headers.host!=='127.0.0.1:8766'){res.writeHead(400);res.end();return}
  const port='http://127.0.0.1:8766';
  if(req.url==='/test'){
   res.writeHead(200,{'content-type':'text/html','cache-control':'no-store'});
   res.end('<h1>Local test accounts</h1>'+roles.map(r=>'<p><a href="/test/'+r+'">'+r+'</a></p>').join(''));return
  }
  const role=roles.find(r=>req.url==='/test/'+r);
  if(role){
   res.writeHead(303,{'set-cookie':'test_role='+role+'; Path=/; HttpOnly; SameSite=Strict','location':'/marketplace'});res.end();return
  }
  const raw=[];let total=0;
  for await(const chunk of req){total+=chunk.length;if(total>21000000){res.writeHead(413);res.end();return}raw.push(chunk)}
  const id=req.headers.cookie?.match(/(?:^|; )test_role=([a-z]+)/)?.[1];
  h.as(roles.includes(id)&&id!=='guest'?id:null);
  const r=await h.fetch(req.url,{method:req.method,headers:req.headers,...(raw.length?{body:Buffer.concat(raw)}:{})},port);
  res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()));
 }catch{res.writeHead(500);res.end()}
}).listen(8766,'127.0.0.1',()=>console.log('Local fixture only: http://127.0.0.1:8766/test'));
