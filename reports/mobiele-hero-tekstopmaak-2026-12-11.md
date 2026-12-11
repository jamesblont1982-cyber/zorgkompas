# Mobiele hero-tekstopmaak Zorgkompas Groep

**Uitgevoerd op 11 december 2026.** De mobiele hero-teksten van alle 33 publieke subpagina’s zijn afzonderlijk gecontroleerd en aangepast waar nodig. Alle titels staan nu op één, twee of maximaal drie regels. In de eindcontrole zijn geen losse letters, afgebroken woorden, overlappende titel/ondertitel of tekst buiten de beschikbare paneelruimte gemeten.

De wijzigingen zijn daadwerkelijk uitgevoerd in de centrale hero-component. Ze gelden uitsluitend tot en met 640 px schermbreedte. Foto’s, uitsneden, inhoud, knoppen, functies, navigatie en overige pagina-indelingen zijn niet gewijzigd. Deze versie is niet gepubliceerd; de live website blijft op de eerder gepubliceerde versie `b58a127`.

## Uitgevoerde tekstaanpassingen

De bestaande lettertypen en donkerblauwe/turquoise kleuren blijven behouden. Titels gebruiken nu natuurlijke woordafbreking zonder splitsing midden in een woord. Hun grootte schaalt met de schermbreedte en de lengte van de bestaande titel. De titelruimte en ondertitelruimte benutten de volledige beschikbare tekstbreedte binnen het bestaande paneel.

Korte titels schalen tussen 28 en 36 px, middellange titels tussen 26 en 34 px en lange titels tussen 23 en 30 px. De titelregelafstand is 1,14. Ondertitels schalen doorgaans tussen 16 en 17 px met een regelafstand van 1,4. De lange ondertitel van de verwijzerspagina gebruikt 14,5–16 px met een regelafstand van 1,3. Daarmee blijft ook op 320 px in WebKit de volledige tekst binnen de bestaande witruimte.

De paneelbreedte, paneelpadding, herohoogte, afronding, fotopositie en afbeeldingsbestanden zijn ongemoeid gelaten. Ook de bestaande afstand tussen titel en ondertitel blijft behouden. Er zijn geen woorden weggelaten, handmatige regeleinden toegevoegd of teksten verborgen.

De bestaande bovenste vervolgkoppen zijn op alle routes gecontroleerd. Daar zijn geen losse letters, onnatuurlijke woordbreuken of horizontale overloop aangetroffen. Ze zijn daarom niet veranderd.

## Alle gecontroleerde pagina’s

De regelaantallen hieronder zijn de laagste en hoogste gemeten aantallen titelregels op de acht mobiele breedtes van 320 tot en met 640 px in Chromium. Alle pagina’s zijn daarnaast gecontroleerd in WebKit en Firefox.

**Aanpassingscodes:**

- **A:** centrale mobiele titel- en ondertitelopmaak toegepast, met natuurlijke woordafbreking en passende grootte per titellengte. Geen inhoud aangepast.
- **B:** bestaande referentietypografie behouden omdat deze al correct past. Alleen natuurlijke woordafbreking expliciet vastgelegd. De content-afhankelijke herohoogte op 320 px en daarmee de foto-uitsnede blijven exact gelijk.
- **C:** opmaak A; de lange jongerentitel teruggebracht van maximaal zes naar maximaal drie regels. De tekst blijft volledig zichtbaar binnen het paneel.
- **D:** opmaak A; de lange verwijzerstitel teruggebracht van maximaal vier naar maximaal drie regels. De lange ondertitel heeft een passende mobiele grootte en regelafstand gekregen, inclusief de gerichte WebKit-correctie op 320 px.

| Pagina | Bestaande route | Bestaande hero-titel | Titelregels vóór → na | Aanpassing |
| --- | --- | --- | --- | --- |
| Zorg en begeleiding | `/zorg-en-begeleiding` | Onze zorg | 1 → 1 | A |
| 24-uursbegeleiding / begeleid wonen | `/24-uursbegeleiding` | Dag en nacht | 1–2 → 1 | A |
| Ambulante begeleiding | `/ambulante-begeleiding` | Steun dichtbij | 1–2 → 1 | A |
| Wonen en studio’s | `/wonen-en-studios` | Een eigen plek | 1–2 → 1–2 | A |
| Over ons | `/over-ons` | Over ons | 1 → 1 | A |
| Werkwijze | `/werkwijze` | Samen groeien | 1–2 → 1–2 | A |
| Voor jongeren | `/voor-jongeren` | Jouw leven. Jouw keuzes. Jouw toekomst. | 3–6 → 2–3 | C |
| Ouders & naasten | `/voor-ouders` | Samen betrokken | 1–2 → 1–2 | A |
| Voor verwijzers & gemeenten | `/voor-verwijzers` | Samen werken aan passende jeugdhulp. | 3–4 → 2–3 | D |
| Aanmelden | `/aanmelden` | Eerste contact | 1–2 → 1 | A |
| Woonlocaties | `/locaties` | Onze locaties | 1–2 → 1 | A |
| De Linde | `/locaties/de-linde` | De Linde | 1 → 1 | A |
| De Eik | `/locaties/de-eik` | De Eik | 1 → 1 | A |
| Vacatures & stages | `/werken-bij` | Werken bij ons | 1–2 → 1–2 | A |
| Contact | `/contact` | Neem contact op | 1–2 → 1–2 | A |
| Privacyverklaring | `/privacy` | Uw privacy | 1–2 → 1 | A |
| Klachten | `/klachten` | Vragen & zorgen | 1–2 → 1–2 | A |
| Toegankelijkheid | `/toegankelijkheid` | Voor iedereen | 1–2 → 1 | A |
| 18 jaar, en dan? | `/18-jaar-en-dan` | 18 jaar, en dan? | 1–2 → 1–2 | B |
| Kennisplein | `/kennisplein` | Kennis delen | 1–2 → 1 | A |
| Jeugdzorg, opvoeding en ontwikkeling | `/kennisplein/categorie-1` | Opgroeien | 1 → 1 | A |
| Veiligheid, bescherming en meldcode | `/kennisplein/categorie-2` | Veilig verder | 1–2 → 1 | A |
| Mentale gezondheid en gespecialiseerde hulp | `/kennisplein/categorie-3` | Mentale steun | 1–2 → 1 | A |
| Jongeren, ouders en kinderrechten | `/kennisplein/categorie-4` | Jouw rechten | 1–2 → 1 | A |
| Medicatie, gezondheid en zorg | `/kennisplein/categorie-5` | Zorg voor jezelf | 1–2 → 1–2 | A |
| Wetgeving, kwaliteit en privacy | `/kennisplein/categorie-6` | Rechten & regels | 1–2 → 1–2 | A |
| Seksualiteit, relaties en weerbaarheid | `/kennisplein/categorie-7` | Relaties & grenzen | 1–2 → 1–2 | A |
| Scholing, onderzoek en professionele ontwikkeling | `/kennisplein/categorie-8` | Blijven leren | 1–2 → 1 | A |
| Informatie & documenten | `/informatie-documenten` | Kennis & uitleg | 1–2 → 1–2 | A |
| Zoeken | `/zoeken` | Vind je weg | 1–2 → 1 | A |
| Een dag bij Zorgkompas | `/een-dag-bij-zorgkompas` | Een gewone dag | 1–3 → 1–2 | A |
| Ons team | `/ons-team` | Ons team | 1 → 1 | A |
| Niet-gevondenpagina | `/404` | Even de weg kwijt? | 2–3 → 1–2 | A |

## Browsercontrole en behoud van andere schermformaten

De Chromium-nulmeting en eindmeting omvatten iedere pagina op **320, 360, 375, 390, 414, 430, 480, 640, 641, 768, 820, 1024 en 1440 px**. Dat zijn 429 vóór/na-cases. De nulmeting liet acht mobiele probleemcases zien, op de jongeren- en verwijzerspagina. In de definitieve meting zijn er geen probleemcases meer.

WebKit en Firefox zijn aanvullend op alle 33 pagina’s getest op 320, 390, 430 en 640 px. Na de kleine ondertitelcorrectie is uitsluitend de geraakte verwijzerspagina opnieuw op alle dertien breedtes gecontroleerd in alle drie de engines. De samengevoegde eindmatrix bevat 711 unieke engine/route/breedte-cases, allemaal geslaagd.

| Controle | Resultaat |
| --- | --- |
| Chromium: 33 routes, 429 definitieve cases | Geslaagd |
| WebKit: 33 routes, 141 definitieve cases | Geslaagd |
| Firefox: 33 routes, 141 definitieve cases | Geslaagd |
| Titel op maximaal drie regels op mobiele breedtes | Geslaagd op alle routes |
| Geen losse letters, woordbreuken, tekstoverloop of titel/ondertitel-overlap | Geslaagd |
| Hero-, paneel- en afbeeldingsgeometrie tegenover nulmeting | Ongewijzigd |
| Afbeeldingsbron, natuurlijke afmetingen, uitsnede en beeldpositie | Ongewijzigd |
| Bestaande teksten, inhoud en knoppen | Ongewijzigd |
| Titel-, ondertitel- en vervolgkopweergave op 641, 768, 820, 1024 en 1440 px | Ongewijzigd |
| Schermafbeeldingen op 820 en 1440 px, alle 33 routes | Alle 66 bestanden byte-identiek |
| Visuele vergelijking van alle 33 mobiele hero’s op 390 px | Uitgevoerd |
| Extra visuele controle van jongeren, ouders, verwijzers en referentie op smalle schermen | Uitgevoerd |
| Gerichte hero- en slideshowregressies | Alle 19 tests geslaagd |
| TypeScript-check | Geslaagd |
| Schone productiebuild van uitsluitend deze appwijziging | Geslaagd |

De gebruikte Playwright-engine-builds zijn Chromium 156.0.8078.4, WebKit 27.2 en Firefox 157.0. WebKit is getest met mobiele iPhone-invoerinstellingen en Chromium met mobiele Android-invoerinstellingen. Firefox is getest met touch en mobiele viewports. Dit is browserengine-emulatie, geen test op fysieke toestellen of iedere historische browserversie.

## Bestaande redirects en pagina’s zonder publieke hero

De volgende oude adressen zijn afzonderlijk gecontroleerd. Ze verwijzen met de bestaande **301-redirect** naar een pagina die in het overzicht hierboven staat. Er is niets aan deze redirects veranderd.

| Oud adres | Bestemming |
| --- | --- |
| `/onze-begeleiding` | `/zorg-en-begeleiding` |
| `/voor-ouders-en-verwijzers` | `/voor-verwijzers` |
| `/vacatures` | `/werken-bij` |
| `/klachtenregeling` | `/klachten` |
| `/kwaliteit` | `/ons-team` |

Het medewerkersportaal op `/medewerkers` heeft geen publieke fotohero en is ongemoeid gelaten. De homepage valt buiten deze subpagina-opdracht en is niet aangepast.

## Opgeslagen projectbestanden

De appwijziging staat uitsluitend in `client/src/components/site/SubpageHero.tsx` en `client/src/components/site/SubpageHero.css`. De component bepaalt de grootteklasse op basis van de werkelijk gerenderde titellengte. De nieuwe CSS-regels zijn afgebakend tot maximaal 640 px.

Een blijvende browserregressie staat in `scripts/check-mobile-hero-text.py`. Deze controleert standaard alle publieke subpagina’s en kan een geraakte route gericht hercontroleren. De drie nieuwe renderregressies staan in `server/mobile-hero-text.test.ts`. `TODO.md` en dit paginaoverzicht leggen de afgeronde opdracht vast. De 26 oudere, ongerelateerde lokale wijzigingen zijn niet onderdeel van deze wijziging.
