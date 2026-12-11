"""Browserregressie: pip install playwright; playwright install --with-deps chromium webkit firefox.
Run with the app running: python3 scripts/check-mobile-carousels.py --base http://127.0.0.1:3000
Add --browser webkit for Safari's engine, or --browser firefox for Gecko.
Mobile input emulation is not physical-device certification.
"""
import argparse
import asyncio
import json
import shutil
from pathlib import Path
from playwright.async_api import async_playwright, expect

parser = argparse.ArgumentParser()
parser.add_argument('--base', default='http://127.0.0.1:3000')
parser.add_argument('--output', default='audit/mobile-carousels')
parser.add_argument('--browser', choices=['chromium', 'webkit', 'firefox'], default='chromium')
parser.add_argument('--widths', nargs='*', type=int, default=[360, 390, 820, 1440])
args = parser.parse_args()
ROOT = Path(args.output)
ROOT.mkdir(parents=True, exist_ok=True)
MOBILE_USER_AGENT = None

def context_options(width, reduced_motion='no-preference'):
    touch = width < 1000
    options = {'viewport': {'width': width, 'height': 900}, 'has_touch': touch, 'device_scale_factor': 2, 'reduced_motion': reduced_motion}
    # Firefox supports touch and a mobile viewport, but not is_mobile emulation.
    if args.browser != 'firefox':
        options['is_mobile'] = touch
        if touch and MOBILE_USER_AGENT:
            options['user_agent'] = MOBILE_USER_AGENT
    return options

async def dismiss_cookie(page):
    button = page.get_by_role('button', name='Begrepen', exact=True)
    if await button.is_visible():
        await button.click()

async def photo_source(page):
    return await page.locator('.linde-gallery-image-button img').get_attribute('src')

async def wait_next_photo(page, old):
    await page.wait_for_function('(old)=>document.querySelector(".linde-gallery-image-button img").getAttribute("src")!==old', arg=old, timeout=5500)

async def tap_or_click(locator, touch):
    if touch:
        await locator.tap()
    else:
        await locator.click()

async def normal_case(browser, width):
    touch = width < 1000
    context = await browser.new_context(**context_options(width))
    page = await context.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    response = await page.goto(args.base+'/locaties/de-linde', wait_until='domcontentloaded')
    await page.locator('.linde-gallery').scroll_into_view_if_needed()
    await page.mouse.move(0, 0)
    old = await photo_source(page)
    await wait_next_photo(page, old)
    await dismiss_cookie(page)
    toggle = page.locator('.linde-gallery-control-toggle')
    if not touch:
        await toggle.hover()
        await expect(toggle).to_have_attribute('aria-pressed', 'false')
        await toggle.click()
        await expect(toggle).to_have_attribute('aria-pressed', 'true')
    await tap_or_click(toggle, touch)
    await expect(toggle).to_have_attribute('aria-pressed', 'false')
    await page.mouse.move(0, 0)
    await page.locator('a').first.evaluate('(el)=>el.focus({preventScroll:true})')
    await expect(toggle).to_have_attribute('aria-pressed', 'false')
    await page.wait_for_timeout(200)
    paused = await photo_source(page)
    await page.wait_for_timeout(2300)
    assert await photo_source(page) == paused, (width, 'Photo advanced while paused')
    await tap_or_click(toggle, touch)
    await expect(toggle).to_have_attribute('aria-pressed', 'true')
    await wait_next_photo(page, paused)
    await tap_or_click(toggle, touch)
    before = await photo_source(page)
    await tap_or_click(page.locator('.linde-gallery-control-next'), touch)
    assert await photo_source(page) != before
    await tap_or_click(page.locator('.linde-gallery-control-prev'), touch)
    assert await photo_source(page) == before
    await page.locator('.linde-gallery-dot').nth(1).click()
    await page.wait_for_function('document.querySelector(".linde-gallery-image-button img")?.complete && document.querySelector(".linde-gallery-image-button img")?.naturalWidth>0')
    geometry = await page.evaluate('''()=>{const box=document.querySelector('.linde-gallery-image-button').getBoundingClientRect(),caption=document.querySelector('.linde-gallery-caption').getBoundingClientRect();return {image:box.toJSON(),caption:caption.toJSON(),buttons:[...document.querySelectorAll('.linde-gallery-controls button')].map(b=>b.getBoundingClientRect().toJSON()),fit:getComputedStyle(document.querySelector('.linde-gallery-image-button img')).objectFit,overflow:document.documentElement.scrollWidth>innerWidth};}''')
    assert not geometry['overflow'] and geometry['fit'] == 'contain'
    assert all(b['top'] >= geometry['caption']['bottom'] and b['width'] >= 44 and b['height'] >= 44 for b in geometry['buttons']), (width, geometry)
    if width <= 680:
        assert abs(geometry['image']['width']/geometry['image']['height']-4/3) < 0.01
    await page.locator('.linde-gallery-carousel').evaluate('(el)=>el.scrollIntoView({block:"center"})')
    await page.locator('.linde-gallery-carousel').screenshot(path=str(ROOT/f'photos-{width}.png'))
    await tap_or_click(page.locator('.linde-gallery-image-button'), touch)
    await page.wait_for_function('document.querySelector(".linde-gallery-lightbox img")?.naturalWidth>0')
    assert await page.locator('.linde-gallery-lightbox img').evaluate('(el)=>getComputedStyle(el).objectFit') == 'contain'
    await page.keyboard.press('Escape')
    assert await page.locator('.linde-gallery-lightbox').count() == 0
    assert response.status == 200 and not errors, (width, errors)

    await page.reload(wait_until='domcontentloaded')
    await page.locator('.linde-gallery').scroll_into_view_if_needed()
    await page.mouse.move(0, 0)
    await wait_next_photo(page, await photo_source(page))
    if not touch:
        await page.locator('.linde-gallery-caption').hover()
        await expect(toggle).to_have_attribute('aria-pressed', 'false')
        await page.locator('.linde-gallery-control-prev').evaluate('(el)=>el.focus({preventScroll:true})')
        await page.locator('a').first.evaluate('(el)=>el.focus({preventScroll:true})')
        await expect(toggle).to_have_attribute('aria-pressed', 'false')
        await page.mouse.move(0, 0)
        await expect(toggle).to_have_attribute('aria-pressed', 'true')
    if width == 390:
        cycle_start = await photo_source(page)
        cycle = [cycle_start]
        count = await page.locator('.linde-gallery-dot').count()
        for _ in range(count):
            await wait_next_photo(page, cycle[-1])
            await page.wait_for_function('document.querySelector(".linde-gallery-image-button img")?.complete && document.querySelector(".linde-gallery-image-button img")?.naturalWidth>0')
            cycle.append(await photo_source(page))
        assert cycle[-1] == cycle_start and len(set(cycle[:-1])) == count, ('Photo cycle failed', cycle)
        for viewport in [{'width':844, 'height':390}, {'width':390, 'height':900}]:
            await page.set_viewport_size(viewport)
            await page.locator('.linde-gallery').scroll_into_view_if_needed()
            await page.mouse.move(0, 0)
            await wait_next_photo(page, await photo_source(page))
            assert not await page.evaluate('document.documentElement.scrollWidth>innerWidth'), ('Rotation overflow', viewport)

    response = await page.goto(args.base+'/', wait_until='domcontentloaded')
    await page.locator('.partners-section').scroll_into_view_if_needed()
    await page.mouse.move(0, 0)
    await page.wait_for_timeout(300)
    async def position():
        return await page.locator('.partners-track').evaluate('(el)=>new DOMMatrixReadOnly(getComputedStyle(el).transform).m41')
    start = await position()
    await page.wait_for_timeout(700)
    assert abs(await position()-start) > 1, (width, 'Partners do not move automatically')
    assert await page.locator('.partners-row').count() == 2
    assert await page.locator('.partners-row').nth(1).evaluate('(el)=>getComputedStyle(el).display') != 'none'
    await dismiss_cookie(page)
    button = page.locator('.partners-toggle')
    await tap_or_click(button, touch)
    assert await button.get_attribute('aria-pressed') == 'true'
    await page.wait_for_function('getComputedStyle(document.querySelector(".partners-track")).animationPlayState === "paused"')
    await page.evaluate('()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))')
    await page.wait_for_timeout(150)
    animation_start = await page.locator('.partners-track').evaluate('(el)=>el.getAnimations().map(a=>({time:a.currentTime,state:a.playState}))')
    start = await position()
    await page.wait_for_timeout(600)
    end = await position()
    animation_end = await page.locator('.partners-track').evaluate('(el)=>el.getAnimations().map(a=>({time:a.currentTime,state:a.playState}))')
    assert animation_start == animation_end and all(a['state'] == 'paused' for a in animation_end), (width, 'Partner animation timeline moves while paused', animation_start, animation_end)
    assert abs(end-start) < 0.1, (width, 'Partners move while paused', start, end, animation_start, animation_end)
    await page.locator('.partners-section').screenshot(path=str(ROOT/f'partners-{width}.png'))
    await tap_or_click(button, touch)
    await page.wait_for_timeout(150)
    start = await position()
    await page.wait_for_timeout(600)
    assert abs(await position()-start) > 1, (width, 'Partners do not resume')
    rows = await page.locator('.partners-row').evaluate_all('(rows)=>rows.map(row=>row.getBoundingClientRect().width)')
    assert abs(rows[0]-rows[1]) < 0.1, ('Unequal partner loop halves', rows)
    if width == 390:
        for viewport in [{'width':844, 'height':390}, {'width':390, 'height':900}]:
            await page.set_viewport_size(viewport)
            await page.locator('.partners-section').scroll_into_view_if_needed()
            await page.mouse.move(0, 0)
            start = await position()
            await page.wait_for_timeout(600)
            assert abs(await position()-start) > 1, ('Partners stop after rotation', viewport)
            assert not await page.evaluate('document.documentElement.scrollWidth>innerWidth')
    assert response.status == 200 and not errors
    assert not await page.evaluate('document.documentElement.scrollWidth>innerWidth')
    print('PASS', args.browser, width, 'autoplay, pause/resume, free controls, manual navigation, fullscreen, reload, partners; 390px also full photo cycle and rotation', flush=True)
    await context.close()
    return {'width':width,'touch':touch,'geometry':geometry,'page_errors':errors,'passed':True}

async def reduced_case(browser):
    context = await browser.new_context(**context_options(390, 'reduce'))
    page = await context.new_page()
    await page.goto(args.base+'/locaties/de-linde', wait_until='domcontentloaded')
    await page.wait_for_timeout(500)
    assert await page.locator('.linde-gallery-control-toggle').is_disabled()
    first = await photo_source(page)
    await page.wait_for_timeout(2300)
    assert await photo_source(page) == first
    await page.locator('.linde-gallery-control-next').tap()
    assert await photo_source(page) != first
    await page.goto(args.base+'/', wait_until='domcontentloaded')
    await page.locator('.partners-section').scroll_into_view_if_needed()
    await page.wait_for_timeout(500)
    assert await page.locator('.partners-toggle').is_disabled()
    assert await page.locator('.partners-track').evaluate('(el)=>getComputedStyle(el).animationName') == 'none'
    assert await page.locator('.partners-row').nth(1).evaluate('(el)=>getComputedStyle(el).display') == 'none'
    assert await page.locator('.partners-row').first.evaluate('(el)=>getComputedStyle(el).flexWrap') == 'wrap'
    assert not await page.evaluate('document.documentElement.scrollWidth>innerWidth')
    await page.emulate_media(reduced_motion='no-preference')
    await page.wait_for_timeout(500)
    assert await page.locator('.partners-toggle').is_enabled()
    assert await page.locator('.partners-track').evaluate('(el)=>getComputedStyle(el).animationName') != 'none'
    await page.goto(args.base+'/locaties/de-linde', wait_until='domcontentloaded')
    await page.locator('.linde-gallery').scroll_into_view_if_needed()
    await page.mouse.move(0, 0)
    await wait_next_photo(page, await photo_source(page))
    await page.emulate_media(reduced_motion='reduce')
    await page.wait_for_timeout(500)
    assert await page.locator('.linde-gallery-control-toggle').is_disabled()
    first = await photo_source(page)
    await page.wait_for_timeout(2300)
    assert await photo_source(page) == first
    await context.close()
    print('PASS', args.browser, 'reduced motion: no autoplay; manual navigation/static partners retained; live preference changes work', flush=True)

async def main():
    global MOBILE_USER_AGENT
    async with async_playwright() as p:
        engine = getattr(p, args.browser)
        options = {}
        if args.browser == 'chromium':
            options['args'] = ['--no-sandbox']
            if not Path(engine.executable_path).exists() and shutil.which('chromium'):
                options['executable_path'] = shutil.which('chromium')
            MOBILE_USER_AGENT = p.devices['Pixel 5']['user_agent']
        elif args.browser == 'webkit':
            MOBILE_USER_AGENT = p.devices['iPhone 13']['user_agent']
        browser = await engine.launch(**options)
        version = browser.version
        print('ENGINE', args.browser, version, 'mobile viewport + touch; no physical devices', flush=True)
        results = []
        for width in args.widths:
            results.append(await normal_case(browser, width))
        await reduced_case(browser)
        await browser.close()
    (ROOT/'results.json').write_text(json.dumps({'engine':args.browser,'version':version,'base':args.base,'physical_devices_tested':False,'firefox_mobile_emulation_limited':args.browser == 'firefox','normal':results,'reduced_motion_passed':True}, indent=2))

asyncio.run(main())
