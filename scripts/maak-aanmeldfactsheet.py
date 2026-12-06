#!/usr/bin/env python3
"""Maak een bewerkbare ODT en getagde PDF van precies twee A4-pagina's.

Afgeleid van de gecontroleerde lokale maak_proefdocument.py (documentproef).
Gebruik: PYTHONDONTWRITEBYTECODE=1 /usr/bin/python3 scripts/maak-aanmeldfactsheet.py
Optioneel: --out /absoluut/pad/buiten/project --source /pad/naar/client

Vereist aanwezige LibreOffice/UNO, FontTools/Brotli, Pillow, ReportLab,
pypdf, Fontconfig, Poppler en ZBar. Geen netwerk, API's of installatie.
Alle uitvoer, tijdelijke bestanden en profielen blijven onder --out.
De generator weigert uitvoer binnen het project; publicatie gebeurt apart.
"""
from pathlib import Path
import argparse
import collections
import ctypes
import ctypes.util
import hashlib
import importlib.metadata
import json
import os
import re
import shutil
import subprocess
import sys
import time
import zipfile
from xml.etree import ElementTree as ET
from xml.sax.saxutils import escape

PROJECT = Path(__file__).resolve().parents[1]
OUT = Path('/home/ubuntu/zorgkompas-functies/factsheet')
SOURCE = PROJECT / 'client'
URL = 'https://www.zorgkompasgroep.nl/aanmelden'
NAME = 'zorgkompas-aanmeldfactsheet'
VERSION = 'Versie 1 · 5 december 2026'
LINDE_FACT = '6 kamers in totaal: 3 kamers beneden en 3 studio’s boven.'
EIK_FACT = '3 kamers in totaal, waaronder 1 zelfstandige studio met een eigen badkamer en toilet.'
NS = {
 'office':'urn:oasis:names:tc:opendocument:xmlns:office:1.0',
 'style':'urn:oasis:names:tc:opendocument:xmlns:style:1.0',
 'text':'urn:oasis:names:tc:opendocument:xmlns:text:1.0',
 'draw':'urn:oasis:names:tc:opendocument:xmlns:drawing:1.0',
 'fo':'urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0',
 'svg':'urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0',
 'xlink':'http://www.w3.org/1999/xlink', 'dc':'http://purl.org/dc/elements/1.1/',
 'meta':'urn:oasis:names:tc:opendocument:xmlns:meta:1.0',
 'config':'urn:oasis:names:tc:opendocument:xmlns:config:1.0',
 'manifest':'urn:oasis:names:tc:opendocument:xmlns:manifest:1.0',
 'table':'urn:oasis:names:tc:opendocument:xmlns:table:1.0',
}
DECL = ' '.join(f'xmlns:{k}="{v}"' for k,v in NS.items())
STEPS = [
 ('1. Neem contact op','Bel of mail ons voor een eerste verkenning. Ook jongeren en ouders kunnen zelf een vraag stellen.'),
 ('2. Samen verkennen','We bespreken de hulpvraag en wie betrokken is. Zo wordt duidelijk of er een passende route is.'),
 ('3. Vervolg afspreken','We stemmen af welke informatie nodig is en hoe die veilig gedeeld kan worden. Daarna bespreken we de volgende stap.'),
]


def write(name, data):
 p = OUT / name
 p.parent.mkdir(parents=True, exist_ok=True)
 if isinstance(data, bytes): p.write_bytes(data)
 else: p.write_text(data, encoding='utf-8')
 return p


def local_env():
 env = os.environ.copy()
 for name in ('home','tmp','cache','config','data','runtime','fontconfig-cache'):
  (OUT / 'profielen' / name).mkdir(parents=True, exist_ok=True)
 env.update({'HOME':str(OUT/'profielen/home'), 'TMPDIR':str(OUT/'profielen/tmp'),
  'XDG_CACHE_HOME':str(OUT/'profielen/cache'), 'XDG_CONFIG_HOME':str(OUT/'profielen/config'),
  'XDG_DATA_HOME':str(OUT/'profielen/data'), 'XDG_RUNTIME_DIR':str(OUT/'profielen/runtime'),
  'FONTCONFIG_FILE':str(OUT/'fonts.conf'), 'FONTCONFIG_PATH':str(OUT),
  'PYTHONDONTWRITEBYTECODE':'1', 'SAL_USE_VCLPLUGIN':'svp'})
 os.chmod(OUT/'profielen/runtime', 0o700)
 return env


def prepare_fonts():
 from fontTools.ttLib import TTFont
 from fontTools.varLib.instancer import instantiateVariableFont
 (OUT/'fonts').mkdir(exist_ok=True)
 (OUT/'licenties').mkdir(exist_ok=True)
 for family, src, weight, sub in [('Inter','inter-latin.woff2',400,'Regular'),
  ('Inter','inter-latin.woff2',600,'SemiBold'), ('Plus Jakarta Sans','plus-jakarta-sans-latin.woff2',700,'Bold')]:
  f = TTFont(SOURCE/'public/fonts'/src)
  axes = {a.axisTag:(weight if a.axisTag=='wght' else a.defaultValue) for a in f['fvar'].axes}
  f = instantiateVariableFont(f, axes, inplace=True)
  ps = family.replace(' ','')+'-'+sub
  for name_id, value in {1:family,2:sub,3:ps+';local-static',4:family+' '+sub,6:ps,16:family,17:sub}.items():
   for platform, encoding, language in ((3,1,0x409),(1,0,0)):
    f['name'].setName(value,name_id,platform,encoding,language)
  f.flavor = None
  f.save(OUT/'fonts'/(ps+'.ttf'))
 for n in ('inter-OFL.txt','plusjakartasans-OFL.txt'):
  shutil.copy2(SOURCE/'public/fonts'/n,OUT/'licenties'/n)
 write('fonts.conf',f'''<?xml version="1.0"?>
<!DOCTYPE fontconfig SYSTEM "urn:fontconfig:fonts.dtd">
<fontconfig><dir>{escape(str(OUT))}/fonts</dir><cachedir>{escape(str(OUT))}/profielen/fontconfig-cache</cachedir>
<alias><family>sans-serif</family><prefer><family>Inter</family></prefer></alias></fontconfig>
''')


def prepare_qr():
 from reportlab.graphics.barcode.qrencoder import QRCode, QRErrorCorrectLevel
 from PIL import Image, ImageDraw
 q = QRCode(None,QRErrorCorrectLevel.M)
 q.addData(URL); q.make()
 modules = q.getModuleCount(); unit = 16; quiet = 4
 im = Image.new('RGB',((modules+2*quiet)*unit,)*2,'white'); d = ImageDraw.Draw(im)
 for y,row in enumerate(q.modules):
  for x,dark in enumerate(row):
   if dark: d.rectangle(((x+quiet)*unit,(y+quiet)*unit,(x+quiet+1)*unit-1,(y+quiet+1)*unit-1),fill='black')
 (OUT/'assets').mkdir(exist_ok=True)
 im.save(OUT/'assets/qr-aanmelden.png')
 shutil.copy2(SOURCE/'public/official/zorgkompas-groep-logo.jpg',OUT/'assets/zorgkompas-groep-logo.jpg')
 return {'url':URL,'bibliotheek':'ReportLab QRCode','correctieniveau':'M','modules':modules,
         'stille_rand_modules':quiet,'afbeelding_px':im.width,'afdrukformaat_mm':32,'statisch':True}


def font_faces(embed=False):
 specs = [('Inter','Inter-Regular.ttf','normal'),('InterSemiBold','Inter-SemiBold.ttf','600'),
          ('PlusJakarta','PlusJakartaSans-Bold.ttf','bold')]
 out = []
 for name,file,weight in specs:
  family = 'Plus Jakarta Sans' if name=='PlusJakarta' else 'Inter'
  child = (f'<svg:font-face-src><svg:font-face-uri xlink:href="Fonts/{file}" xlink:type="simple">'
   '<svg:font-face-format svg:string="truetype"/></svg:font-face-uri></svg:font-face-src>') if embed else ''
  out.append(f'<style:font-face style:name="{name}" svg:font-family="\'{family}\'" style:font-family-generic="swiss" style:font-pitch="variable" svg:font-weight="{weight}">{child}</style:font-face>')
 return '<office:font-face-decls>'+''.join(out)+'</office:font-face-decls>'


def p(text,style='Body',label=None):
 content = escape(text)
 if label: content = f'<text:span text:style-name="Strong">{escape(label)}</text:span> '+content
 return f'<text:p text:style-name="{style}">{content}</text:p>'


def h(text,level=2,style=None):
 return f'<text:h text:style-name="{style or "H"+str(level)}" text:outline-level="{level}">{escape(text)}</text:h>'


def image(name,file,width,height,title,desc):
 return ('<text:p text:style-name="Image"><draw:frame draw:style-name="Graphic" '
  f'draw:name="{name}" text:anchor-type="as-char" svg:width="{width}mm" svg:height="{height}mm">'
  f'<draw:image xlink:href="Pictures/{file}" xlink:type="simple" xlink:show="embed" xlink:actuate="onLoad"/>'
  f'<svg:title>{escape(title)}</svg:title><svg:desc>{escape(desc)}</svg:desc></draw:frame></text:p>')


def build_odt():
 sources = {n:(SOURCE/'src/content'/n).read_text() for n in ('site.ts','locations.ts','contact.ts')}
 site = sources['site.ts']; locations = sources['locations.ts']; contact = sources['contact.ts']
 # Bronbewaking: veranderde essentiële bronzinnen vragen expliciete redactionele controle.
 # De al herschreven sitebron gebruikt enkele inhoudelijk equivalente formuleringen.
 # De bestaande publieke factsheet blijft redactioneel ongewijzigd, behalve De Linde.
 for alternatives in [
  ('Begeleiding bij wonen en in je eigen omgeving. Samen kijken we wat past.',
   'Zorgkompas biedt twee vormen van begeleiding voor jongeren van 12 tot 23 jaar: wonen met 24-uursbegeleiding en ambulante begeleiding in de eigen omgeving.'),
  ('Iedere jongere verdient het om zich gezien en veilig te voelen.',
   'Vanuit Gentle Teaching bouwen we aan een relatie waarin een jongere zich veilig, geaccepteerd en verbonden kan voelen.'),
  ('Jeugdhulp vanuit de Jeugdwet stopt meestal bij 18 jaar.', 'Jeugdhulp stopt meestal bij 18 jaar.'),
  ('Verlengde jeugdhulp is onder voorwaarden mogelijk tot maximaal 23 jaar.',
   'Verlenging tot maximaal 23 jaar kan alleen onder voorwaarden en gebeurt niet automatisch.'),
  ('’s Nachts is er een slaapdienst aanwezig.', '’s Nachts is er een slaapdienst aanwezig; dit is geen voortdurend wakkere nachtdienst.')]:
  assert any(t in site for t in alternatives), f'Brontekst gewijzigd of niet gevonden: {alternatives}'
 for t in ['Een betrouwbare relatie is de basis voor ontwikkeling.', *[v for pair in STEPS for v in pair]]:
  assert t in site, f'Brontekst gewijzigd of niet gevonden: {t}'
 linde_match = re.search(r'id: "de-linde",(.*?)id: "de-eik",', locations, re.S)
 assert linde_match, 'Locatiebron De Linde niet gevonden'
 linde_source = linde_match.group(1)
 assert re.search(r'\broomCount:\s*6\b', linde_source), 'De Linde: 6 kamers in totaal vereist'
 assert re.search(r'\bstudioCount:\s*3\b', linde_source), 'De Linde: 3 studio’s binnen het totaal vereist'
 assert '6 kamers in totaal' in linde_source, 'De Linde: verzamelgetal ontbreekt in locatiebron'
 assert re.search(r'3 kamers (?:op de begane grond|beneden)', linde_source), 'De Linde: 3 kamers beneden vereist'
 assert re.search(r'3 studio[’\x27]s (?:op de eerste verdieping|boven)', linde_source), 'De Linde: 3 studio’s boven vereist'
 assert '3 kamers in Arnhem, waaronder 1 zelfstandige studio met een eigen badkamer en toilet.' in locations, 'Locatiebron De Eik gewijzigd'
 assert 'Eerste contact is nog geen formele aanmelding of toezegging van een plek.' in contact
 assert 'Deel geen dossier, BSN of medische informatie via gewone e-mail of WhatsApp.' in contact
 assert '+31 6 14262385' in site and 'info@zorgkompasgroep.nl' in site
 b = [image('Officieel volledig logo','zorgkompas-groep-logo.jpg',39,39*549/982,
  'Zorgkompas Groep','Officieel volledig logo van Zorgkompas Groep, met beeldmerk en volledige naam.'),
  p('ZORG MET RICHTING · 12 TOT 23 JAAR','Eyebrow'), h('Aanmeldfactsheet',1),
  p('Begeleiding bij wonen en in je eigen omgeving. Samen kijken we wat past.','Lead'),
  h('Voor wie?'),
  p('Voor jongeren van 12 tot 23 jaar die tijdelijk niet thuis kunnen wonen of steun nodig hebben in het dagelijks leven. Samen onderzoeken we of de begeleiding past.'),
  p('Jeugdhulp stopt meestal bij 18 jaar. Verlengde jeugdhulp kan alleen onder voorwaarden tot maximaal 23 jaar; dit gaat niet automatisch. Stem tijdig met gemeente of verwijzer af welke route en financiering passen.','Note', 'Vanaf 18 jaar.'),
  h('Onze visie en missie'),
  p('Iedere jongere verdient het om zich gezien en veilig te voelen. Een betrouwbare relatie is de basis voor ontwikkeling.','Body','Visie.'),
  p('Met persoonlijke begeleiding bij wonen en het dagelijks leven werken we aan haalbare stappen naar zelfstandigheid, passend bij wat de jongere kan en nodig heeft.','Body','Missie.'),
  h('Zo begeleiden we'),
  p('Gentle Teaching betekent respectvol begeleiden en veiligheid bieden. Vanuit presentie luisteren we aandachtig en sluiten we aan bij het dagelijks leven.','Body','Relatie centraal.'),
  p('Met vaste begeleiders oefen je in kleine stappen, met ruimte voor eigen keuzes. Samen kijken we wat lukt en welke steun nodig blijft.','Body','Groei en ontwikkeling.'),
  p('Wonen in Babberich of Arnhem. Overdag ondersteunen begeleiders je bij het dagelijks leven en je doelen; ’s nachts is er een slaapdienst aanwezig. Bespreek vooraf of deze ondersteuning past.','Body','24-uursbegeleiding.'),
  p('Steun thuis of in de wijk bij structuur, overzicht en zelfstandigheid. Doelen, frequentie en mogelijkheden in jouw woonplaats stemmen we samen af.','Body','Ambulante begeleiding.'),
  h('Onze woonlocaties'),
  p(LINDE_FACT,'Body','De Linde · Babberich.'),
  p(EIK_FACT,'Body','De Eik · Arnhem.'),
  p('Aantallen zeggen niets over actuele beschikbaarheid. Woonruimte en benodigde begeleiding moeten allebei passen.','Small'),
  p('CONTACT & AANMELDEN','EyebrowPage2'), h('Eerst samen verkennen',1),
  p('Eerste contact is vrijblijvend: nog geen formele aanmelding of toezegging van een plek.','Lead'),
  h('De drie aanmeldstappen')]
 for title,body in STEPS: b.extend([h(title,3),p(body)])
 b.extend([
  h('Wat stemmen we samen af?'),
  p('Leeftijd en woonplaats; wonen of begeleiding; de hulpvraag op hoofdlijnen, gewenste vervolgstap en benodigde ondersteuning.','Body','De vraag.'),
  p('Wie al betrokken zijn; wie aanspreekpunt is, mag beslissen en welke informatie gedeeld mag worden.','Body','De betrokkenen.'),
  p('Welke gemeente of verwijzer betrokken is; welke verwijzing, beschikking of afspraak eventueel nodig is; wie betaalt en of Zorgkompas binnen die route zorg kan leveren.','Body','Route en financiering.'),
  p('Welke informatie nodig is, aandachtspunten voor veiligheid en daginvulling, en via welk veilig kanaal gevoelige informatie wordt gedeeld.','Body','Zorgvuldig delen.'),
  p('Gespreksleidraad, geen verplichte stukkenlijst. Een eerste vraag kan ook zonder verwijzing.','Small'),
  p('Vóór de start: stem passendheid, beschikbaarheid, eventuele verwijzing of beschikking en financiering af. Een gesprek geeft geen garantie op plaatsing, startdatum of vergoeding.','Note'),
  h('Houd het eerste bericht kort'),
  p('Stuur geen BSN, diagnoses, medicatiegegevens of dossier via gewone e-mail of WhatsApp. Deel alleen wat nodig is voor de eerste verkenning; spreek eerst een veilige route af.','Body'),
  h('Contact en actuele aanmeldinformatie'),
  '<table:table table:name="Contact en QR" table:style-name="ContactTable"><table:table-column table:style-name="ContactLeft"/><table:table-column table:style-name="ContactRight"/><table:table-row><table:table-cell table:style-name="ContactCell" office:value-type="string">',
  '<text:p text:style-name="Contact"><text:a xlink:type="simple" xlink:href="tel:+31614262385">+31 6 14262385</text:a></text:p>',
  '<text:p text:style-name="Contact"><text:a xlink:type="simple" xlink:href="mailto:info@zorgkompasgroep.nl">info@zorgkompasgroep.nl</text:a></text:p>',
  p('Scan de QR of bekijk de aanmeldinformatie:','Body'),
  '<text:p text:style-name="URL"><text:a xlink:type="simple" xlink:href="'+URL+'">'+URL+'</text:a></text:p>',
  '</table:table-cell><table:table-cell table:style-name="ContactCell" office:value-type="string">',
  image('QR naar aanmelden','qr-aanmelden.png',32,32,'QR-code naar aanmelden',f'Statische QR-code naar {URL}. Dezelfde link staat ook uitgeschreven.'),
  '</table:table-cell></table:table-row></table:table>',
  '<text:p text:style-name="End"/>',
 ])
 styles = f'''<?xml version="1.0" encoding="UTF-8"?>
<office:document-styles {DECL} office:version="1.3">{font_faces(True)}
<office:styles>
<style:default-style style:family="paragraph"><style:paragraph-properties fo:line-height="122%" fo:orphans="2" fo:widows="2"/><style:text-properties style:font-name="Inter" fo:font-size="11pt" fo:color="#123b63" fo:language="nl" fo:country="NL"/></style:default-style>
<style:style style:name="Body" style:family="paragraph"><style:paragraph-properties fo:margin-top="0mm" fo:margin-bottom="1.5mm"/></style:style>
<style:style style:name="Strong" style:family="text"><style:text-properties style:font-name="InterSemiBold" fo:font-weight="600"/></style:style>
<style:style style:name="Lead" style:family="paragraph" style:parent-style-name="Body"><style:paragraph-properties fo:margin-bottom="3mm"/><style:text-properties fo:font-size="11.5pt"/></style:style>
<style:style style:name="H1" style:display-name="Kop 1" style:family="paragraph" style:default-outline-level="1" style:next-style-name="Body"><style:paragraph-properties fo:margin-top="1mm" fo:margin-bottom="2.8mm" fo:keep-with-next="always" fo:line-height="113%"/><style:text-properties style:font-name="PlusJakarta" fo:font-size="25pt" fo:font-weight="bold"/></style:style>
<style:style style:name="H2" style:display-name="Kop 2" style:family="paragraph" style:default-outline-level="2" style:next-style-name="Body"><style:paragraph-properties fo:margin-top="2.5mm" fo:margin-bottom="1.6mm" fo:keep-with-next="always" fo:line-height="118%"/><style:text-properties style:font-name="PlusJakarta" fo:font-size="13pt" fo:font-weight="bold"/></style:style>
<style:style style:name="H3" style:display-name="Kop 3" style:family="paragraph" style:default-outline-level="3" style:next-style-name="Body"><style:paragraph-properties fo:margin-top="1.8mm" fo:margin-bottom="0.6mm" fo:keep-with-next="always" fo:line-height="122%"/><style:text-properties style:font-name="InterSemiBold" fo:font-size="11.2pt" fo:font-weight="600"/></style:style>
<style:style style:name="Eyebrow" style:family="paragraph"><style:paragraph-properties fo:border-top="0.8pt solid #26b6ae" fo:padding-top="2.5mm" fo:margin-bottom="1.8mm" fo:keep-with-next="always"/><style:text-properties style:font-name="InterSemiBold" fo:font-size="8.5pt" fo:font-weight="600" fo:letter-spacing="0.3pt"/></style:style>
<style:style style:name="EyebrowPage2" style:family="paragraph" style:parent-style-name="Eyebrow"><style:paragraph-properties fo:break-before="page"/></style:style>
<style:style style:name="Note" style:family="paragraph" style:parent-style-name="Body"><style:paragraph-properties fo:background-color="#eff7f5" fo:padding="2mm" fo:border-left="1mm solid #26b6ae" fo:margin-top="1mm" fo:margin-bottom="2.5mm"/><style:text-properties fo:font-size="10.5pt"/></style:style>
<style:style style:name="Small" style:family="paragraph" style:parent-style-name="Body"><style:text-properties fo:font-size="10pt"/></style:style>
<style:style style:name="Image" style:family="paragraph"><style:paragraph-properties fo:margin-bottom="1.6mm" fo:margin-top="0mm" fo:line-height="100%"/></style:style>
<style:style style:name="Contact" style:family="paragraph" style:parent-style-name="Body"><style:paragraph-properties fo:keep-with-next="always" fo:margin-bottom="1mm"/><style:text-properties style:font-name="InterSemiBold" fo:font-size="11pt" fo:font-weight="600"/></style:style>
<style:style style:name="URL" style:family="paragraph" style:parent-style-name="Body"><style:text-properties fo:font-size="10pt"/></style:style>
<style:style style:name="Footer" style:family="paragraph"><style:paragraph-properties fo:border-top="0.35pt solid #26b6ae" fo:padding-top="2mm" fo:margin-top="0mm"/><style:text-properties fo:font-size="8pt"/></style:style>
<style:style style:name="End" style:family="paragraph"><style:paragraph-properties fo:margin-top="0mm" fo:margin-bottom="0mm" fo:line-height="1pt"/><style:text-properties fo:font-size="1pt"/></style:style>
<style:style style:name="Graphic" style:family="graphic"><style:graphic-properties style:vertical-pos="top" style:vertical-rel="baseline" fo:padding="0mm" fo:border="none"/></style:style>
<text:outline-style style:name="Outline"><text:outline-level-style text:level="1" style:num-format=""/><text:outline-level-style text:level="2" style:num-format=""/><text:outline-level-style text:level="3" style:num-format=""/></text:outline-style>
</office:styles>
<office:automatic-styles><style:page-layout style:name="A4"><style:page-layout-properties fo:page-width="210mm" fo:page-height="297mm" style:print-orientation="portrait" fo:margin-top="13mm" fo:margin-bottom="13mm" fo:margin-left="16mm" fo:margin-right="16mm"/>
<style:footer-style><style:header-footer-properties fo:min-height="6mm" fo:margin-top="4mm"/></style:footer-style></style:page-layout></office:automatic-styles>
<office:master-styles><style:master-page style:name="Standard" style:page-layout-name="A4"><style:footer><text:p text:style-name="Footer">Zorgkompas Groep · {VERSION}  |  <text:page-number text:select-page="current">1</text:page-number> / 2</text:p></style:footer></style:master-page></office:master-styles>
</office:document-styles>'''
 table_styles = '''<style:style style:name="ContactTable" style:family="table"><style:table-properties style:width="178mm" table:align="left"/></style:style>
<style:style style:name="ContactLeft" style:family="table-column"><style:table-column-properties style:column-width="141mm"/></style:style>
<style:style style:name="ContactRight" style:family="table-column"><style:table-column-properties style:column-width="37mm"/></style:style>
<style:style style:name="ContactCell" style:family="table-cell"><style:table-cell-properties fo:padding="0mm" fo:border="none" style:vertical-align="top"/></style:style>'''
 content = f'''<?xml version="1.0" encoding="UTF-8"?><office:document-content {DECL} office:version="1.3">{font_faces()}<office:automatic-styles>{table_styles}</office:automatic-styles><office:body><office:text>{''.join(b)}</office:text></office:body></office:document-content>'''
 meta = f'''<?xml version="1.0" encoding="UTF-8"?><office:document-meta {DECL} office:version="1.3"><office:meta><dc:title>Aanmeldfactsheet | Zorgkompas Groep</dc:title><dc:subject>Begeleiding, woonlocaties en eerste contact</dc:subject><dc:description>Aanmeldfactsheet voor jongeren, ouders, naasten, verwijzers en gemeenten. {VERSION}.</dc:description><dc:language>nl-NL</dc:language><meta:initial-creator>Zorgkompas Groep</meta:initial-creator></office:meta></office:document-meta>'''
 settings = f'''<?xml version="1.0" encoding="UTF-8"?><office:document-settings {DECL} office:version="1.3"><office:settings><config:config-item-set config:name="ooo:configuration-settings"><config:config-item config:name="EmbedFonts" config:type="boolean">true</config:config-item><config:config-item config:name="EmbedOnlyUsedFonts" config:type="boolean">true</config:config-item></config:config-item-set></office:settings></office:document-settings>'''
 entries = {'content.xml':content.encode(),'styles.xml':styles.encode(),'meta.xml':meta.encode(),'settings.xml':settings.encode(),
  'Pictures/zorgkompas-groep-logo.jpg':(OUT/'assets/zorgkompas-groep-logo.jpg').read_bytes(),
  'Pictures/qr-aanmelden.png':(OUT/'assets/qr-aanmelden.png').read_bytes()}
 for f in (OUT/'fonts').glob('*.ttf'): entries['Fonts/'+f.name] = f.read_bytes()
 manifests = ['<manifest:file-entry manifest:full-path="/" manifest:version="1.3" manifest:media-type="application/vnd.oasis.opendocument.text"/>']
 for file in entries:
  mime = ('text/xml' if file.endswith('.xml') else 'image/jpeg' if file.endswith('.jpg') else 'image/png' if file.endswith('.png') else 'application/x-font-ttf')
  manifests.append(f'<manifest:file-entry manifest:full-path="{file}" manifest:media-type="{mime}"/>')
 entries['META-INF/manifest.xml'] = (f'<?xml version="1.0" encoding="UTF-8"?><manifest:manifest {DECL} manifest:version="1.3">'+''.join(manifests)+'</manifest:manifest>').encode()
 for file,data in entries.items():
  if file.endswith('.xml'): ET.fromstring(data)
 with zipfile.ZipFile(OUT/(NAME+'.odt'),'w') as z:
  z.writestr('mimetype','application/vnd.oasis.opendocument.text',compress_type=zipfile.ZIP_STORED)
  for file,data in entries.items(): z.writestr(file,data,compress_type=zipfile.ZIP_DEFLATED)
 hashes = {n:hashlib.sha256(s.encode()).hexdigest() for n,s in sources.items()}
 hashes['logo_jpg'] = hashlib.sha256((SOURCE/'public/official/zorgkompas-groep-logo.jpg').read_bytes()).hexdigest()
 return hashes


def export_with_libreoffice(env):
 import uno
 from com.sun.star.beans import PropertyValue
 from com.sun.star.lang import Locale
 def prop(name,value):
  p = PropertyValue(); p.Name=name; p.Value=value; return p
 pipe = 'zorgkompas_factsheet_'+str(os.getpid())
 profile = OUT/'profielen/libreoffice'
 args = ['/usr/bin/libreoffice','-env:UserInstallation='+profile.as_uri(),'--headless','--norestore','--nodefault','--nofirststartwizard',
  '--accept=pipe,name='+pipe+';urp;StarOffice.ServiceManager']
 log = open(OUT/'libreoffice.log','w',encoding='utf-8')
 proc = subprocess.Popen(args,env=env,cwd=OUT,stdout=log,stderr=subprocess.STDOUT)
 desktop = None; doc = None
 try:
  local = uno.getComponentContext(); resolver = local.ServiceManager.createInstanceWithContext('com.sun.star.bridge.UnoUrlResolver',local)
  deadline = time.monotonic()+45
  while True:
   try: ctx=resolver.resolve('uno:pipe,name='+pipe+';urp;StarOffice.ComponentContext'); break
   except Exception:
    if proc.poll() is not None: raise RuntimeError('LibreOffice stopte; zie libreoffice.log')
    if time.monotonic()>deadline: raise TimeoutError('Geen lokale LibreOffice-pipe na 45 seconden')
    time.sleep(.3)
  desktop = ctx.ServiceManager.createInstanceWithContext('com.sun.star.frame.Desktop',ctx)
  doc = desktop.loadComponentFromURL((OUT/(NAME+'.odt')).as_uri(),'_blank',0,(prop('Hidden',True),prop('ReadOnly',False),prop('UpdateDocMode',0),prop('MacroExecutionMode',4)))
  assert doc and doc.supportsService('com.sun.star.text.TextDocument')
  before = doc.Text.String; c=doc.Text.createTextCursor(); c.gotoEnd(False)
  marker = ' [LOKALE BEWERKPROEF]'; c.setString(marker)
  assert doc.Text.String.endswith(marker)
  c.gotoEnd(False); assert c.goLeft(len(marker),True); c.setString('')
  assert doc.Text.String==before
  doc.CharLocale = Locale('nl','NL','')
  config = doc.createInstance('com.sun.star.document.Settings')
  for key in ('EmbedFonts','EmbedOnlyUsedFonts','EmbedLatinScriptFonts'):
   if config.PropertySetInfo.hasPropertyByName(key): config.setPropertyValue(key,True)
  doc.store()
  vc=doc.CurrentController.getViewCursor(); vc.jumpToLastPage(); pages=vc.getPage()
  pdf_props = (prop('UseTaggedPDF',True),prop('ExportBookmarks',True),prop('ExportNotes',False),prop('UseLosslessCompression',True),prop('ReduceImageResolution',False),prop('DisplayPDFDocumentTitle',True),prop('ExportFormFields',False),prop('SelectPdfVersion',0))
  doc.storeToURL((OUT/(NAME+'.pdf')).as_uri(),(prop('FilterName','writer_pdf_Export'),prop('FilterData',pdf_props),prop('Overwrite',True)))
  print('LibreOffice-pagina-aantal:',pages,flush=True)
  assert pages==2, f'ODT heeft {pages} pagina’s, verwacht 2; diagnose-PDF is opgeslagen'
  return {'versie':subprocess.check_output(['/usr/bin/libreoffice','--version'],env=env,text=True).strip(),
   'odt_paginas':pages,'bewerkproef_invoegen_teruglezen_verwijderen':True,'opgeslagen_via_LibreOffice':True,
   'verbinding':'alleen lokale UNO-pipe; geen TCP/netwerk','getagde_pdf_aangevraagd':True}
 finally:
  if doc:
   try: doc.close(True)
   except Exception: pass
  if desktop:
   try: desktop.terminate()
   except Exception: pass
  try: proc.wait(timeout=10)
  except subprocess.TimeoutExpired: proc.terminate(); proc.wait(timeout=5)
  log.close()


def decode_qr(path):
 from PIL import Image
 lib=ctypes.util.find_library('zbar')
 assert lib, 'ZBar ontbreekt; QR-controle niet uitgevoerd'
 z=ctypes.CDLL(lib); P=ctypes.c_void_p; I=ctypes.c_int; U=ctypes.c_uint; L=ctypes.c_ulong
 signatures={'zbar_image_scanner_create':([],P),'zbar_image_scanner_destroy':([P],None),
  'zbar_image_scanner_set_config':([P,I,I,I],I),'zbar_image_create':([],P),'zbar_image_destroy':([P],None),
  'zbar_image_set_format':([P,L],None),'zbar_image_set_size':([P,U,U],None),'zbar_image_set_data':([P,P,L,P],None),
  'zbar_scan_image':([P,P],I),'zbar_image_first_symbol':([P],P),'zbar_symbol_next':([P],P),
  'zbar_symbol_get_data':([P],P),'zbar_symbol_get_data_length':([P],U)}
 for name,(args,ret) in signatures.items():
  f=getattr(z,name); f.argtypes=args; f.restype=ret
 im=Image.open(path).convert('L'); data=im.tobytes(); buf=ctypes.create_string_buffer(data)
 scan=z.zbar_image_scanner_create(); img=z.zbar_image_create()
 try:
  z.zbar_image_scanner_set_config(scan,0,0,0); z.zbar_image_scanner_set_config(scan,64,0,1)
  z.zbar_image_set_format(img,int.from_bytes(b'Y800','little')); z.zbar_image_set_size(img,im.width,im.height)
  z.zbar_image_set_data(img,ctypes.cast(buf,P),len(data),None)
  z.zbar_scan_image(scan,img); symbol=z.zbar_image_first_symbol(img); values=[]
  while symbol:
   values.append(ctypes.string_at(z.zbar_symbol_get_data(symbol),z.zbar_symbol_get_data_length(symbol)).decode('utf-8'))
   symbol=z.zbar_symbol_next(symbol)
  assert URL in values, f'QR-doel niet gedecodeerd uit {path}'
  return {'bestand':str(path.relative_to(OUT)),'waarden':values,'juiste_url':True}
 finally: z.zbar_image_destroy(img); z.zbar_image_scanner_destroy(scan)


def copy_licenses():
 for distribution in ('reportlab','pypdf','fonttools','pillow','brotli'):
  d=importlib.metadata.distribution(distribution)
  for f in d.files or []:
   if '.dist-info/licenses/LICENSE' in str(f):
    shutil.copy2(d.locate_file(f),OUT/'licenties'/(distribution+'-'+Path(str(f)).name+'.txt'))
 for label,path in [('libreoffice','/usr/share/doc/libreoffice-core/copyright'),('poppler','/usr/share/doc/poppler-utils/copyright'),
  ('zbar','/usr/share/doc/libzbar0t64/copyright'),('fontconfig','/usr/share/doc/fontconfig/copyright')]:
  if Path(path).exists(): shutil.copy2(path,OUT/'licenties'/(label+'-copyright.txt'))
 write('licenties/herkomst.txt','''HERKOMST EN GEBRUIK
Tekst: site.ts, locations.ts en contact.ts uit de lokale Zorgkompas-website.
Logo: ongewijzigd public/official/zorgkompas-groep-logo.jpg; door opdrachtgever aangeleverde huisstijlbron. Geen open licentie verondersteld.
Geen externe foto's of betaalde beeldassets gebruikt. QR lokaal statisch gegenereerd.
Inter en Plus Jakarta Sans: SIL Open Font License 1.1, licenties bijgevoegd.
Bestaande variabele WOFF2-bestanden lokaal omgezet naar statische TTF; ingebed in ODT en gesubset in PDF.
ReportLab en pypdf: BSD-3-Clause. FontTools/Brotli: MIT. Pillow: MIT-CMU.
LibreOffice, Poppler, ZBar en Fontconfig: zie meegeleverde pakket-copyrightbestanden voor onderdelen.
Python-standaardbibliotheek: PSF-2.0.
Generator hergebruikt de gecontroleerde lokale documentproef-generator en controlebenadering.
''')


def validate(gen):
 from pypdf import PdfReader
 control=OUT/'controle'; control.mkdir(exist_ok=True)
 pdf=OUT/(NAME+'.pdf'); odt=OUT/(NAME+'.odt')
 info=subprocess.check_output(['/usr/bin/pdfinfo',str(pdf)],text=True)
 fonts=subprocess.check_output(['/usr/bin/pdffonts',str(pdf)],text=True)
 write('controle/pdfinfo.txt',info); write('controle/pdffonts.txt',fonts)
 for pth in control.glob('pagina-*.png'): pth.unlink()
 subprocess.run(['/usr/bin/pdftoppm','-png','-r','140',str(pdf),str(control/'pagina')],check=True,cwd=OUT)
 subprocess.run(['/usr/bin/pdftotext','-layout','-enc','UTF-8',str(pdf),str(control/'tekstextractie-layout.txt')],check=True,cwd=OUT)
 r=PdfReader(pdf); assert len(r.pages)==2
 texts=[' '.join(p.extract_text().split()) for p in r.pages]
 write('controle/tekstextractie.txt','\n\n'.join(f'PAGINA {i+1}\n{p.extract_text()}' for i,p in enumerate(r.pages))+'\n')
 sizes=[]
 for page in r.pages:
  w=float(page.mediabox.width)*25.4/72; ht=float(page.mediabox.height)*25.4/72
  assert abs(w-210)<.1 and abs(ht-297)<.1; sizes.append([round(w,3),round(ht,3)])
 for s in ('Aanmeldfactsheet','12 tot 23 jaar','Vanaf 18 jaar.','Onze visie en missie','Gentle Teaching','presentie','Relatie centraal.','Groei en ontwikkeling.','24-uursbegeleiding.','Ambulante begeleiding.','De Linde · Babberich.','De Eik · Arnhem.',LINDE_FACT,EIK_FACT):
  assert s in texts[0], f'Ontbreekt op pagina 1: {s}'
 linde_pdf = texts[0].split('De Linde · Babberich.',1)[1].split('De Eik · Arnhem.',1)[0].strip()
 assert linde_pdf == LINDE_FACT, 'De Linde: PDF-locatieparagraaf moet exact de geautoriseerde feiten bevatten'
 assert not any(t in linde_pdf.lower() for t in ('badkamer','keuken','sanitair','zelfstandig','toilet')), 'De Linde: geen voorzieningen of zelfstandigheid afleiden'
 assert 'De Eik · Arnhem. '+EIK_FACT in texts[0], 'De Eik: oorspronkelijke feiten ongewijzigd vereist'
 positions=[texts[1].index(t) for t,_ in STEPS]; assert positions==sorted(positions)
 assert all(t in texts[1] for _,t in STEPS)
 for s in ('woonplaats','gemeente of verwijzer','financiering','veilig kanaal','BSN, diagnoses, medicatiegegevens of dossier','gewone e-mail of WhatsApp','geen garantie op plaatsing','+31 6 14262385','info@zorgkompasgroep.nl',URL):
  assert s in texts[1], f'Ontbreekt op pagina 2: {s}'
 assert all(VERSION in t for t in texts)
 for forbidden in ('Proefdocument','TECHNISCHE VALIDATIE','STAP 3','[LOKALE BEWERKPROEF]','Dorpsstraat','Statenkwartier'):
  assert forbidden not in ' '.join(texts)
 root=r.trailer['/Root']; struct=root['/StructTreeRoot']; tags=collections.Counter(); alts=[]; headings=[]
 def walk(x):
  if isinstance(x,list):
   for v in x: walk(v)
   return
  if hasattr(x,'get_object'): x=x.get_object()
  if not hasattr(x,'get'): return
  role=str(x.get('/S',''))
  if role:
   tags[role]+=1
   if re.fullmatch('/H[1-6]',role): headings.append(int(role[-1]))
   if x.get('/Alt'): alts.append(str(x['/Alt']))
  if x.get('/K') is not None: walk(x['/K'])
 walk(struct)
 assert root.get('/Lang')=='nl-NL' and root['/MarkInfo']['/Marked']
 assert tags['/H1']==2 and tags['/H2']==8 and tags['/H3']==3
 assert len(alts)==2 and any(URL in t for t in alts)
 assert all(b<=a+1 for a,b in zip(headings,headings[1:]))
 fontrows=[]
 for line in fonts.splitlines()[2:]:
  cols=line.split()
  if cols: fontrows.append({'naam':cols[0],'ingebed':cols[-5]=='yes','subset':cols[-4]=='yes','unicode_map':cols[-3]=='yes'})
 assert len(fontrows)==3 and all(f['ingebed'] and f['unicode_map'] for f in fontrows)
 assert any('PlusJakarta' in f['naam'] for f in fontrows) and any('Inter-Regular' in f['naam'] for f in fontrows)
 with zipfile.ZipFile(odt) as z:
  assert z.testzip() is None and z.read('mimetype')==b'application/vnd.oasis.opendocument.text'
  c=ET.fromstring(z.read('content.xml')); s=ET.fromstring(z.read('styles.xml'))
  odt_heads=[{'niveau':int(x.get('{'+NS['text']+'}outline-level')),'tekst':''.join(x.itertext())} for x in c.findall('.//text:h',NS)]
  odt_fonts=[n for n in z.namelist() if n.startswith('Fonts/') and n.endswith('.ttf')]
  assert len(odt_heads)==13 and len(odt_fonts)==3
  assert len(c.findall('.//svg:desc',NS))==2
  odt_text=' '.join(''.join(c.itertext()).split())
  assert len(odt_text)>3500 and len(c.findall('.//text:p',NS))>=25
  assert all(t in odt_text for _,t in STEPS)
  odt_location_paragraphs = [' '.join(''.join(x.itertext()).split()) for x in c.findall('.//text:p',NS) if ''.join(x.itertext()).startswith(('De Linde · Babberich.','De Eik · Arnhem.'))]
  assert odt_location_paragraphs == ['De Linde · Babberich. '+LINDE_FACT,'De Eik · Arnhem. '+EIK_FACT], 'ODT-locatiefeiten wijken af'
 qr_source=decode_qr(OUT/'assets/qr-aanmelden.png'); qr_pdf=decode_qr(control/'pagina-2.png')
 links=[]
 for page in r.pages:
  for a in page.get('/Annots',[]):
   a=a.get_object(); action=a.get('/A',{})
   if action.get('/URI'): links.append(str(action['/URI']))
 assert URL in links and 'tel:+31614262385' in links and 'mailto:info@zorgkompasgroep.nl' in links
 for filename in ('site.ts','locations.ts','contact.ts'):
  assert hashlib.sha256((SOURCE/'src/content'/filename).read_bytes()).hexdigest()==gen['bron_sha256'][filename]
 assert hashlib.sha256((SOURCE/'public/official/zorgkompas-groep-logo.jpg').read_bytes()).hexdigest()==gen['bron_sha256']['logo_jpg']
 copy_licenses()
 result={'status':'lokale automatische controles geslaagd; afzonderlijke visuele inspectie van beide renders vereist',
  'versie':VERSION,'bestanden':{'pdf':str(pdf),'odt':str(odt),'renders':[str(control/'pagina-1.png'),str(control/'pagina-2.png')]},
  'checks':{'pagina_aantal_pdf':2,'pagina_aantal_odt_LibreOffice':gen['libreoffice']['odt_paginas'],'formaat_mm':sizes,
   'odt_echt_bewerkbaar_getest':gen['libreoffice']['bewerkproef_invoegen_teruglezen_verwijderen'],
   'odt_ingebedde_lettertypen':len(odt_fonts),'pdf_fonts':fontrows,'pdf_getagd':True,'taal':'nl-NL',
   'koppen':dict(tags),'kopniveaus_zonder_sprongen':True,'altteksten_logo_en_qr':alts,
   'klikbare_links':links,'qr_bron_png':qr_source,'qr_uit_gerenderde_pdf':qr_pdf,'bronhashes_ongewijzigd':True,
   'inhoud':'doelgroep, 18+, werkwijze, locaties, drie oorspronkelijke aanmeldstappen, afstemming, privacy, contact en voorbehouden gecontroleerd',
   'locatiefeiten_pdf_en_odt':{'de_linde':LINDE_FACT,'de_eik':EIK_FACT,'linde_geen_voorzieningen_of_zelfstandigheid_afgeleid':True}},
  'limieten':['Geen PDF/UA-certificering of onafhankelijke toegankelijkheidsaudit.','Geen echte telefoonscan of papieren afdrukproef; wel QR-decodering uit hele paginarender.','ODT getest in lokale LibreOffice; andere officepakketten niet getest.','Geen beschikbaarheid, financiering, aansluitingen of werking van externe diensten gegarandeerd.','Geen netwerkcontrole of publicatie: definitieve bestanden blijven buiten de publieke projectmap.'],
  'sha256':{p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in (pdf,odt)},
  'herhalen':f'PYTHONDONTWRITEBYTECODE=1 /usr/bin/python3 {Path(__file__).resolve()} --out {OUT}'}
 write('resultaten.json',json.dumps(result,ensure_ascii=False,indent=2)+'\n')
 write('controle/structuur.json',json.dumps({'tags':dict(tags),'odt_koppen':odt_heads,'pdf_altteksten':alts},ensure_ascii=False,indent=2)+'\n')
 return result


def main():
 global OUT, SOURCE
 parser=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawDescriptionHelpFormatter)
 parser.add_argument('--out',type=Path,default=OUT,help='Uitvoermap buiten de projectrepository')
 parser.add_argument('--source',type=Path,default=SOURCE,help='Clientmap met src/content en public')
 args=parser.parse_args(); OUT=args.out.expanduser().resolve(); SOURCE=args.source.expanduser().resolve()
 if OUT==PROJECT or PROJECT in OUT.parents:
  parser.error('--out moet buiten de projectrepository staan (ook niet in public)')
 OUT.mkdir(parents=True,exist_ok=True)
 env=local_env()
 os.environ.update({k:v for k,v in env.items() if k in ('TMPDIR','PYTHONDONTWRITEBYTECODE')})
 prepare_fonts(); qr=prepare_qr(); sources=build_odt()
 subprocess.run(['/usr/bin/fc-cache','-f',str(OUT/'fonts')],env=env,check=True,cwd=OUT)
 write('fontconfig-fonts.txt',subprocess.check_output(['/usr/bin/fc-list',':','family','style','file'],env=env,text=True))
 lo=export_with_libreoffice(env)
 gen={'qr':qr,'bron_sha256':sources,'libreoffice':lo,'generator':str(Path(__file__).resolve())}
 write('generatie.json',json.dumps(gen,ensure_ascii=False,indent=2)+'\n')
 result=validate(gen)
 print(json.dumps({'pdf':result['bestanden']['pdf'],'odt':result['bestanden']['odt'],'controles':str(OUT/'resultaten.json'),'pagina_aantal':2},ensure_ascii=False),flush=True)


if __name__=='__main__':
 main()
