// Apply once to the matched private Worker module. Leave the public billing switch unchanged.
export function integrate(source){
 const start=source.indexOf('async function nrProbeSquare(env){');
 const head=source.indexOf(' const result={location:false,tiers:',start);
 const insertion=source.indexOf(' try{const l=await get("locations");',start);
 const tail=source.indexOf(' nrSquareHealth={expires:',insertion);
 const get=source.indexOf(' const base=env.SQUARE_ENVIRONMENT===',head);
 const target='const data=await res.json(),health=await nrProbeSquare(env);data.tiers=';
 if(start<0||head<start||get<head||insertion<get||tail<insertion||source.split(target).length!==2||source.includes('catalog-health.mjs'))throw Error('Worker changed; review required.');
 const out=source.slice(0,head)+source.slice(get,insertion)+`
 const config=Object.fromEntries(["silver","gold","champion"].map(name=>[name,{
   id:env[tierEnv(name,"SQUARE_VARIATION_ID")],
   amount:env[tierEnv(name,"SQUARE_AMOUNT_CENTS")]
 }]));
 const result=await checkCatalog(get,env.SQUARE_LOCATION_ID,config);
`+source.slice(tail);
 return 'import {checkCatalog,summary as billingStatus} from "./catalog-health.mjs";\nlet lastHealthLog=0;\n'+out.replace(target,`const data=await res.json(),health=await nrProbeSquare(env);
  if(!request.headers.has("cookie")&&!request.headers.has("authorization")&&Date.now()-lastHealthLog>30000){
   lastHealthLog=Date.now();console.info(billingStatus(health));
  }
  data.tiers=`);
}
