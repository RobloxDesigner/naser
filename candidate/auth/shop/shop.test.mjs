import {shop} from './shop.mjs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {writeFileSync} from 'node:fs'
const blocked = ()=>assert.fail('unexpected delegation')
const call=(path, method='GET', next=blocked)=>shop(new Request('https://naser.trade'+path,{method}),{MEMBERSHIPS_ENABLED:'true'},null,next)
for(const path of ['/shop','/shop/','/shop?paid=1&checkout=true']){
 const r=await call(path), body=await r.text()
 assert.equal(r.status,200)
 assert.match(r.headers.get('cache-control'),/no-store/)
 const css=body.match(/<style>(.*?)<\/style>/s)[1]
 assert.ok(r.headers.get('content-security-policy').includes('sha256-'+createHash('sha256').update(css).digest('base64')))
 assert.doesNotMatch(body,/<script|<form|<button|checkout|subscribe|data-tier|square\.link|\btrial\b/i)
 const cards=body.match(/<article.*?<\/article>/gs)
 assert.equal(cards.length,3)
 for(const [i,name,price] of [[0,'Silver','2.99'],[1,'Gold','7.99'],[2,'Champion','11.99']]){
  assert.ok(cards[i].includes('>'+name+'</h3>')&&cards[i].includes('>Planned<')&&cards[i].includes('$'+price+'</strong> / month'))
 }
 assert.ok(body.includes('href="/website"'))
 assert.equal(await (await call(path,'HEAD')).text(),'')
 assert.equal((await call(path,'POST')).status,405)
 if(process.argv[2] && path==='/shop') writeFileSync(process.argv[2],JSON.stringify({body,headers:Object.fromEntries(r.headers)}),{flag:'wx'})
}
for(const path of ['/website','/api/me','/shopper','/api/square/webhook']){
 const expected=new Response('unchanged')
 assert.equal(await call(path,'POST',()=>expected),expected)
}
console.log('Shop requests, static plan gates, security headers and passthrough passed')
