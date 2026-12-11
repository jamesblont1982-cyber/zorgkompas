#!/usr/bin/env python3
"""Measure every public subpage hero with actual browser text ranges.

Baseline: python3 scripts/check-mobile-hero-text.py --output audit/mobile-hero-text/before
Verify:   python3 scripts/check-mobile-hero-text.py --output audit/mobile-hero-text/after --baseline audit/mobile-hero-text/before/results.json
WebKit:   add --browser webkit --widths 320 390 430 640
These checks use real browser engines with emulated viewports, not physical devices.
"""
import argparse
import asyncio
import hashlib
import json
from pathlib import Path
from playwright.async_api import async_playwright

PROJECT = Path(__file__).resolve().parents[1]
MOBILE_MAX = 640
DEFAULT_WIDTHS = [320, 360, 375, 390, 414, 430, 480, 640, 641, 768, 820, 1024, 1440]

MEASURE = r"""() => {
 const hero = document.querySelector('.subpage .sub-hero');
 if (!hero) return {hasHero:false, h1:[...document.querySelectorAll('h1')].map(el=>el.textContent)};
 const rect = el => {const r=el.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom};};
 const style = el => {const s=getComputedStyle(el);return Object.fromEntries(['fontFamily','fontSize','fontWeight','lineHeight','letterSpacing','color','textAlign','wordBreak','overflowWrap','hyphens','textWrap','maxWidth','marginTop','marginBottom','paddingTop','paddingRight','paddingBottom','paddingLeft'].map(k=>[k,s[k]]));};
 const text = el => {
   if (!el) return null;
   const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),chars=[],words=[];
   let node;
   while((node=walker.nextNode())) {
     const value=node.nodeValue;
     for(let i=0;i<value.length;i++) {
       if(/\s/u.test(value[i])) continue;
       const range=document.createRange();range.setStart(node,i);range.setEnd(node,i+1);
       const r=range.getBoundingClientRect();if(r.width>0&&r.height>0)chars.push({char:value[i],top:r.top,left:r.left,right:r.right,bottom:r.bottom,index:i});
     }
     for(const match of value.matchAll(/\S+/gu)) {
       const range=document.createRange();range.setStart(node,match.index);range.setEnd(node,match.index+match[0].length);
       const tops=[...range.getClientRects()].filter(r=>r.width>0).map(r=>r.top);
       const unique=[];for(const top of tops)if(!unique.some(t=>Math.abs(t-top)<1))unique.push(top);
       if(unique.length>1)words.push(match[0]);
     }
   }
   const lines=[];
   for(const char of chars) {
     let line=lines.find(l=>Math.abs(l.top-char.top)<1);
     if(!line) {line={top:char.top,chars:[]};lines.push(line);}
     line.chars.push(char);
   }
   lines.sort((a,b)=>a.top-b.top);
   for(const line of lines) {
     line.chars.sort((a,b)=>a.left-b.left);
     line.text=line.chars.map((c,i)=>i&&c.index>line.chars[i-1].index+1?' '+c.char:c.char).join('');
     line.left=Math.min(...line.chars.map(c=>c.left));line.right=Math.max(...line.chars.map(c=>c.right));line.bottom=Math.max(...line.chars.map(c=>c.bottom));delete line.chars;
   }
   const box=rect(el);
   return {text:el.textContent,rect:box,style:style(el),lines,splitWords:words,singleLetterLines:lines.filter(l=>/^\p{L}$/u.test(l.text)),outsideBox:lines.some(l=>l.left<box.x-1||l.right>box.right+1)};
 };
 const title=hero.querySelector('h1'),lead=hero.querySelector('.eighteen-hero-lead'),panel=hero.querySelector('.eighteen-hero-panel'),image=hero.querySelector('img');
 const panelRect=rect(panel),panelStyle=getComputedStyle(panel);
 const textNodes=[...panel.querySelectorAll('h1,p,.eighteen-hero-kicker')].map(text);
 const clearDevMarkers = node => {node.removeAttribute('data-loc');node.querySelectorAll('[data-loc]').forEach(el=>el.removeAttribute('data-loc'));return node;};
 const main=document.querySelector('.subpage').cloneNode(true);
 main.querySelector('.sub-hero').remove();
 // The unrelated auto-playing gallery is time-dependent; its source is checked separately.
 main.querySelectorAll('.linde-gallery').forEach(el=>el.remove());
 const heroMarkup=clearDevMarkers(hero.cloneNode(true));heroMarkup.removeAttribute('data-hero-title-length');heroMarkup.removeAttribute('data-hero-copy-length');
 const content={hero:heroMarkup.outerHTML,nonHero:clearDevMarkers(main).outerHTML};
 const imageMarkup=clearDevMarkers((hero.querySelector('picture')||image).cloneNode(true)).outerHTML;
 return {hasHero:true,hero:rect(hero),panel:panelRect,panelStyle:{width:panelStyle.width,height:panelStyle.height,padding:[panelStyle.paddingTop,panelStyle.paddingRight,panelStyle.paddingBottom,panelStyle.paddingLeft],borderRadius:panelStyle.borderRadius,background:panelStyle.backgroundColor},title:text(title),lead:text(lead),kicker:text(hero.querySelector('.eighteen-hero-kicker')),note:text(hero.querySelector('.eighteen-hero-note')),continuation:text(document.querySelector('.hero-continuation h2')),image:{rect:rect(image),src:image.getAttribute('src'),srcset:image.getAttribute('srcset'),currentSrc:new URL(image.currentSrc).pathname,alt:image.alt,naturalWidth:image.naturalWidth,naturalHeight:image.naturalHeight,fit:getComputedStyle(image).objectFit,position:getComputedStyle(image).objectPosition,loaded:image.complete&&image.naturalWidth>0,picture:imageMarkup},content,panelTextOverflow:textNodes.some(item=>item.outsideBox||item.rect.x<panelRect.x+parseFloat(panelStyle.paddingLeft)-1||item.rect.right>panelRect.right-parseFloat(panelStyle.paddingRight)+1||item.rect.y<panelRect.y+parseFloat(panelStyle.paddingTop)-1||item.rect.bottom>panelRect.bottom-parseFloat(panelStyle.paddingBottom)+1),overlap:title.getBoundingClientRect().bottom>lead.getBoundingClientRect().top+1,overflow:document.documentElement.scrollWidth>innerWidth};
}"""


def expected_routes():
    manifest = json.loads((PROJECT / 'client/public/manus-routes.json').read_text())['routes']
    routes = [r['path'] for r in manifest if r['path'] not in ['/', '/medewerkers']]
    if '/404' not in routes:
        routes.append('/404')
    assert len(routes) == len(set(routes))
    return routes


def mobile_issues(data):
    issues = []
    for label in ['title', 'lead', 'kicker', 'note', 'continuation']:
        item = data.get(label)
        if not item:
            continue
        if item['splitWords']:
            issues.append(f"{label}: split words {item['splitWords']}")
        if item['singleLetterLines']:
            issues.append(f"{label}: isolated letter")
        if item['outsideBox']:
            issues.append(f"{label}: text exceeds text box")
    if len(data['title']['lines']) > 3:
        issues.append(f"title: {len(data['title']['lines'])} lines")
    if data['panelTextOverflow']:
        issues.append('text exceeds padded panel')
    if data['overlap']:
        issues.append('title overlaps subtitle')
    if data['overflow']:
        issues.append('horizontal page overflow')
    if not data['image']['loaded']:
        issues.append('hero image failed')
    return issues


def compare(data, before, mobile):
    errors = []
    for key in ['hero', 'panel', 'panelStyle', 'image', 'content']:
        if data[key] != before[key]:
            errors.append(f'{key} changed')
    if not mobile:
        for key in ['title', 'lead', 'kicker', 'note', 'continuation']:
            if data[key] != before[key]:
                errors.append(f'tablet/desktop {key} changed')
    return errors


async def run(args):
    output = Path(args.output)
    output.mkdir(parents=True, exist_ok=True)
    routes = expected_routes()
    if args.paths:
        assert set(args.paths).issubset(routes), 'Unknown public subpage route'
        routes = [route for route in routes if route in args.paths]
    baseline = {}
    if args.baseline:
        source = json.loads(Path(args.baseline).read_text())
        baseline = {(r['path'], r['width']): r for r in source['cases']}
    results = []
    async with async_playwright() as p:
        engine = getattr(p, args.browser)
        browser = await engine.launch(**({'args':['--no-sandbox']} if args.browser == 'chromium' else {}))
        version = browser.version
        sem = asyncio.Semaphore(args.concurrency)

        async def one(path, width):
            async with sem:
                mobile = width <= MOBILE_MAX
                options = {'viewport':{'width':width,'height':950},'has_touch':width<=1024,'reduced_motion':'reduce','device_scale_factor':1}
                if args.browser != 'firefox':
                    options['is_mobile'] = width <= 1024
                    if mobile:
                        options['user_agent'] = p.devices['iPhone 13' if args.browser == 'webkit' else 'Pixel 5']['user_agent']
                context = await browser.new_context(**options)
                page = await context.new_page()
                errors = []
                page.on('pageerror', lambda error: errors.append(str(error)))
                try:
                    response = await page.goto(args.base.rstrip('/')+path, wait_until='domcontentloaded')
                    await page.locator('.subpage .sub-hero h1').wait_for()
                    await page.evaluate('()=>document.fonts.ready')
                    await page.wait_for_function('document.querySelector(".subpage .sub-hero img")?.complete && document.querySelector(".subpage .sub-hero img")?.naturalWidth>0')
                    data = await page.evaluate(MEASURE)
                    expected = 404 if path == '/404' else 200
                    if response.status != expected:
                        errors.append(f'HTTP {response.status}, expected {expected}')
                    issues = mobile_issues(data) if mobile else []
                    preservation = []
                    if baseline:
                        assert (path,width) in baseline, ('Missing baseline',path,width)
                        preservation = compare(data, baseline[(path,width)], mobile)
                    slug = path.strip('/').replace('/','-')
                    if args.screenshots and width in [320,390,430,820,1440]:
                        shot = output/f'{slug}-{width}.png'
                        await page.locator('.subpage .sub-hero').screenshot(path=str(shot))
                        if baseline and not mobile:
                            original = Path(args.baseline).parent/shot.name
                            if original.exists() and hashlib.sha256(shot.read_bytes()).digest()!=hashlib.sha256(original.read_bytes()).digest():
                                preservation.append('tablet/desktop screenshot differs')
                    result = {'path':path,'width':width,'engine':args.browser,'mobile':mobile,'status':response.status,'errors':errors,'issues':issues,'preservation':preservation,**data}
                    results.append(result)
                    print(path,width,'lines='+str(len(data['title']['lines'])),'issues='+str(len(issues)),'preservation='+str(len(preservation)),flush=True)
                except Exception as error:
                    results.append({'path':path,'width':width,'engine':args.browser,'mobile':mobile,'errors':[str(error)],'issues':[],'preservation':[]})
                    print('FAIL',path,width,str(error)[:180],flush=True)
                finally:
                    await context.close()

        await asyncio.gather(*(one(path,width) for path in routes for width in args.widths))
        await browser.close()
    results.sort(key=lambda row:(routes.index(row['path']),args.widths.index(row['width'])))
    failures = [r for r in results if r['errors'] or r['preservation'] or ((args.baseline or args.validate) and r['issues'])]
    summary = {'engine':args.browser,'version':version,'base':args.base,'routes':routes,'widths':args.widths,'cases':results,'failures':len(failures),'mobile_issue_cases':sum(bool(r['issues']) for r in results),'physical_devices_tested':False}
    (output/'results.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n')
    print('SUMMARY',len(routes),'routes',len(results),'cases',len(failures),'failures;',summary['mobile_issue_cases'],'mobile issue cases',flush=True)
    if failures:
        raise SystemExit(1)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--base',default='http://127.0.0.1:3000')
    parser.add_argument('--browser',choices=['chromium','webkit','firefox'],default='chromium')
    parser.add_argument('--widths',nargs='+',type=int,default=DEFAULT_WIDTHS)
    parser.add_argument('--paths',nargs='+',help='Recheck selected existing public subpages only')
    parser.add_argument('--output',default='audit/mobile-hero-text/before')
    parser.add_argument('--baseline')
    parser.add_argument('--concurrency',type=int,default=4)
    parser.add_argument('--validate',action='store_true')
    parser.add_argument('--screenshots',action='store_true')
    asyncio.run(run(parser.parse_args()))
