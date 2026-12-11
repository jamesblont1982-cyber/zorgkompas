#!/usr/bin/env python3
"""Real Chromium interaction regressions. Never sends forms or API mutations."""
import argparse, asyncio, json, traceback
from pathlib import Path
from playwright.async_api import async_playwright
ROOT=Path(__file__).resolve().parents[1]
BASE='http://127.0.0.1:3000'

async def main(selected=None):
 results=[]
 async with async_playwright() as p:
  browser=await p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
  async def case(name, fn, width=390, height=844, reduced='reduce'):
   if selected and name not in selected: return
   context=await browser.new_context(viewport={'width':width,'height':height},has_touch=True,reduced_motion=reduced)
   await context.add_init_script("localStorage.setItem('zorgkompas-cookie-notice-v1','understood')")
   page=await context.new_page(); errors=[]; blocked=[]
   page.on('pageerror',lambda e:errors.append(str(e)))
   async def safe_route(route):
    if route.request.method not in ('GET','HEAD','OPTIONS'):
     blocked.append(route.request.url); await route.abort()
    else: await route.continue_()
   await page.route('**/api/**',safe_route)
   try:
    detail=await fn(page,context)
    assert not errors, f'Runtime errors: {errors}'
    assert not blocked, f'Unexpected mutating request: {blocked}'
    results.append({'name':name,'passed':True,'detail':detail})
    print('PASS',name,flush=True)
   except Exception as e:
    results.append({'name':name,'passed':False,'error':str(e),'trace':traceback.format_exc()})
    print('FAIL',name,str(e),flush=True)
   finally: await context.close()

  async def goto(page,route):
   response=await page.goto(BASE+route,wait_until='networkidle')
   if response: assert response.status==200
   else: assert page.url==BASE+route
   await page.evaluate('document.fonts.ready')
  async def gesture(page,context,element,vertical=False):
   await element.scroll_into_view_if_needed();box=await element.bounding_box()
   cdp=await context.new_cdp_session(page);x=box['x']+box['width']*.8;y=box['y']+min(80,box['height']*.25)
   await cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
   for i in range(1,9):
    await cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x-(i*24 if not vertical else 0),'y':y+(i*16 if vertical else 0)}]});await page.wait_for_timeout(20)
   await cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});await page.wait_for_timeout(350)
  async def rail_test(page,context,route):
   await goto(page,route); groups=page.locator('[data-responsive-rail]'); total=await groups.count();assert total>0
   for index in range(total):
    group=groups.nth(index); track=group.locator('.responsive-track')
    assert await track.evaluate('e=>e.scrollWidth>e.clientWidth+2')
    nxt=group.locator('.responsive-rail-controls button').nth(1); prev=group.locator('.responsive-rail-controls button').nth(0)
    await nxt.click(); await page.wait_for_timeout(200);assert await track.evaluate('e=>e.scrollLeft')>10
    await track.focus();await page.keyboard.press('End');await page.wait_for_timeout(200);assert await nxt.is_disabled()
    await page.keyboard.press('Home');await page.wait_for_timeout(200);assert await prev.is_disabled()
    await track.focus();await page.keyboard.press('ArrowRight');await page.wait_for_timeout(200);assert await track.evaluate('e=>e.scrollLeft')>10
    await prev.click();await page.wait_for_timeout(200);assert await track.evaluate('e=>e.scrollLeft')<3
   # Resize back to real tablet grid: no misleading controls.
   await page.set_viewport_size({'width':820,'height':1180});await page.wait_for_timeout(180)
   assert await groups.locator('.responsive-rail-controls').evaluate_all("els=>els.every(e=>e.hidden||getComputedStyle(e).display==='none')")
   assert await groups.locator('.responsive-track').evaluate_all("els=>els.every(e=>e.scrollWidth<=e.clientWidth+2)")
   return {'collections':total,'arrows':True,'keyboard':True,'tabletGrid':True}
  for route in ['/24-uursbegeleiding','/ambulante-begeleiding','/over-ons','/werkwijze','/voor-jongeren','/voor-ouders','/voor-verwijzers','/zorg-en-begeleiding','/locaties/de-linde','/locaties/de-eik','/18-jaar-en-dan']:
   await case('Railbediening '+route,lambda pg,ctx,r=route:rail_test(pg,ctx,r))

  async def native_swipe(page,context):
   await goto(page,'/voor-jongeren');track=page.locator('.responsive-track').first;await track.scroll_into_view_if_needed();box=await track.bounding_box()
   cdp=await context.new_cdp_session(page);x=box['x']+box['width']*.85;y=box['y']+min(90,box['height']*.3)
   await cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
   for i in range(1,9):
    await cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x-i*24,'y':y}]});await page.wait_for_timeout(20)
   await cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});await page.wait_for_timeout(350)
   assert await track.evaluate('e=>e.scrollLeft')>20
   return 'Native Chromium touch-swipe scrollt de kaarttrack'
  await case('Echte touch-swipe',native_swipe)

  async def menu(page,context,width):
   await goto(page,'/voor-jongeren');toggle=page.locator('#menu-toggle');await toggle.click();assert await toggle.get_attribute('aria-expanded')=='true'
   trigger=page.locator('.nav-trigger').first;await trigger.click();assert await trigger.get_attribute('aria-expanded')=='true'
   await page.keyboard.press('Escape');assert await trigger.get_attribute('aria-expanded')=='false'
   await page.keyboard.press('Escape');assert await toggle.get_attribute('aria-expanded')=='false'
   await toggle.click();await trigger.click();link=page.locator('.nav-submenu:not([hidden]) a').first;await link.click();await page.wait_for_timeout(300)
   assert await toggle.get_attribute('aria-expanded')=='false'
   await page.evaluate('window.scrollTo(0,600)');await page.wait_for_timeout(180);assert await page.locator('.site-header').evaluate("e=>e.classList.contains('is-scroll-hidden')")
   await page.evaluate('window.scrollTo(0,300)');await page.wait_for_timeout(180);assert not await page.locator('.site-header').evaluate("e=>e.classList.contains('is-scroll-hidden')")
   return {'submenuEscape':True,'menuEscape':True,'routeClose':True,'scrollHideReveal':True,'width':width}
  for width,height in [(360,800),(820,1180),(1180,820)]:await case('Menu '+str(width),lambda pg,ctx,w=width:menu(pg,ctx,w),width,height)

  async def disclosures(page,context):
   await goto(page,'/18-jaar-en-dan');d=page.locator('#geld-en-post details');assert not await d.evaluate('e=>e.open')
   await d.locator('summary').click();assert await d.evaluate('e=>e.open')
   await page.set_viewport_size({'width':375,'height':812});await page.wait_for_timeout(150);assert await d.evaluate('e=>e.open')
   await d.locator('summary').click();assert not await d.evaluate('e=>e.open')
   await page.locator('a[href="#geld-en-post"]').first.click();await page.wait_for_timeout(200);assert await d.evaluate('e=>e.open')
   await goto(page,'/18-jaar-en-dan#zorgverzekering');assert await page.locator('#zorgverzekering details').evaluate('e=>e.open')
   await page.set_viewport_size({'width':820,'height':1180});await page.wait_for_timeout(150)
   assert await page.locator('.zk-mobile-disclosure').evaluate_all('els=>els.every(e=>e.open)')
   assert await page.locator('#geld-en-post .zk-knowledge-step').is_visible()
   return 'Native toggles, hashklik, diepe link, resizebehoud en zichtbare vervolgstap'
  await case('18-plus disclosures en diepe links',disclosures)

  async def tools(page,context):
   await goto(page,'/18-jaar-en-dan');check=page.locator('.zk-eighteen-area-checks button').first;await check.click();assert await check.get_attribute('aria-pressed')=='true'
   assert await page.locator('[role=progressbar]').get_attribute('aria-valuenow')=='17'
   await page.get_by_role('button',name='Wis afvinklijst',exact=True).click();assert await check.get_attribute('aria-pressed')=='false'
   inputs=page.locator('.zk-eighteen-budget-fields input')
   for i,v in enumerate(['1000','600','150']):await inputs.nth(i).fill(v)
   assert '250,00' in await page.locator('output').inner_text()
   await inputs.nth(1).fill('1200');assert 'is-negative' in await page.locator('output').get_attribute('class')
   await page.get_by_role('button',name='Wis bedragen',exact=True).click();assert await inputs.nth(0).input_value()==''
   return 'Afvinken/reset en positieve/negatieve maandplanner zonder verzending'
  await case('18-plus lokale rekenhulp',tools,width=360,height=800)

  async def directory(page,context):
   await goto(page,'/kennisplein');search=page.locator('.zk-knowledge-search-field input');await search.fill('Jeugdstem')
   await page.wait_for_function("document.querySelector('.zk-knowledge-directory-results')?.textContent.toLowerCase().includes('jeugdstem')")
   assert await page.locator('.zk-knowledge-organization-card').count()==1
   await page.get_by_role('button',name='Wis zoekopdracht',exact=True).click();assert await search.input_value()==''
   await page.locator('.zk-knowledge-directory-category').first.click();await page.wait_for_timeout(200);assert '/kennisplein/categorie-' in page.url
   filterbutton=page.locator('.zk-knowledge-audience-option').nth(1);await filterbutton.click();assert await filterbutton.get_attribute('aria-pressed')=='true'
   return 'Zoeken, wissen, themanavigatie en doelgroepfilter'
  await case('Kennisplein zoeken en filters',directory)

  async def galleries(page,context):
   await goto(page,'/locaties/de-linde');caption=page.locator('.linde-gallery-caption');first=await caption.inner_text();await page.wait_for_timeout(2200);assert await caption.inner_text()==first
   await page.get_by_role('button',name='Volgende foto van De Linde',exact=True).click();assert await caption.inner_text()!=first
   current=await caption.inner_text();await gesture(page,context,page.locator('.linde-gallery-image-button'));assert await caption.inner_text()!=current
   opener=page.locator('.linde-gallery-image-button');await opener.click();dialog=page.get_by_role('dialog');assert await dialog.is_visible();assert await page.evaluate("document.body.style.overflow")=='hidden'
   assert await page.locator('.linde-gallery-lightbox-close').evaluate('e=>e===document.activeElement')
   await page.keyboard.press('Tab');assert await page.locator('.linde-gallery-lightbox-close').evaluate('e=>e===document.activeElement')
   await page.keyboard.press('Shift+Tab');assert await page.locator('.linde-gallery-lightbox-close').evaluate('e=>e===document.activeElement')
   await page.keyboard.press('ArrowRight');await page.keyboard.press('Escape');assert await dialog.count()==0
   assert await opener.evaluate('e=>e===document.activeElement');assert await page.evaluate("document.body.style.overflow")!='hidden'
   await goto(page,'/locaties/de-eik');dots=page.locator('.location-carousel-dot');await dots.nth(1).click();assert await dots.nth(1).get_attribute('aria-current')=='true'
   vp=page.locator('.location-carousel-viewport');await vp.focus();await page.keyboard.press('ArrowRight');assert await dots.nth(2).get_attribute('aria-current')=='true'
   current=await page.locator('.location-carousel-dot[aria-current=true]').get_attribute('aria-label');await gesture(page,context,vp);assert await page.locator('.location-carousel-dot[aria-current=true]').get_attribute('aria-label')!=current
   assert await page.locator('.location-carousel-slide[aria-hidden=true]').evaluate_all("els=>els.every(e=>e.inert&&[...e.querySelectorAll('a')].every(a=>a.tabIndex===-1))")
   return 'Touch/reduced-motion stil, fotoknoppen, fullscreen focus/Tab/Escape, terugfocus en inert-slides'
  await case('Fotogalerijen en fullscreen',galleries)

  async def gallery_play(page,context):
   await goto(page,'/locaties/de-linde');toggle=page.locator('.linde-gallery-control-toggle');assert await toggle.get_attribute('aria-pressed')=='false'
   await toggle.click();assert await toggle.get_attribute('aria-pressed')=='true';await page.wait_for_timeout(2300)
   assert '2 van' in await page.locator('.linde-gallery-caption').inner_text()
   await toggle.click();assert await toggle.get_attribute('aria-pressed')=='false'
   return 'Autoplay op touch alleen na expliciete play-keuze'
  await case('Expliciet galerij afspelen',gallery_play,reduced='no-preference')

  async def docs_footer(page,context):
   await goto(page,'/informatie-documenten');slider=page.locator('.zk-information-slider').nth(1);track=slider.locator('.zk-information-links');await slider.locator('.zk-information-slider-controls button').nth(1).click();await page.wait_for_timeout(200);assert await track.evaluate('e=>e.scrollLeft')>5
   await track.focus();await page.keyboard.press('Home');await page.wait_for_timeout(200);assert await track.evaluate('e=>e.scrollLeft')<3
   for link in await page.locator('a[href$=".pdf"]').all():
    href=await link.get_attribute('href');response=await context.request.get(BASE+href);assert response.status==200;assert 'pdf' in response.headers.get('content-type','')
   await goto(page,'/aanmelden');pdf=page.get_by_role('link',name='Bekijk de Aanmeldfactsheet als PDF in een nieuw tabblad');href=await pdf.get_attribute('href');response=await context.request.get(BASE+href);assert response.status==200
   footer=page.locator('#footer-discover-links');assert not await footer.is_visible();await page.get_by_role('button',name='Ontdek Zorgkompas',exact=True).click();assert await footer.is_visible();await page.get_by_role('button',name='Ontdek Zorgkompas',exact=True).click();assert not await footer.is_visible()
   await goto(page,'/voor-jongeren');faq=page.locator('.zk-audience-faq details').first;await faq.locator('summary').click();assert await faq.evaluate('e=>e.open')
   return 'Documentpijlen/toetsen, PDF HTTP/MIME, factsheet, footerdisclosure en FAQ'
  await case('Documenten, footer en FAQ',docs_footer)

  async def homepage(page,context):
   await goto(page,'/');track=page.locator('.home-care-grid');controls=page.locator('.home-offer .home-slider-dots');await controls.locator('.home-slider-arrow').nth(1).click();await page.wait_for_timeout(200);assert await track.evaluate('e=>e.scrollLeft')>10
   assert await page.locator('.home-slider-dot,.home-slider-arrow').evaluate_all('els=>els.filter(e=>e.offsetWidth>0&&e.offsetHeight>0).every(e=>e.offsetWidth>=44&&e.offsetHeight>=44)')
   places=page.locator('.home-places');height=await places.evaluate('e=>e.offsetHeight');assert height<760,f'Two-place section too long: {height}'
   await places.scroll_into_view_if_needed()
   await page.wait_for_function("[...document.querySelectorAll('.home-places img')].every(e=>e.complete&&e.naturalWidth>0)")
   await page.evaluate('window.scrollTo(0,800)');await page.locator('.site-header .brand').click();await page.wait_for_timeout(350);assert await page.evaluate('window.scrollY')<3
   return {'homepageArrows':True,'bothLocationsSectionHeight':height,'logoReturnsTop':True}
  await case('Homepage kaarten en logo',homepage)
  await browser.close()
 output=ROOT/'audit/responsive/interactions.json'
 if selected:
  unknown=set(selected)-{r['name'] for r in results}
  if unknown: raise ValueError(f'Unknown cases: {sorted(unknown)}')
  if output.exists(): results=[r for r in json.loads(output.read_text()) if r['name'] not in selected]+results
 output.write_text(json.dumps(results,ensure_ascii=False,indent=2)+'\n')
 print(json.dumps({'cases':len(results),'passed':sum(r['passed'] for r in results),'failed':[r for r in results if not r['passed']],'output':str(output)},ensure_ascii=False,indent=2),flush=True)
 if not all(r['passed'] for r in results):raise SystemExit(1)
if __name__=='__main__':
 parser=argparse.ArgumentParser();parser.add_argument('--case',dest='cases',action='append');asyncio.run(main(parser.parse_args().cases))
