#!/usr/bin/env python3
"""Check the real Preview HTML without sending contact forms or following tel/mailto actions."""
import argparse
import concurrent.futures
import json
from html.parser import HTMLParser
from urllib.error import HTTPError
from urllib.parse import urljoin, urlparse, unquote
from urllib.request import Request, urlopen

class Document(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
        self.images = set()
        self.ids = set()
    def handle_starttag(self, tag, values):
        a = dict(values)
        if a.get('id'):
            self.ids.add(a['id'])
        if tag == 'a':
            self.links.append(a.get('href', ''))
        if tag == 'img':
            if a.get('src'):
                self.images.add(a['src'])
            for item in a.get('srcset', '').split(','):
                if item.strip():
                    self.images.add(item.strip().split()[0])

def get(url):
    try:
        with urlopen(Request(url, headers={'User-Agent': 'Mozilla/5.0 ZorgkompasLinkCheck'}), timeout=20) as r:
            return r.status, r.read(), r.headers.get('Content-Type', ''), r.url
    except HTTPError as e:
        return e.code, e.read(), e.headers.get('Content-Type', ''), e.url
    except Exception as e:
        return 0, str(e).encode(), '', url

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('origin')
    parser.add_argument('--output', required=True)
    args = parser.parse_args()
    origin = args.origin.rstrip('/')
    routes = json.loads(get(origin + '/manus-routes.json')[1])['routes']
    docs = {}
    failures = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        for route, response in zip(routes, pool.map(lambda r: get(origin+r['path']), routes)):
            status, body, _, _ = response
            d = Document(); d.feed(body.decode())
            docs[route['path']] = d
            if status != 200:
                failures.append({'page': route['path'], 'status': status})
    internal = set(); images = set(); external = set(); actions = set()
    for path, d in docs.items():
        for href in d.links:
            if not href:
                failures.append({'page': path, 'emptyHref': True}); continue
            if href.startswith(('mailto:', 'tel:')):
                actions.add(href); continue
            u = urlparse(urljoin(origin+path, href))
            if u.netloc == urlparse(origin).netloc:
                internal.add(u.path + ('?'+u.query if u.query else ''))
                if u.path not in docs:
                    failures.append({'page': path, 'unrecognizedInternal': href})
                elif u.fragment and unquote(u.fragment) not in docs[u.path].ids:
                    failures.append({'page': path, 'missingAnchor': href})
            elif u.scheme in ('http', 'https'):
                external.add(u._replace(fragment='').geturl())
            else:
                failures.append({'page': path, 'unsupportedHref': href})
        images.update(urljoin(origin, src) for src in d.images)
    with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
        for url, response in zip(sorted(images), pool.map(get, sorted(images))):
            status, body, mime, _ = response
            if status != 200 or not mime.startswith('image/') or not body:
                failures.append({'image': url, 'status': status, 'mime': mime})
        external_results = []
        for url, response in zip(sorted(external), pool.map(get, sorted(external))):
            status, _, _, final = response
            external_results.append({'url': url, 'status': status, 'final': final})
    result = {'pages': len(docs), 'uniqueInternalDestinations': len(internal), 'uniqueImageSources': len(images), 'contactActionLinks': len(actions), 'externalDestinations': len(external), 'failures': failures, 'externalResults': external_results, 'contactActionsNotExecuted': sorted(actions)}
    with open(args.output, 'w') as f:
        json.dump(result, f, ensure_ascii=False, indent=2); f.write('\n')
    print(json.dumps({k:v for k,v in result.items() if k not in ('externalResults','contactActionsNotExecuted')}, ensure_ascii=False, indent=2))
    print('External destinations requiring manual confirmation:', json.dumps([r for r in external_results if not 200 <= r['status'] < 400], ensure_ascii=False))
    raise SystemExit(bool(failures))
if __name__ == '__main__':
    main()
