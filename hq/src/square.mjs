// Private, read-only Square integration. No API credentials or customer data go to the browser.
import { json, isAdmin, currentMember } from "./lib.mjs";
import { SQUARE_PLANS } from "./data.mjs";
const VERSION="2026-12-16";
const plans=[{key:"WEEKLY",amount:10000},{key:"MONTHLY",amount:20000}];
const opaque=v=>typeof v==="string"&&/^[A-Za-z0-9_.-]{1,255}$/.test(v);
const settings=env=>{
 const mode=env.SQUARE_ENVIRONMENT;
 if(!["sandbox","production"].includes(mode)||!env.SQUARE_ACCESS_TOKEN||!opaque(env.SQUARE_LOCATION_ID)||!opaque(env.SQUARE_MERCHANT_ID))return null;
 return {mode,base:mode==="production"?"https://connect.squareup.com":"https://connect.squareupsandbox.com",location:env.SQUARE_LOCATION_ID,merchant:env.SQUARE_MERCHANT_ID,token:env.SQUARE_ACCESS_TOKEN};
};
async function squareGet(config,path,fetcher){
 try{
  const r=await fetcher(config.base+path,{method:"GET",headers:{authorization:"Bearer "+config.token,"Square-Version":VERSION,accept:"application/json"},redirect:"error",signal:AbortSignal.timeout(8000)});
  if(!r.ok)return {state:r.status===401||r.status===403?"unauthorized":r.status===404?"not_found":"unavailable"};
  return {state:"ok",body:await r.json()};
 }catch{return {state:"unavailable"}}
}
export async function inspectSquare(env,fetcher=fetch){
 const c=settings(env);
 if(!c)return {connection:"not_configured",offers:[]};
 const loc=await squareGet(c,"/v2/locations/"+encodeURIComponent(c.location),fetcher);
 if(loc.state!=="ok")return {environment:c.mode,connection:loc.state,offers:[]};
 const l=loc.body?.location;
 if(l?.id!==c.location||l?.merchant_id!==c.merchant||l?.status!=="ACTIVE")return {environment:c.mode,connection:"location_or_merchant_mismatch",offers:[]};
 const offers=await Promise.all(plans.map(async(p,i)=>{
  const id=env["SQUARE_"+p.key+"_PAYMENT_LINK_ID"],variant=env["SQUARE_"+p.key+"_PLAN_ID"];
  const label=SQUARE_PLANS[i].label;
  if(!opaque(id)||!opaque(variant))return {label,state:"not_configured"};
  const result=await squareGet(c,"/v2/online-checkout/payment-links/"+encodeURIComponent(id),fetcher);
  if(result.state!=="ok")return {label,state:result.state};
  const link=result.body?.payment_link;
  if(link?.id!==id||!opaque(link?.order_id)||link?.checkout_options?.subscription_plan_id!==variant)return {label,state:"link_or_plan_mismatch"};
  // The production short URL must match the site's current allowlist; never trust arbitrary redirect URLs.
  if(c.mode==="production"&&link.url!==SQUARE_PLANS[i].url)return {label,state:"url_mismatch"};
  const order=await squareGet(c,"/v2/orders/"+encodeURIComponent(link.order_id),fetcher);
  if(order.state!=="ok")return {label,state:order.state};
  const o=order.body?.order;
  if(o?.location_id!==c.location||o?.total_money?.currency!=="USD"||o?.total_money?.amount!==p.amount)return {label,state:"order_mismatch"};
  return {label,state:"link_order_plan_match",cadence:"owner_verification_required"};
 }));
 return {environment:c.mode,connection:"active_location_verified",offers};
}
export function squarePublicPlans(env){
 // Production launch is a separate owner action after dashboard cadence and live checkout verification.
 return env.SQUARE_ENVIRONMENT==="production"&&env.SQUARE_CHECKOUT_APPROVED==="true"&&settings(env)&&plans.every(p=>opaque(env["SQUARE_"+p.key+"_PAYMENT_LINK_ID"])&&opaque(env["SQUARE_"+p.key+"_PLAN_ID"]))?SQUARE_PLANS:[];
}
export function isSquareOwner(env,member){
 return isAdmin(env,member)&&String(env.SQUARE_OWNER_MEMBER_IDS||"").split(",").map(x=>x.trim()).filter(Boolean).includes(member.id);
}
export async function squareStatusRoute(request,env,fetcher=fetch){
 const member=await currentMember(request,env);
 if(!isSquareOwner(env,member))return json({error:"Not authorized"},403);
 return json(await inspectSquare(env,fetcher));
}
