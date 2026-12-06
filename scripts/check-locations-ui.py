#!/usr/bin/env python3
"""Check requested location navigation, responsive layout and contact preselection."""
import argparse
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "reports" / "locaties-preview"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base", default="http://127.0.0.1:3000")
    parser.add_argument("--chromium", default=None)
    args = parser.parse_args()
    OUT.mkdir(parents=True, exist_ok=True)
    checks, errors = [], []
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, executable_path=args.chromium)
        for width in [1440, 1050, 375, 320]:
            print(f"Checking viewport {width}px...", flush=True)
            context = browser.new_context(viewport={"width": width, "height": 900}, is_mobile=width < 600, has_touch=width < 600)
            page = context.new_page()
            page.on("pageerror", lambda error: errors.append(str(error)))
            for route in ["/", "/locaties", "/locaties/de-linde", "/locaties/de-eik"]:
                response = page.goto(args.base + route, wait_until="networkidle")
                page.evaluate("document.fonts.ready")
                assert response.status == 200, (width, route, response.status)
                assert page.locator("h1").count() == 1, (width, route, "heading")
                metrics = page.evaluate("""() => {
                  const brand = document.querySelector('.brand').getBoundingClientRect();
                  const nav = document.querySelector('.main-nav').getBoundingClientRect();
                  const active = getComputedStyle(document.querySelector('.menu-toggle')).display;
                  return {scroll: document.documentElement.scrollWidth, viewport: innerWidth,
                    mobile: active !== 'none', brandRight: brand.right, navLeft: nav.left,
                    navRight: nav.right};
                }""")
                assert metrics["scroll"] <= width, (width, route, metrics)
                if not metrics["mobile"]:
                    assert metrics["brandRight"] + 10 <= metrics["navLeft"], ("header overlap", width, metrics)
                    assert metrics["navRight"] <= width, ("header overflow", width, metrics)
                if route == "/locaties":
                    assert page.locator('.location-card').count() == 2
                for image in page.locator('img[loading="lazy"]').all():
                    image.scroll_into_view_if_needed()
                page.locator('.quality-section').scroll_into_view_if_needed()
                page.wait_for_function("Array.from(document.images).every(img => img.complete)")
                if 'manus.computer' in args.base:
                    failed_images = page.evaluate("Array.from(document.images).filter(img => !img.naturalWidth).map(img => img.currentSrc)")
                    assert not failed_images, (width, route, 'broken images', failed_images)
                page.evaluate("window.scrollTo({top: 0, behavior: 'instant'})")
                page.screenshot(path=str(OUT / f"{width}-{route.strip('/').replace('/', '-') or 'home'}.png"), full_page=True)
                checks.append({"width": width, "route": route, "metrics": metrics, "status": "passed"})
            if page.locator('#menu-toggle').is_visible():
                if width < 600:
                    page.locator('#menu-toggle').tap()
                    page.locator('#nav-trigger-locaties').tap()
                else:
                    page.locator('#menu-toggle').click()
                    page.locator('#nav-trigger-locaties').click()
            else:
                page.locator('#nav-trigger-locaties').hover()
            assert page.locator('#nav-submenu-locaties').is_visible()
            assert page.locator('#nav-submenu-locaties a').count() == 3
            page.screenshot(path=str(OUT / f"{width}-menu.png"))
            page.locator('#nav-submenu-locaties a[href="/locaties/de-linde"]').click()
            page.wait_for_url('**/locaties/de-linde')
            assert page.locator('#nav-trigger-locaties').get_attribute('aria-expanded') == 'false'
            assert 'is-active' in page.locator('#nav-trigger-locaties').get_attribute('class')
            if page.locator('#menu-toggle').is_visible():
                assert page.locator('#menu-toggle').get_attribute('aria-expanded') == 'false'
                page.locator('#menu-toggle').click()
            trigger = page.locator('#nav-trigger-locaties')
            trigger.focus()
            page.keyboard.press('ArrowDown')
            assert page.locator('#nav-submenu-locaties a').first.evaluate('(e) => e === document.activeElement')
            page.keyboard.press('Escape')
            assert trigger.get_attribute('aria-expanded') == 'false'
            assert trigger.evaluate('(e) => e === document.activeElement')
            for location, expected in [('de-eik', 'De Eik – Arnhem'), ('de-linde', 'De Linde – Babberich')]:
                page.goto(args.base + '/contact?locatie=' + location, wait_until='networkidle')
                page.wait_for_function("(value) => document.querySelector('#contact-location').value === value", arg=expected)
                page.reload(wait_until='networkidle')
                page.wait_for_function("(value) => document.querySelector('#contact-location').value === value", arg=expected)
                page.select_option('#contact-location', '')
                assert page.locator('#contact-location').input_value() == ''
            page.goto(args.base + '/locaties/de-eik', wait_until='networkidle')
            page.locator('a[href="/contact?locatie=de-eik"]').click()
            page.wait_for_function("document.querySelector('#contact-location')?.value === 'De Eik – Arnhem'")
            checks.append({"width": width, "interaction": "menu hover/tap, route close, active group, keyboard/Escape, direct/reload/SPA location preselection and manual change", "status": "passed"})
            context.close()
        browser.close()
    result = {"base": args.base, "checks": checks, "pageErrors": errors}
    (OUT / 'browsercontrole.json').write_text(json.dumps(result, indent=2, ensure_ascii=False) + '\n')
    assert not errors, errors
    print(f"PASS: {len(checks)} layout/interaction results, no browser page errors. Screenshots: {OUT}")


if __name__ == '__main__':
    main()
