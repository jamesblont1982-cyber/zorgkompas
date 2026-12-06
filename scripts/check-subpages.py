#!/usr/bin/env python3
"""Check current SSR responses and approved room wording on every subpage."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
import json
from pathlib import Path
import re
from urllib.request import Request, urlopen


class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.in_title = False
        self.in_main = False
        self.in_h1 = False
        self.title = ''
        self.description = ''
        self.h1 = []
        self.main = []
        self.h1_count = 0
        self.links = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'title':
            self.in_title = True
        if tag == 'meta' and attrs.get('name') == 'description':
            self.description = attrs.get('content', '')
        if tag == 'main':
            self.in_main = True
        if tag == 'h1':
            self.in_h1 = True
            self.h1_count += 1
        if tag == 'a':
            self.links.append(attrs.get('href', ''))

    def handle_endtag(self, tag):
        if tag == 'title':
            self.in_title = False
        if tag == 'main':
            self.in_main = False
        if tag == 'h1':
            self.in_h1 = False

    def handle_data(self, data):
        if self.in_title:
            self.title += data
        if self.in_main:
            self.main.append(data)
        if self.in_h1:
            self.h1.append(data)


def check(base, path, agent):
    with urlopen(Request(base + path, headers={'User-Agent': agent}), timeout=30) as response:
        html = response.read().decode('utf-8')
        status = response.status
    page = Page()
    page.feed(html)
    text = re.sub(r'\s+', ' ', ' '.join(page.main)).strip()
    errors = []
    if status != 200:
        errors.append('HTTP status not 200')
    if page.h1_count != 1:
        errors.append('Expected exactly one H1')
    if not page.title or not page.description or len(text) < 150:
        errors.append('Missing metadata or meaningful main content')
    if re.search(r'eigen kamers?\b|gedeelde slaapkamers?', text + ' ' + page.description, re.I):
        errors.append('Rejected bedroom claim')
    public_copy = ' '.join([text, page.title, page.description])
    unconfirmed_copy = re.sub(r'(?:een )?eigen badkamer en toilet', '', public_copy, flags=re.I)
    if re.search(r'maximaal 6 jongeren|3 (?:eigen |zelfstandige )?studio[’\']?s|eigen keuken|gedeelde (?:badkamer|keuken|woonkamer)|eigen badkamer|badkamer met douche', unconfirmed_copy, re.I):
        errors.append('Rejected outdated capacity or unconfirmed facility claim')
    if re.search(r'wakende nachtdienst|begeleiding op afroep|oproepsysteem', public_copy, re.I):
        errors.append('Rejected unconfirmed night-care claim')
    if path == '/24-uursbegeleiding':
        for value in ['De Linde', 'Babberich', '6 kamers', '3 kamers op de begane grond', '3 studio’s op de eerste verdieping', 'De Eik', 'Arnhem', '3 kamers', '1 zelfstandige studio met een eigen badkamer en toilet', '12 tot 23 jaar', 'slaapdienst', 'mentor of persoonlijk begeleider', 'in overleg', 'eigen zorgplan']:
            if value not in text:
                errors.append('Missing approved fact: ' + value)
        for value in ['12 tot 23 jaar', 'Babberich of Arnhem', 'slaapdienst']:
            if value not in page.description:
                errors.append('Missing approved metadata fact: ' + value)
        for value in ['/locaties/de-linde', '/locaties/de-eik']:
            if value not in page.links:
                errors.append('Missing location detail link: ' + value)
    location_facts = {
        '/locaties/de-linde': ['De Linde', 'Babberich', '6 kamers', '3 kamers op de begane grond', '3 studio’s op de eerste verdieping'],
        '/locaties/de-eik': ['De Eik', 'Arnhem', '3 kamers in totaal', '1 zelfstandige studio met een eigen badkamer en toilet', 'inclusief de zelfstandige studio'],
        '/wonen-en-studios': ['De Linde', 'Babberich', '6 kamers', 'De Eik', 'Arnhem', '3 kamers in totaal', '1 zelfstandige studio met een eigen badkamer en toilet', 'Bespreek vooraf welke begeleiding'],
    }
    for value in location_facts.get(path, []):
        if value not in text:
            errors.append('Missing location fact: ' + value)
    if path == '/wonen-en-studios' and re.search(r'slaapdienst|nachtdienst|badkamer|douche|keuken', unconfirmed_copy, re.I):
        errors.append('Unconfirmed studio facility or night-care arrangement')
    if path == '/werken-bij':
        for value in ['Gedragswetenschapper', 'Jeugdwerker C', 'SKJ', 'MBO', 'HBO']:
            if value not in text:
                errors.append('Missing recruitment copy: ' + value)
    for value in ['https://wa.me/31614262385', 'mailto:info@zorgkompasgroep.nl']:
        if value not in page.links:
            errors.append('Missing contact link: ' + value)
    return {'path': path, 'agent': agent, 'status': status, 'h1': ''.join(page.h1), 'title': page.title, 'description': page.description, 'errors': errors}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--base', required=True)
    args = parser.parse_args()
    root = Path(__file__).resolve().parents[1]
    public_paths = [r['path'] for r in json.loads((root / 'client/public/manus-routes.json').read_text())['routes']]
    if len(public_paths) != 20 or len(set(public_paths)) != 20 or not {'/', '/locaties/de-linde', '/locaties/de-eik'}.issubset(public_paths):
        raise SystemExit('Expected 20 unique public routes including home and both location detail pages')
    paths = [path for path in public_paths if path != '/']
    tasks = [(path, 'Mozilla/5.0') for path in public_paths] + [
        (path, 'Googlebot') for path in ['/', '/24-uursbegeleiding', '/locaties/de-linde', '/locaties/de-eik']
    ]
    with ThreadPoolExecutor(max_workers=4) as pool:
        results = list(pool.map(lambda item: check(args.base.rstrip('/'), *item), tasks))
    output = root / 'reports/subpagina-httpcontrole.json'
    output.write_text(json.dumps(results, ensure_ascii=False, indent=2) + '\n')
    failures = [result for result in results if result['errors']]
    print(f'{len(paths)} subpages, {len(results)} responses, {len(failures)} failures; {output}')
    for result in failures:
        print(result['path'], result['errors'])
    raise SystemExit(bool(failures))


if __name__ == '__main__':
    main()
