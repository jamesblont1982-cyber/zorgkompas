#!/usr/bin/env python3
"""Read-only responsive route matrix; no screenshots or database/form writes.
Requires Python Playwright and Chromium. Run with --phase before|after.
Use repeated --route arguments to replace only those routes in existing evidence.
"""
import argparse
import asyncio
import json
from pathlib import Path
from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parents[1]
WIDTHS = [(360, 800), (375, 812), (390, 844), (414, 896), (430, 932),
          (768, 1024), (768, 600), (820, 1180), (820, 615),
          (1024, 768), (1024, 1366), (1180, 820), (1180, 1570),
          (1280, 900), (1440, 900), (1920, 1080)]
SELECTORS = '.topic-grid,.zk-audience-link-grid,.zk-audience-steps,.zk-referrer-offer-grid,.zk-eighteen-life-area-grid,.zk-eighteen-route-grid,.zk-knowledge-directory-categories,.home-care-grid,.home-principles,.home-contact-steps,.location-guidance-topics,.location-gallery-grid,.zk-team-expertise-questions,.zk-contact-methods,.zk-information-links,.location-grid,.responsive-track'
METRICS = """(selectors) => {
 const root=document.documentElement; const main=document.querySelector('main');
 const visible=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'};
 const overflow=[...document.querySelectorAll('main *,header *,footer *')].filter(visible).filter(e=>{
   if(e.closest('[aria-hidden="true"],.partners-track,.nav-submenu'))return false;
   if(e.closest('[data-responsive-rail],.responsive-track'))return false;
   for(let p=e.parentElement;p&&p!==document.body;p=p.parentElement){const s=getComputedStyle(p);if(['auto','scroll','hidden','clip'].includes(s.overflowX))return false;}
   const r=e.getBoundingClientRect();return r.right>innerWidth+2||r.left<-2;
 }).slice(0,12).map(e=>({tag:e.tagName,cls:e.className,text:e.textContent.trim().slice(0,70),left:Math.round(e.getBoundingClientRect().left),right:Math.round(e.getBoundingClientRect().right)}));
 const controls=[...document.querySelectorAll('button,.button,summary,input:not([type=checkbox]),select')].filter(visible).filter(e=>!e.closest('[aria-hidden="true"]')).map(e=>{const r=e.getBoundingClientRect();return {text:(e.getAttribute('aria-label')||e.textContent||e.getAttribute('type')||'').trim().slice(0,70),cls:e.className,w:Math.round(r.width),h:Math.round(r.height)}}).filter(e=>e.h<44 || (e.w<44&&e.cls.includes('dot')));
 const rails=[...document.querySelectorAll(selectors)].map(e=>({cls:e.className,height:Math.round(e.getBoundingClientRect().height),width:e.clientWidth,scrollWidth:e.scrollWidth,children:e.children.length,display:getComputedStyle(e).display,columns:getComputedStyle(e).gridTemplateColumns}));
 return {width:innerWidth,docWidth:root.scrollWidth,pageHeight:root.scrollHeight,mainHeight:main?Math.round(main.getBoundingClientRect().height):0,overflow,smallControls:controls,rails,h1:document.querySelector('h1')?.textContent,heroHeight:Math.round(document.querySelector('.sub-hero,.hero')?.getBoundingClientRect().height||0)};
}"""


async def run(args):
    routes = json.loads((ROOT / 'client/public/manus-routes.json').read_text())['routes']
    if args.routes:
        unknown = set(args.routes) - {r['path'] for r in routes}
        if unknown:
            raise ValueError(f'Unknown routes: {sorted(unknown)}')
        routes = [r for r in routes if r['path'] in args.routes]
    results = []
    semaphore = asyncio.Semaphore(3)
    async with async_playwright() as p:
        browser = await p.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])

        async def check(route):
            async with semaphore:
                context = await browser.new_context(viewport={'width': 390, 'height': 844}, reduced_motion='reduce')
                page = await context.new_page()
                errors = []
                page.on('pageerror', lambda e: errors.append(str(e)))
                # Never send form submissions or state-changing API calls.
                await page.route('**/api/**', lambda r: r.abort() if r.request.method not in ('GET', 'HEAD', 'OPTIONS') else r.continue_())
                try:
                    response = await page.goto(args.base + route['path'], wait_until='networkidle', timeout=60000)
                    await page.evaluate('document.fonts.ready')
                    for width, height in WIDTHS:
                        await page.set_viewport_size({'width': width, 'height': height})
                        await page.wait_for_timeout(120)
                        values = await page.evaluate(METRICS, SELECTORS)
                        results.append({'route': route['path'], 'height': height,
                                        'status': response.status if response else None,
                                        'errors': list(set(errors)), **values})
                    print(f"{args.phase}: {route['path']} ({len(WIDTHS)} schermen)", flush=True)
                except Exception as e:
                    results.append({'route': route['path'], 'error': str(e)})
                    print(f"ERROR {route['path']}: {e}", flush=True)
                finally:
                    await context.close()

        await asyncio.gather(*(check(r) for r in routes))
        await browser.close()
    output = ROOT / 'audit/responsive' / f'{args.phase}.json'
    output.parent.mkdir(parents=True, exist_ok=True)
    if args.routes and output.exists():
        results = [r for r in json.loads(output.read_text()) if r['route'] not in args.routes] + results
    results.sort(key=lambda r: (r['route'], r.get('width', 0), r.get('height', 0)))
    output.write_text(json.dumps(results, ensure_ascii=False, indent=2) + '\n')
    summary = {
        'routes': len({r['route'] for r in results}),
        'recheckedRoutes': args.routes or 'all',
        'checks': len(results),
        'failed': [r for r in results if r.get('error') or r.get('status', 200) >= 400],
        'pageOverflow': [{'route': r['route'], 'width': r.get('width'), 'docWidth': r.get('docWidth')}
                         for r in results if r.get('docWidth', 0) > r.get('width', 0) + 2],
        'runtimeErrors': sorted({e for r in results for e in r.get('errors', [])}),
        'smallControlFindings': [{'route': r['route'], 'width': r.get('width'), 'controls': r['smallControls']}
                                 for r in results if r.get('smallControls')],
        'output': str(output),
    }
    print(json.dumps(summary, ensure_ascii=False, indent=2), flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--phase', default='before')
    parser.add_argument('--base', default='http://127.0.0.1:3000')
    parser.add_argument('--route', dest='routes', action='append')
    asyncio.run(run(parser.parse_args()))
