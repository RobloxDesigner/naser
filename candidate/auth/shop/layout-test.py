# Run node shop.test.mjs fixture.json once before testing; no network access.
from playwright.sync_api import sync_playwright
import json,os,shutil
data=json.load(open("fixture.json"))
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get("CHROME") or shutil.which("chromium"),args=['--no-sandbox'])
 page=b.new_page()
 page.route("**/*",lambda route:route.fulfill(**data) if route.request.url=='https://naser.trade/shop' else route.abort())
 for w in [320,375,390,430,768,1280]:
  page.set_viewport_size({'width':w,'height':800})
  page.goto('https://naser.trade/shop')
  assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
  assert page.locator('article .tag').all_text_contents()==['Planned']*3
  assert page.locator('.action').get_attribute("href")=="/website"
  assert page.locator('.grid').evaluate("el=>getComputedStyle(el).display")=="grid"
  assert not page.locator('button,form,script').count()
  print(w,'passed')
 b.close()
