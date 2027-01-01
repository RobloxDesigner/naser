// Limit the probe to Square's read endpoints. Production must never fall
// back to a sandbox credential, cross an HTTP redirect, or echo a token.
const authCodes = new Map([
 ['ACCESS_TOKEN_EXPIRED','EXPIRED'],['ACCESS_TOKEN_REVOKED','REVOKED'],
 ['CLIENT_DISABLED','CLIENT_DISABLED'],['APPLICATION_DISABLED','APP_DISABLED'],
 ['INSUFFICIENT_SCOPES','SCOPE'],['V1_APPLICATION','OLD_APP'],
 ['V1_ACCESS_TOKEN','OLD_TOKEN'],['UNAUTHORIZED','REJECTED']
]);
const setupCodes=new Set(['BAD_ENV','NO_TOKEN','BAD_FORMAT','BEARER_PREFIX','APP_ID','WRONG_ENV']);
export function catalogReader(env,send=fetch) {
 const production=env.SQUARE_ENVIRONMENT==='production';
 const token=production?env.SQUARE_PRODUCTION_TOKEN:env.SQUARE_ACCESS_TOKEN;
 const base=production?'https://connect.squareup.com/v2/':'https://connect.squareupsandbox.com/v2/';
 const blocked=setup=>async()=>({ok:false,status:0,setup});
 if(!production&&env.SQUARE_ENVIRONMENT!=='sandbox')return blocked('BAD_ENV');
 if(typeof token!=='string'||!token.trim())return blocked('NO_TOKEN');
 if(/^\s*Bearer\s/i.test(token))return blocked('BEARER_PREFIX');
 if(/^(?:sandbox-)?sq0idp-/i.test(token))return blocked('APP_ID');
 if(production&&/^sandbox-/i.test(token))return blocked('WRONG_ENV');
 if(/[^\x21-\x7e]|["'\x60]/.test(token))return blocked('BAD_FORMAT');
 return async path=>{
  if(path!=='locations' && !/^catalog\/object\/[a-zA-Z0-9_-]{1,192}$/.test(path))throw Error('Not a catalog read');
  const r=await send(base+path,{method:'GET',redirect:'manual',headers:{
    Authorization:'Bearer '+token,'Square-Version':env.SQUARE_API_VERSION||'2026-11-18'
  },signal:AbortSignal.timeout(3500)});
  if(r.status>=300&&r.status<400)return {ok:false,status:r.status};
  const data=await r.json().catch(()=>null);
  return r.ok?{ok:true,status:r.status,data}:{ok:false,status:r.status,code:data?.errors?.[0]?.code};
 };
}
// Only enum results may reach operator logs. Never send them in the public response.
const expected={silver:299,gold:799,champion:1199};
const names=Object.keys(expected);
const safe=new Set([...setupCodes,...authCodes.values(),'OK','CONFIG','NOT_CHECKED','MISSING','AUTH','PERMISSION','NOT_FOUND','RATE','NETWORK','UPSTREAM','BAD_REQUEST','INACTIVE','TYPE','ARCHIVED','LOCATION','PHASES','CADENCE','END_DATE','PRICE_TYPE','CURRENCY','AMOUNT','ID','NO_PARENT','DUPLICATE','API_VERSION','TRIAL_WEEK','TRIAL_INVALID']);
function http(resp){
 if(resp?.ok)return 'OK';
 if(resp?.status===0&&setupCodes.has(resp.setup))return resp.setup;
 if(authCodes.has(resp?.code))return authCodes.get(resp.code);
 if(resp?.code==='VERSION_MISMATCH'||resp?.code==='INVALID_VERSION')return 'API_VERSION';
 return ({400:'BAD_REQUEST',401:'AUTH',403:'PERMISSION',404:'NOT_FOUND',429:'RATE'})[resp?.status]||'UPSTREAM';
}
function variation(resp,id,amount,location){
 const err=http(resp); if(err!=='OK')return err;
 const obj=resp.data?.object;
 if(!obj||obj.type!=='SUBSCRIPTION_PLAN_VARIATION')return 'TYPE';
 if(obj.id!==id)return 'ID';
 if(obj.is_deleted||obj.is_archived)return 'ARCHIVED';
 if(obj.present_at_all_locations===false ? !obj.present_at_location_ids?.includes(location) : obj.absent_at_location_ids?.includes(location))return 'LOCATION';
 const data=obj.subscription_plan_variation_data;
 if(!data?.subscription_plan_id)return 'NO_PARENT';
 if(!Array.isArray(data.phases)||![1,2].includes(data.phases.length))return 'PHASES';
 const trial=data.phases.length===2;
 const phase=data.phases.at(-1);
 if(trial){
  const first=data.phases[0],money=first?.pricing?.price_money??first?.pricing?.price??first?.recurring_price_money;
  if(first?.cadence!=='WEEKLY'||first.periods!==1||first.ordinal!==0||phase?.ordinal!==1||
     first.pricing?.type!=='STATIC'||money?.currency!=='USD'||money.amount!==0)return 'TRIAL_INVALID';
 }
 if(phase?.cadence!=='MONTHLY')return 'CADENCE';
 if(phase.periods!=null)return 'END_DATE';
 if(phase.pricing?.type && phase.pricing.type!=='STATIC')return 'PRICE_TYPE';
 const money=phase.pricing?.price_money??phase.pricing?.price??phase.recurring_price_money;
 if(money?.currency!=='USD')return 'CURRENCY';
 return money.amount===amount?(trial?'TRIAL_WEEK':'OK'):'AMOUNT';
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
    out.tiers[name]=['OK','TRIAL_WEEK'].includes(checks[name]);
  }catch{checks[name]='NETWORK'}
 }));
 out.reason=names.every(n=>out.tiers[n])?'OK':'CATALOG_MISMATCH';
 return out;
}
// A catalog match alone never authorizes a subscription or grants membership.
export function initialAmount(result,tier,monthly){
 if(!Object.hasOwn(expected,tier)||expected[tier]!==monthly||result?.location!==true||result?.tiers?.[tier]!==true)return null;
 const check=result.checks?.[tier];
 return check==='TRIAL_WEEK'?0:check==='OK'?monthly:null;
}
export function summary(result){
 return 'NASER_PLAN_STATUS_V1 '+['location',...names].map(k=>safe.has(result?.checks?.[k])?result.checks[k]:'NOT_CHECKED').join(' ');
}
