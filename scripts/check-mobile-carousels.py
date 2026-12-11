"""Browserregressie: pip install playwright; playwright install chromium.
Run with the app running: python3 scripts/check-mobile-carousels.py --base http://127.0.0.1:3000
"""
import argparse
import asyncio
import json
import shutil
from pathlib import Path
from playwright.async_api import async_playwright

parser = argparse.ArgumentParser()
parser.add_argument('--base', default='http://127.0.0.1:3000')
parser.add_argument('--output', default='audit/mobile-carousels')
args = parser.parse_args()
ROOT = Path(args.output)
ROOT.mkdir(parents=True, exist_ok=True)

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
    context = await browser.new_context(viewport={'width':width,'height':900}, is_mobile=touch, has_touch=touch, reduced_motion='no-preference')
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
        if await toggle.get_attribute('aria-pressed') == 'false':
            await toggle.click()
    await tap_or_click(toggle, touch)
    assert await toggle.get_attribute('aria-pressed') == 'false', (width, 'Pause button failed')
    await page.wait_for_timeout(200)
    paused = await photo_source(page)
    await page.wait_for_timeout(2300)
    assert await photo_source(page) == paused, (width, 'Photo advanced while paused')
    await tap_or_click(toggle, touch)
    assert await toggle.get_attribute('aria-pressed') == 'true', (width, 'Resume button failed')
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
    await page.wait_for_timeout(150)
    start = await position()
    await page.wait_for_timeout(600)
    assert abs(await position()-start) < 0.1, (width, 'Partners move while paused')
    await page.locator('.partners-section').screenshot(path=str(ROOT/f'partners-{width}.png'))
    await tap_or_click(button, touch)
    await page.wait_for_timeout(150)
    start = await position()
    await page.wait_for_timeout(600)
    assert abs(await position()-start) > 1, (width, 'Partners do not resume')
    assert response.status == 200 and not errors
    assert not await page.evaluate('document.documentElement.scrollWidth>innerWidth')
    print('PASS', width, 'autoplay, pause/resume, unobstructed controls, manual navigation, fullscreen, moving partners', flush=True)
    await context.close()
    return {'width':width,'touch':touch,'geometry':geometry,'page_errors':errors,'passed':True}

async def reduced_case(browser):
    context = await browser.new_context(viewport={'width':390,'height':900}, is_mobile=True, has_touch=True, reduced_motion='reduce')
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
    await context.close()
    print('PASS reduced motion: no autoplay; manual photo navigation and static partner list retained', flush=True)

async def main():
    async with async_playwright() as p:
        options = {'args':['--no-sandbox']}
        if shutil.which('chromium'):
            options['executable_path'] = shutil.which('chromium')
        browser = await p.chromium.launch(**options)
        results = []
        for width in [360,390,820,1440]:
            results.append(await normal_case(browser, width))
        await reduced_case(browser)
        await browser.close()
    (ROOT/'results.json').write_text(json.dumps({'normal':results,'reduced_motion_passed':True}, indent=2))

asyncio.run(main())
