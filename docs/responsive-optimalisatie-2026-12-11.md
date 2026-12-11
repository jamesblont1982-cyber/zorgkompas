# Responsive optimalisatie Zorgkompas Groep

11 december 2026

De responsive verbeteringen zijn daadwerkelijk geïmplementeerd en opgeslagen op `origin/main`. Mobiel gebruikt geselecteerde swipebare kaartreeksen, compacte locatie- en contactkaarten en inklapbare aanvullende uitleg. Tablet houdt eigen rasters en een aanraakvriendelijk menu. De bestaande huisstijl en inhoud zijn behouden.

Implementatiecommit: `5d1486d020b0b486503aec4626c6dd58bb554582` — **feat: optimaliseer Zorgkompas voor mobiel en tablet**. De bewijsbestanden en afgeronde TODO worden afzonderlijk opgeslagen. De nieuwe versie is beschikbaar in Preview; er is geen productiepublicatie gestart. Automatisch publiceren staat uit.

## Bewuste keuzes per onderdeel

| Onderdeel | Uitvoering |
|---|---|
| Vergelijkbare informatiekaarten | Geselecteerde kaartreeksen op onder meer doelgroep-, zorgaanbod-, werkwijze- en locatiepagina’s zijn op mobiel native horizontaal scrollbaar met scroll-snap. Zichtbare pijlen en bereikstatus maken de vervolgkaarten herkenbaar. |
| Tablet | Geselecteerde kaartreeksen worden weer tweekolomsrasters. Welkomstblokken, contactkaarten, stappen en hulpmiddelen krijgen eigen verhoudingen. Het menu blijft tot en met 1180 px een aanraakvriendelijk uitklapmenu. |
| Homepage | Bestaande sliders hebben zichtbare pijlen. Beide woonlocaties blijven samen zichtbaar, zonder tussen locaties te hoeven swipen. Mobiel staan de logo’s naast compacte locatie-informatie. De bestaande logoactie naar boven blijft werken. |
| 18 jaar, en dan? | De zes leefgebieden blijven direct bereikbaar. Aanvullende uitleg is op mobiel inklapbaar. Praktische vervolgstappen, bronlinks en juridische vervolgondersteuning blijven direct zichtbaar. De vervolgroutes vormen een mobiele kaartreeks. De aangeleverde herofoto heeft een afzonderlijke mobiele uitsnede. |
| Team en kennis | Aanvullende teamvragen zijn op mobiel inklapbaar; andere informatierasters blijven compact. Het Kennisplein houdt zijn bestaande themategels, zoeken en doelgroepfilters. Er zijn geen dubbele nieuwe categorieën of navigatiepatronen toegevoegd. |
| Documenten | Compacte downloadonderdelen en de bestaande documentenslider blijven behouden. De slider ondersteunt toetsenbordbediening en reduced motion. De factsheet blijft bereikbaar. |
| Galerijen | Beide locatiegalerijen ondersteunen echte touch-swipes en toetsenbordbediening. Verborgen slides van de locatiecarrousel zijn `inert`. De Linde-fullscreen ondersteunt focusopvang, Tab, Escape, terugfocus en scrollvergrendeling. |
| Animaties | Geen autoplay op de nieuwe kaartreeksen. De Linde start op touch alleen na een expliciete afspeelkeuze. Interactie pauzeert de voorstelling tot opnieuw afspelen; de knop toont de werkelijke toestand. Reduced motion wordt gerespecteerd. De partnerstrip is op touch statisch scrollbaar. |
| Contact en footer | Contactkaarten zijn mobiel compacter. Belangrijke bediening, galerijpijlen, indicatoren en portaalinlogvelden hebben minimaal 44 px hoogte. Footerlinks en contactgegevens krijgen comfortabele bediening en betere tekstomloop. |

De nieuwe `ResponsiveRail` en `MobileDisclosure` zijn herbruikbare componenten. Horizontaal scrollen is beperkt tot herkenbare reeksen; er is geen globale overflow-maskering toegevoegd. De 18-pluspagina bevat geen geneste links meer, waarmee de geconstateerde React-hydratatiefout is verholpen.

Er zijn geen diensten, beschikbaarheid, tarieven, rechten of reactietermijnen verzonnen. Er zijn geen nieuwe verzendfuncties of formulieren voor gevoelige gegevens toegevoegd. Bestaande waarschuwingen over dossiergegevens, BSN en medische informatie blijven behouden.

## Aantoonbaar minder stapelen op mobiel

De tabel vergelijkt de DOM-hoogte van `main` bij 390 × 844 px, in dezelfde beginstand. Inklapbare uitleg blijft beschikbaar. De percentages beschrijven de aanvankelijk zichtbare paginalengte, niet een vermindering van de inhoud.

| Pagina | Voor, px | Na, px | Korter |
|---|---:|---:|---:|
| Homepage | 6190 | 5657 | 8,6% |
| Over ons | 3848 | 2534 | 34,1% |
| Werkwijze | 3141 | 2466 | 21,5% |
| 18 jaar, en dan? | 13303 | 11007 | 17,3% |
| Wonen en studio’s | 2685 | 2230 | 16,9% |
| Voor ouders | 5902 | 5074 | 14,0% |
| Voor jongeren | 5635 | 4881 | 13,4% |
| 24-uursbegeleiding | 3082 | 2679 | 13,1% |
| Ambulante begeleiding | 3016 | 2670 | 11,5% |
| Voor verwijzers | 6954 | 6210 | 10,7% |

Niet iedere pagina is korter gemaakt. De documentenpagina is 3,7% hoger en de dienstvergelijking 1,0% hoger door ruimere bediening en behoud van de volledige informatie. Korte juridische en praktische pagina’s zijn niet onnodig omgebouwd tot sliders.

## Volledige route- en schermcontrole

De nulmeting omvat 408 controles. De eindmatrix omvat **34 routes × 16 viewports = 544 controles**. Na het herladen van de laatste CSS zijn de 32 controles voor homepage en portaalinlog gericht vervangen in de eindmatrix.

| Schermgroep | Viewports, breedte × hoogte |
|---|---|
| Mobiel | 360×800, 375×812, 390×844, 414×896, 430×932 |
| Tablet | 768×1024, 768×600, 820×1180, 820×615, 1024×768, 1024×1366, 1180×820, 1180×1570 |
| Desktop | 1280×900, 1440×900, 1920×1080 |

| Routegroep | Gecontroleerde routes |
|---|---|
| Homepage en doelgroepen | `/`, `/voor-jongeren`, `/voor-ouders`, `/voor-verwijzers`, `/18-jaar-en-dan` |
| Zorg en werkwijze | `/zorg-en-begeleiding`, `/24-uursbegeleiding`, `/ambulante-begeleiding`, `/wonen-en-studios`, `/werkwijze`, `/een-dag-bij-zorgkompas` |
| Locaties | `/locaties`, `/locaties/de-linde`, `/locaties/de-eik` |
| Organisatie | `/over-ons`, `/ons-team`, `/werken-bij` |
| Kennis en documenten | `/kennisplein`, alle acht routes `/kennisplein/categorie-1` t/m `/kennisplein/categorie-8`, `/informatie-documenten` |
| Contact, zoeken en juridische informatie | `/contact`, `/aanmelden`, `/zoeken`, `/privacy`, `/klachten`, `/toegankelijkheid` |
| Medewerkersportaal | `/medewerkers`, uitsluitend zonder inlog |

De eindmatrix bevat **geen HTTP-fouten, JavaScript-runtimefouten, paginabrede horizontale overflow of te kleine zichtbare controls binnen de gemeten selectorenset**. Visuele controles op mobiele, tablet- en desktopformaten vulden de DOM-metingen aan.

## Echte interacties en regressies

Alle **22 browsercases** zijn geslaagd. Deze omvatten elf kaartreeksroutes, echte touch-swipes, menu’s op drie breedtes, diepe links en disclosures, de lokale 18-plusrekenhulp, zoeken en filters, beide fotogalerijen, fullscreen en expliciet afspelen, documentbediening, PDF-bereikbaarheid, FAQ’s, footer en homepage. De homepagecontrole verifieert ook dat beide locatielogo’s daadwerkelijk laden.

De nieuwe renderregressies controleren inhoudsbehoud, de gekozen kaartreeksen, disclosureplaatsing en direct zichtbare bron- en vervolglinks.

| Controle | Uitkomst |
|---|---|
| TypeScript in de werkboom | Geslaagd |
| Gerichte regressies in de werkboom | 76 van 76 geslaagd, waaronder zes nieuwe responsive tests |
| Productiebuild in de werkboom | Geslaagd |
| Geïsoleerde, gestagede broncode zonder oudere lokale wijzigingen | TypeScript en productiebuild geslaagd |
| Gerichte regressies van die geïsoleerde broncode | 72 geslaagd; één bestaande contacttekst-test mismatch |
| Onafhankelijke read-only broncodebeoordeling | Uitgevoerd; de keuze voor expliciet hervatten van de galerij is verwerkt in de knopstatus en browsertest |

De bestaande mismatch in `server/new-functions.test.ts` verwacht de zin “De website verstuurt of registreert geen aanvraag.” als losstaande tekst met een hoofdletter. De versie op `main` bevat die tekst als onderdeel van een zin met een kleine letter. Dezelfde failure is opnieuw bevestigd op de ongewijzigde baselinecommit `75c0350`. Deze oudere test-/contactwijzigingen zijn bewust niet meegenomen in de responsive commit. De build geeft alleen de bestaande niet-blokkerende waarschuwing over `/api/platform/config.js` zonder `type="module"`.

## Bewijs en herhaalbaarheid

De volgende bestanden horen bij deze opdracht:

- [Nulmeting](../audit/responsive/before.json), [eindmatrix](../audit/responsive/after.json) en [hoogtevergelijking](../audit/responsive/height-comparison.csv).
- [Interactie-uitkomsten](../audit/responsive/interactions.json) en [compacte samenvatting](../audit/responsive/summary.json).
- [Mobiele homepage](../audit/responsive/mobile-home.png) en [tablet-Kennisplein](../audit/responsive/tablet-kennisplein.png).
- De logbestanden voor de matrix, interacties, regressies, TypeScript en builds staan in `audit/responsive/`.

Met de bestaande voorvertoning op poort 3000 zijn de browsercontroles te herhalen:

```sh
python3 scripts/responsive-audit.py --phase after
python3 scripts/responsive-interactions.py
# Alleen gewijzigde onderdelen opnieuw meten:
python3 scripts/responsive-audit.py --phase after --route / --route /medewerkers
python3 scripts/responsive-interactions.py --case 'Homepage kaarten en logo'
```

De scripts vereisen Python Playwright en Chromium op `/usr/bin/chromium`. Ze sturen geen formulieren in en blokkeren muterende API-aanvragen.

## Afbakening en opslag

De browsercontroles zijn uitgevoerd met Chromium-emulatie, niet op fysieke iPhones, iPads of Safari. Beveiligde portaalpagina’s achter de login zijn niet geopend; toegang is niet omzeild. Er zijn geen mails verstuurd, aanvragen ingediend of productiegegevens gewijzigd.

Preview toont de bestaande werkboom, inclusief oudere lokale werkzaamheden. De responsive implementatiecommit bevat uitsluitend de 25 gecontroleerde opdrachtbestanden. Oudere wijzigingen aan portaal, authenticatie, backend, contactteksten, zoeklogica, configuratie en bestaande tests zijn behouden maar niet gecommit. Controleer een fysieke Safari-versie vóór een volgende productiepublicatie.
