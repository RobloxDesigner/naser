import test from 'node:test'
import assert from 'node:assert/strict'
import { messagesRoute } from './messages.mjs'
const route=(path,method='GET')=>messagesRoute(new Request('https://example.test'+path,{method}))
test('messages assets stay private and isolated', async()=>{
  assert.equal(route('/api/me'),null)
  assert.equal(route('/messages','POST').status,405)
  for(const url of ['/messages','/naser-messages.css','/naser-messages.js']){
    const r=route(url)
    assert.equal(r.status,200)
    assert.match(r.headers.get('cache-control'),/no-store/)
    assert.match(r.headers.get('content-security-policy'),/frame-ancestors 'none'/)
    assert.equal(await route(url,'HEAD').text(),'')
  }
  assert.match(await route('/messages').text(),/href="\/dashboard"/)
})
test('messages client uses text-only rendering and explicit opt-in',async()=>{
  const js=await route('/naser-messages.js').text()
  assert.doesNotMatch(js,/innerHTML|localStorage|sessionStorage/)
  assert.match(js,/Notification.requestPermission/)
  assert.match(js,/\/naser-notifications\//)
})
