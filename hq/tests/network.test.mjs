import assert from "node:assert/strict";
import {test} from "node:test";
import worker from "../src/entry.mjs";
import {HUBS,networkData} from "../src/network.mjs";
import {inspectSquare,squarePublicPlans,isSquareOwner} from "../src/square.mjs";
import {SQUARE_PLANS} from "../src/data.mjs";
import {testEnv,addListing,get} from "./helpers.mjs";
const send=(env,path)=>worker.fetch(get(path),env,{waitUntil(){}});
test("main hub has exactly six entry points, each invitation resolves locally",async()=>{
 const env=testEnv(),r=await send(env,"/"),body=await r.text();
 assert.equal(r.status,200);assert.equal((body.match(/class="hub-tile"/g)||[]).length,6);
 assert.match(body,/Built by Meelad Naser Fazlee/);assert.match(body,/network-globe.webp/);
 for(const h of HUBS){assert(h.links.length<=6);const v=await send(env,"/hq/invite/"+h.id);assert.equal(v.status,200);assert.match(await v.text(),new RegExp("https://naser.trade/hq/invite/"+h.id))}
 assert.equal((await send(env,"/hq/invite/unknown")).status,404);
 assert.equal((await send(env,"/hub")).headers.get("location"),"/");
 assert.equal((await send(env,"/hq/map")).headers.get("location"),"/#network");
});
test("public globe data has aggregate approved city data only",async()=>{
 const env=testEnv();addListing(env,"a","Public bakery");addListing(env,"b","Hidden bakery");addListing(env,"c","Hampton store");addListing(env,"d","Unmapped store");
 env.DB.sqlite.exec("UPDATE directory_listings SET status='pending', contact='PRIVATE_CONTACT' WHERE id='b'; UPDATE directory_listings SET city='Hampton, VA' WHERE id='c'; UPDATE directory_listings SET city='Unknown city' WHERE id='d'");
 const d=await networkData(env);
 assert.equal(d.businessCount,3);assert.equal(d.unmapped,1);assert.equal(d.cities.length,2);assert.equal(d.verifiedMembers,0);
 assert(!JSON.stringify(d).includes("PRIVATE_CONTACT"));assert(!JSON.stringify(d).includes("Public bakery"));
 const res=await send(env,"/directory?city=Hampton");const html=await res.text();assert.match(html,/Hampton store/);assert.doesNotMatch(html,/Public bakery/);
 assert.equal((await networkData({})).status,"unavailable");
});
const squareEnv={
 SQUARE_ENVIRONMENT:"production",SQUARE_ACCESS_TOKEN:"mock-only",SQUARE_LOCATION_ID:"location",SQUARE_MERCHANT_ID:"merchant",
 SQUARE_WEEKLY_PAYMENT_LINK_ID:"weekly",SQUARE_MONTHLY_PAYMENT_LINK_ID:"monthly",SQUARE_WEEKLY_PLAN_ID:"week-plan",SQUARE_MONTHLY_PLAN_ID:"month-plan"
};
const mockSquare=async(url,options)=>{
 assert.equal(options.method,"GET");assert(url.startsWith("https://connect.squareup.com/v2/"));
 const path=new URL(url).pathname;
 if(path.endsWith("/locations/location"))return Response.json({location:{id:"location",merchant_id:"merchant",status:"ACTIVE",address:{secret:"PRIVATE"}}});
 if(path.endsWith("/payment-links/weekly"))return Response.json({payment_link:{id:"weekly",url:SQUARE_PLANS[0].url,order_id:"w-order",checkout_options:{subscription_plan_id:"week-plan"}}});
 if(path.endsWith("/payment-links/monthly"))return Response.json({payment_link:{id:"monthly",url:SQUARE_PLANS[1].url,order_id:"m-order",checkout_options:{subscription_plan_id:"month-plan"}}});
 if(path.endsWith("/orders/w-order"))return Response.json({order:{location_id:"location",total_money:{amount:10000,currency:"USD"}}});
 if(path.endsWith("/orders/m-order"))return Response.json({order:{location_id:"location",total_money:{amount:20000,currency:"USD"}}});
 return new Response(null,{status:404});
};
test("Square verification is read-only and checks merchant, location, approved link, plan and amount",async()=>{
 const d=await inspectSquare(squareEnv,mockSquare);
 assert.equal(d.connection,"active_location_verified");assert(d.offers.every(x=>x.state==="link_order_plan_match"));
 assert(!JSON.stringify(d).includes("PRIVATE"));assert(!JSON.stringify(d).includes("mock-only"));
 assert.equal((await inspectSquare({})).connection,"not_configured");
 assert.equal((await inspectSquare({...squareEnv,SQUARE_MERCHANT_ID:"wrong"},mockSquare)).connection,"location_or_merchant_mismatch");
 const bad=await inspectSquare(squareEnv,async(url,o)=>url.endsWith("/orders/w-order")?Response.json({order:{location_id:"location",total_money:{amount:5,currency:"USD"}}}):mockSquare(url,o));
 assert.equal(bad.offers[0].state,"order_mismatch");
});
test("checkout gate is fail-closed, sandbox cannot publish, unauthorized status is refused",async()=>{
 assert.equal(squarePublicPlans(squareEnv).length,0);
 assert.equal(squarePublicPlans({...squareEnv,SQUARE_CHECKOUT_APPROVED:"true"}).length,2);
 assert.equal(squarePublicPlans({...squareEnv,SQUARE_CHECKOUT_APPROVED:"true",SQUARE_ENVIRONMENT:"sandbox"}).length,0);
 assert(!isSquareOwner({HQ_ADMIN_IDS:"a"}, {id:"a"}));
 assert(isSquareOwner({HQ_ADMIN_IDS:"a",SQUARE_OWNER_MEMBER_IDS:"a"}, {id:"a"}));
 const env=testEnv(squareEnv);
 assert.equal((await send(env,"/hq/admin/square-status")).status,403);
 assert.doesNotMatch(await (await send(env,"/directory/promote")).text(),/href="https:\/\/square\.link/);
});
