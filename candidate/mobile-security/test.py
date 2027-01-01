from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
import os
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory='www'))
Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'])
 a=b.new_page(viewport={'width':375,'height':812})
 a.set_default_timeout(3000)
 errors=[]
 a.on("console",lambda e:print(e.text[:180]))
 a.on('pageerror',lambda e:errors.append(str(e)))
 def nav():
  links=a.locator('.app-tabs a')
  assert links.all_text_contents()==['Home','Messages','Hub']
  assert links.evaluate_all("els=>els.map(e=>e.getAttribute('href'))")==['index.html','https://naser.trade/messages','https://naser.trade/hub']
  assert links.evaluate_all("els=>els.every(e=>e.clientHeight>=44 && e.clientWidth>=44)")
 a.route('https://**/*',lambda route:route.abort())
 a.goto('http://127.0.0.1:%s/'%server.server_port)
 for w in [320,375,390,430,768,1280]:
  a.set_viewport_size({'width':w,'height':810})
  nav()
  assert a.evaluate("document.documentElement.scrollWidth <= innerWidth")
  assert a.locator("#plan-list dt").all_text_contents()==[k+" · Planned" for k in ["Silver","Gold","Champion"]]
  assert a.locator("#plan-list dd:first-of-type").all_text_contents()==["$2.99/month","$7.99/month","$11.99/month"]
  assert not a.locator("#plan-list a, #plan-list button, #plan-list form").count()
 print('PASS app planned prices at 6 widths')
 assert a.locator('.qr').evaluate("img=>img.naturalWidth>0")
 a.click('[href="community.html"]')
 a.wait_for_load_state("load")
 a.context.set_offline(True)
 a.fill('#task','Demo only');a.press('#task','Enter');a.check('#step-0')
 a.click('summary')
 a.fill('#password','demo test phrase')
 a.click('#show-pass');assert a.locator('#password').get_attribute('type')=='text'
 a.click('#export')
 expect(a.locator("#backup")).not_to_have_value("") 
 assert a.locator('#password').get_attribute('type')=='password'
 assert 'Demo' not in a.input_value('#backup')
 a.uncheck('#step-0')
 for pw,expected in [('wrong password',False),('demo test phrase',True)]:
  a.fill('#password',pw);a.check('#replace');a.click('#import')
  expect(a.locator("#password")).to_be_enabled()
  assert a.is_checked('#step-0')==expected
 for width in [320,375,768,1200]:
  a.set_viewport_size({'width':width,'height':820})
  nav()
  assert a.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
 a.context.set_offline(False)
 a.reload()
 assert a.is_checked('#step-0') and not errors,errors
 a.locator('.app-tabs a').first.click()
 expect(a.locator('#lead-title')).to_be_visible()
 print('PASS')
 b.close()
server.shutdown()
