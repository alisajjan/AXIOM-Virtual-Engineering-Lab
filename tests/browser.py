"""Optional offline UI checks. Install Playwright and point CHROMIUM to a local binary."""
from pathlib import Path
import os, shutil
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
def run():
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'),args=['--disable-gpu','--disable-webgl'])
  for name,w,h in [('desktop',1366,768),('phone',390,844)]:
   page=browser.new_page(viewport={'width':w,'height':h},has_touch=name=='phone')
   page.set_default_timeout(12000)
   errors=[];requests=[]
   page.on('pageerror',lambda err:errors.append(str(err)))
   page.on('request',lambda req:requests.append(req.url.split('?')[0][:80]) if req.url.startswith(('http:','https:')) else None)
   def click(id):
    el=page.locator(id if id.startswith('#') else '[data-act="'+id+'"]').first
    if name=='phone':el.tap()
    else:el.click()
   def snap(where):
    if os.getenv('AXIOM_SCREENSHOTS'):
     page.wait_for_timeout(450)
     page.screenshot(path=str(Path(os.environ['AXIOM_SCREENSHOTS'])/(name+'-'+where+'.png')))
   try:
    page.goto((root/'index.html').as_uri());snap('home')
    assert not errors,errors
    click('#evtol26')
    page.wait_for_selector('#ink[data-airframe=evtol]');snap('hangar')
    click('lab27:fit');click('empty27');click('kit27');click('lab27:wire');click('wire27')
    snap('wire')
    click('lab27:check');click('challenge27:reverse');click('#assistant24')
    assert 'Reverse polarity' in page.inner_text('#reply27')
    click('guide26');click('repair27')
    click('lab27:tune');click('pick27:motor-2');snap('motor')
    click('lab27:data');click('train27')
    assert 'Held-out MAE' in page.inner_text('#inner')
    click('lab27:');click('route27:2');click('start26:auto')
    page.wait_for_function("document.getElementById('ink').dataset.taxi?.startsWith('Cruise')")
    snap('flight')
    page.wait_for_function("document.getElementById('ink').dataset.taxi?.startsWith('Parked')",timeout=90000)
    assert 'Route complete' in page.inner_text('#inner')
    click('hangar26');click('back26');click('#demo');click('tab:5')
    page.wait_for_function("Number(document.getElementById('ink').dataset.flight?.split('|')[3])>1")
    snap('drone')
    assert not errors,errors
    assert not requests,requests
    print('PASS',name,'offline assembly, wiring diagnosis, ML, City landing, drone launch, no remote requests')
   finally:
    if errors:print('ERROR',errors[:2])
    page.close()
  browser.close()
if __name__=='__main__':run()
