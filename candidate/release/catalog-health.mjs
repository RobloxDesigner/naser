// Read-only verification. The Worker supplies its existing GET client.
// Only enum results may reach operator logs. Never send them in the public response.
const expected={silver:299,gold:799,champion:1199};
const names=Object.keys(expected);
const safe=new Set(['OK','CONFIG','NOT_CHECKED','MISSING','AUTH','PERMISSION','NOT_FOUND','RATE','NETWORK','UPSTREAM','BAD_REQUEST','INACTIVE','TYPE','ARCHIVED','LOCATION','PHASES','CADENCE','END_DATE','PRICE_TYPE','CURRENCY','AMOUNT','ID','NO_PARENT','DUPLICATE','API_VERSION']);
function http(resp){
 if(resp?.ok)return 'OK';
 if(resp?.code==='VERSION_MISMATCH'||resp?.code==='INVALID_VERSION')return 'API_VERSION';
 return ({400:'BAD_REQUEST',401:'AUTH',403:'PERMISSION',404:'NOT_FOUND',429:'RATE'})[resp?.status]||'UPSTREAM';
}
function variation(resp,id,amount,location){
 const err=http(resp); if(err!=='OK')return err;
 const obj=resp.data?.object;
 if(!obj||obj.type!=='SUBSCRIPTION_PLAN_VARIATION')return 'TYPE';
 if(obj.id!==id)return 'ID';
 if(obj.is_deleted||obj.is_archived)return 'ARCHIVED';
 if(obj.absent_at_location_ids?.includes(location)||(obj.present_at_all_locations===false&&!obj.present_at_location_ids?.includes(location)))return 'LOCATION';
 const data=obj.subscription_plan_variation_data;
 if(!data?.subscription_plan_id)return 'NO_PARENT';
 if(!Array.isArray(data.phases)||data.phases.length!==1)return 'PHASES';
 const phase=data.phases[0];
 if(phase?.cadence!=='MONTHLY')return 'CADENCE';
 if(phase.periods!=null)return 'END_DATE';
 if(phase.pricing?.type && phase.pricing.type!=='STATIC')return 'PRICE_TYPE';
 const money=phase.pricing?.price_money??phase.recurring_price_money;
 if(money?.currency!=='USD')return 'CURRENCY';
 return money.amount===amount?'OK':'AMOUNT';
}
export async function checkCatalog(get,location,config){
 const checks={location:'NOT_CHECKED',silver:'NOT_CHECKED',gold:'NOT_CHECKED',champion:'NOT_CHECKED'};
 const out={location:false,tiers:{silver:false,gold:false,champion:false},status:0,reason:'UNVERIFIED',checks};
 if(!location){checks.location='CONFIG';return out}
 try{
  const r=await get('locations');out.status=r.status;
  checks.location=http(r);
  if(checks.location!=='OK')return out;
  if(!r.data?.locations?.some(l=>l.id===location&&l.status==='ACTIVE')){checks.location='INACTIVE';return out}
  out.location=true;
 }catch{checks.location='NETWORK';return out}
 await Promise.all(names.map(async name=>{
  const {id,amount}=config[name]??{};
  if(!id){checks[name]='MISSING';return}
  if(Number(amount)!==expected[name]||typeof id!=='string'||!/^[-_A-Za-z0-9]{1,192}$/.test(id)){checks[name]='CONFIG';return}
  if(names.some(n=>n!==name&&config[n]?.id===id)){checks[name]='DUPLICATE';return}
  try{
    checks[name]=variation(await get('catalog/object/'+encodeURIComponent(id)),id,expected[name],location);
    out.tiers[name]=checks[name]==='OK';
  }catch{checks[name]='NETWORK'}
 }));
 out.reason=names.every(n=>out.tiers[n])?'OK':'CATALOG_MISMATCH';
 return out;
}
export function summary(result){
 return 'NASER_PLAN_STATUS_V1 '+['location',...names].map(k=>safe.has(result?.checks?.[k])?result.checks[k]:'NOT_CHECKED').join(' ');
}
