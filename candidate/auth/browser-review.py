"""Run after release.test.mjs with current snapshot(s); all routes are intercepted."""
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright
import json, os, shutil
BASE="https://naser.trade"
state={'enabled':True, 'user':None}
posted=[]
def handler(route):
    req=route.request
    parts=urlsplit(req.url)
    p=parts.path
    if parts.netloc!='naser.trade':return route.abort()
    if req.method!='GET':
        posted.append(p)
        if p=='/api/membership/logout':
            state['user']=None
            return route.fulfill(status=204)
        return route.abort()
    files={'/':'index.html','/dashboard':'dashboard.html','/u/naser':'u-naser.html','/home':'home.html','/guide':'guide.html','/shop':'shop.html'}
    if p.startswith('/api/'):
        if p.startswith('/api/staff/'):return route.fulfill(status=403,json={})
        if p=='/api/me':
            if state.get('error'):return route.fulfill(status=503,json={})
            return route.fulfill(json={**state,'tiers':{'silver':False,'gold':False,'champion':False},'checkoutUnavailable':True,'access':{'eligible':True}})
        if p=='/api/profile':return route.fulfill(json={'profile':None})
        if p=='/api/profiles/naser':return route.fulfill(json={'displayName':'Naser','handle':'naser','avatar':'','links':[],'services':[],'roles':[],'uid':'1','plan':'free','banner':'none','since':1735500000000,'socials':[]})
        if p=='/api/profile/inquiries':return route.fulfill(json={'inquiries':[]})
        if p=='/api/referrals/me':return route.fulfill(json={'friends':0,'creditedCents':0,'pendingCents':0})
        return route.fulfill(json={})
    key=files.get(p,p[1:].replace('/','-'))
    for folder in ['rendered','inspect']:
        path=Path(folder)/key
        if path.is_file() and path.suffix in ['.html','.js','.css']:
            return route.fulfill(path=path,content_type={'.js':'text/javascript','.css':'text/css','.html':'text/html'}[path.suffix]+'; charset=utf-8')
    return route.abort()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME') or shutil.which('chromium'),args=['--no-sandbox'])
    ctx=browser.new_context(service_workers='block',reduced_motion='reduce')
    ctx.route('**/*',handler)
    page=ctx.new_page()
    page.set_default_timeout(4000)
    errors=[]
    page.on('pageerror',lambda err:errors.append(str(err.stack)[:440]))
    for width in (320,390,768,1280):
        page.set_viewport_size({'width':width,'height':860})
        def load(url):
            page.goto(BASE+url)
        load('/dashboard?auth=cancelled')
        page.locator('#dz-signin').wait_for()
        assert 'cancelled' in page.locator('#dz-signin').inner_text()
        assert page.locator('#dz-signin a.dz-discord').get_attribute('href')=='/auth/discord?next=dashboard'
        assert not page.locator('#dz-app').is_visible()
        assert 'pending' not in page.locator('body').inner_text().lower()
        state.update(enabled=False)
        load('/dashboard')
        page.locator('#dz-signin.is-unavailable').wait_for()
        assert not page.locator('#dz-signin a.dz-discord').is_visible()
        state.update(enabled=True,error=True)
        load('/dashboard')
        page.get_by_text("Couldn't reach naser.trade",exact=False).wait_for()
        assert not page.locator('#dz-app').is_visible()
        state.update(error=False)
        state['user']={'id':'first','name':'First'}
        load('/dashboard')
        page.locator('#dz-app').wait_for()
        assert not page.locator('#dz-staff').is_visible()
        page.locator('#creator-headline').fill('Private fixture')
        page.locator('#creator-save-draft').click()
        page.reload()
        page.locator('#dz-app').wait_for()
        assert page.locator('#creator-headline').input_value()=='Private fixture'
        state['user']={'id':'second','name':'Second'}
        page.evaluate("window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}))")
        page.get_by_text('Second',exact=True).first.wait_for()
        assert page.locator('#creator-headline').input_value()==''
        page.locator('#dz-logout').click()
        page.locator('#dz-signin').wait_for()
        assert not page.locator('#dz-app').is_visible()
        for pagepath in ['/','/u/naser','/home','/guide']:
            load(pagepath)
            assert not page.locator('button[data-tier]').count()
            assert page.get_by_text('Planned',exact=True).count()==3,pagepath
            if pagepath=='/home':assert not page.locator('#staff').is_visible()
            if pagepath=='/':
                assert page.locator('#membership [data-availability=planned]:visible').count()==3
                page.get_by_role('link',name='Preview memberships').click()
                page.wait_for_url(BASE+'/shop')
                assert page.locator('article .tag').all_text_contents()==['Planned']*3
                assert not page.locator('form, button, script').count()
                assert page.locator('a.action').get_attribute('href')=='/website'
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
                if width==390:page.screenshot(path='rendered/shop-mobile.png',full_page=True)
        print(width,'PASS cancel/retry, offline, disabled, signed-in reload, draft isolation, session switch, logout, 4 planned views + Shop')
    print('Browser errors:',errors[:6])
    assert not errors
    assert posted==['/api/membership/logout']*4,posted
    browser.close()
