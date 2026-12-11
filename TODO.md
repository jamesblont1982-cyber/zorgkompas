
## Medewerkergebonden opleidingen en certificaten — Fase 10 — 8 december 2026

- [x] Acht gedeelde categorieën toegevoegd: BHV, EHBO, Medicatie, Agressiehantering, Meldcode, Opleiding, Training en Overige certificaten.
- [x] Nieuwe tabel `portal_training_records` toegevoegd en gemigreerd naar de bestaande managed database, met koppeling aan `portal_staff` en private bewijsstukmetadata.
- [x] Medewerkers kunnen uitsluitend hun eigen registraties en gecontroleerde bewijsstukken bekijken; private storage keys worden niet naar de browser gestuurd.
- [x] Alleen `portalAdminProcedure` kan registraties toevoegen, wijzigen, uploaden en verwijderen; uploadtypen zijn PDF, JPEG, PNG en WebP met een limiet van 10 MB.
- [x] Adminweergave ondersteunt medewerkerselectie, categorieën, toevoegen, wijzigen, verwijderen, statuscontrole en bewijsstukdownloads.
- [x] Automatische statussen tonen groen voor geldig, oranje voor binnen 30 dagen verlopen en rood voor verlopen; records zonder einddatum tonen expliciet “Geldig”.
- [x] Regressietests toegevoegd voor categorieën, owner-scoping, private downloads en blokkering van mutaties door gewone medewerkers.
- [x] Fase 10-validatie: `pnpm check` geslaagd, 519 volledige tests geslaagd, 27 gerichte portaltests geslaagd en `pnpm build` geslaagd. De bestaande buildwaarschuwingen over `config.js` en chunkgrootte blijven niet-blokkerend.
- [ ] Commit, push en publicatie blijven afzonderlijke acties en zijn niet uitgevoerd.

## Herstructurering portaalbeheer — Fase 3 — 8 december 2026

- [x] Bestaand portaalbeheer opnieuw ingedeeld binnen één centraal beheerdersdashboard.
- [x] Zijbalk toegevoegd met Dashboard, Medewerkers beheren, Opleidingen en certificaten, Documenten beheren, Mededelingen beheren en Instellingen en toegang.
- [x] Dashboardstatistieken toegevoegd voor medewerkers, actieve en inactieve accounts, opleidingen en certificaten en verloopcontrole.
- [x] Bestaande beheeracties behouden en gegroepeerd per onderdeel, inclusief medewerkerbeheer, documentbeheer, mededelingen, contacten, opleidingen, certificaten en toegangsbeheer.
- [x] Responsive gedrag toegevoegd: vaste zijbalk op desktop en horizontaal bedienbare beheer­navigatie op tablet en mobiel.
- [x] Gewone medewerkersomgeving en server-side portaalautorisatie niet verruimd.
- [x] Validatie: `pnpm check` geslaagd, 27 gerichte portaltests geslaagd, 519 volledige tests geslaagd en `pnpm build` geslaagd. Bestaande buildwaarschuwingen over `config.js` en chunkgrootte blijven niet-blokkerend.
- [ ] Commit, push en publicatie blijven afzonderlijke acties en zijn niet uitgevoerd.

## Volledige responsive doorontwikkeling — 11 december 2026

- [x] Alle publieke routes, homepage, navigatie, footer, hero’s, fotogalerijen, tegels, knoppen, tabellen, documenten, contacthulp en interactieve onderdelen gecontroleerd. Het beveiligde medewerkersportaal wordt zonder wijzigingen aan toegang of productiegegevens meegenomen voor zover zonder inlog toegankelijk.
- [x] Mobiel is bewust ontworpen: vergelijkbare kaartreeksen waar logisch swipebaar met zichtbare voortgang en pijlen, compacte navigatie en tegels, uitgebreide informatie waar passend inklapbaar. Geen uniforme omzetting van alle secties naar een slider; alle inhoud blijft toegankelijk.
- [x] Tablet gebruikt eigen proportionele rasters, passende witruimte en comfortabele aanraakbediening, zowel staand als liggend; niet slechts mobiel op grotere schaal.
- [x] Huisstijl, kleuren, typografie en professionele, rustige, veilige uitstraling behouden. Geen inhoud, bestaande functionaliteiten of belangrijke informatie verwijderd; geen nieuwe onbeveiligde verzendingen of persoonsgegevensfuncties.
- [x] Geen ongewenste horizontale pagina-overflow, afgesneden tekst, onleesbare tekst, te kleine primaire knoppen of overlappende onderdelen. Horizontaal scrollen uitsluitend binnen herkenbare kaart-, galerij- of tabellenreeksen.
- [x] Schermmatrix uitgevoerd op mobiel 360, 375, 390, 414, 430 px; tablet 768, 820, 1024, 1180 px met staande en liggende controles; desktop 1280, 1440, 1920 px. Sliders, swipen, menu, accordions, knoppen, filters en lokale 18-plus rekenhulp daadwerkelijk getest.
- [x] Alleen opdrachtgebonden wijzigingen gecommit en naar origin/main gepusht. Oudere ongerelateerde lokale wijzigingen behouden en niet meegenomen. Resultaat met bewijs en resterende beperkingen opgeleverd; publicatie is afzonderlijk van opslaan.

## Drie vervangende De Linde-beelden — 11 december 2026

- [x] Alleen de laatste drie foto’s van De Linde vervangen door de drie aangeleverde beelden, in de aangeleverde volgorde. Eerste drie foto’s, overige pagina’s, huisstijl en galerijbediening behouden; afbeeldingen zonder inhoudelijke bewerking geoptimaliseerd voor mobiel en desktop.

## Hero Ouders & naasten — 11 december 2026

- [x] Alleen de hero van `/voor-ouders` vernieuwen met exact de aangeleverde optie-4-afbeelding; brede 16:9-verhouding, afzonderlijke desktop-, tablet- en mobiele uitsneden. Alle personen en gezichten natuurlijk zichtbaar; warm, huiselijk en professioneel; goede kwaliteit en snelle laadtijd.
- [x] Hoofdtitel exact ‘Ouders & naasten: samen betrokken.’; ondertitel exact ‘Ook voor u zijn wij er. Met aandacht, open communicatie en samenwerking werken we samen aan de ontwikkeling van uw kind.’ Bestaande typografie en kleuren; rustig leesbaar, links op de afbeelding alleen wanneer voldoende rustige ruimte aanwezig is; geen extra decoraties, tegels of animaties.
- [x] Alle belangrijke informatie over ouderbetrokkenheid, communicatie, contact en samenwerking behouden; geen nieuwe informatie of onbevestigde toezeggingen toevoegen. Alle andere pagina’s ongemoeid laten.
- [x] Eindresultaat controleren op desktop, mobiel en tablet: tekstcontrast, leesbaarheid, uitsnede, laadsnelheid en consistentie. Gericht opslaan als checkpoint zonder oudere ongerelateerde wijzigingen of nieuwe publicatie.

Validatie: elf browserbreedtes 360–1920 px zonder runtimefouten of paginabrede overflow, correcte beeldvarianten en 16:9-beeldweergave. Tekstcontrast minimaal 4,5:1. WebP-bestanden 31.814 / 51.134 / 61.184 bytes voor mobiel / tablet / desktop. Alle overige pagerenders en de volledige inhoud onder de ouders-hero byte-identiek aan de nulmeting. Vier blijvende hero-regressies en één tijdelijke vergelijkingscontrole geslaagd; geïsoleerde TypeScript-check en productiebuild geslaagd. Tekst naast de foto op desktop/tablet en eronder op mobiel, omdat links in de foto een persoon zit en geen veilige tekstruimte aanwezig is.

## Uniforme hero-vormgeving — vaste referentie 18 jaar, en dan? — 11 december 2026

- [x] Werkelijke maximale breedte, hoogte, beeldverhouding, tekst-beeldverhouding en positie/grootte van tekst en afbeelding van de bestaande referentie meten. Buitenmarges, binnenruimte, hoeken, typografie, titelgrootte, ondertitel, tekstafstanden, achtergrond en overlay uit bestaande CSS gebruiken; geen schatting.
- [x] Eén centrale hero-component voor alle bestaande publieke subpagina’s met dezelfde vaste breedte, hoogte, verhouding, afbeelding-/tekstpositie, typografie/titelgroottes, marges, witruimte, hoeken, achtergrond en balans. Alleen afbeelding, titel, ondertitel en eventuele bestaande knop per pagina variëren; geen aparte ontwerpvarianten.
- [ ] Gekozen beelden behouden: homepage begeleider/jongere samen vooruit; jongeren originele slaapkamer De Linde; ouders de aangeleverde woonkamerfoto; 18-plus het huidige meisje; wonen originele woonkamer De Linde; werkwijze bestaand groen wandelpad indien beschikbaar; verwijzers professioneel beeld; 24-uurs dagelijks wonen; ambulant eigen omgeving; De Linde en De Eik originele locatiebeelden. Ontbrekende goedgekeurde bronbeelden niet verzinnen of ongevraagd vervangen; overige subpagina’s passend bestaand beeld. Geen generieke AI-foto’s presenteren als echte locaties.
- [x] Eén herkenbare compacte stijl op desktop, tablet en mobiel, passende technische uitsneden zonder afgesneden gezichten/belangrijke onderdelen, geen onnodig stapelen of uitgerekte schermbrede foto’s.
- [x] Uitsluitend hero’s en bijbehorende styling veranderen. Alle overige teksten, pagina-inhoud, navigatie/menu, header/footer, knoppen en functies, huisstijl en pagina-indelingen behouden. De bestaande 18-plus-referentiehero exact behouden; oudere ongerelateerde lokale wijzigingen niet opnemen.
- [x] Iedere publieke subpagina individueel met referentie vergelijken op breedte/hoogte, beeldverhouding, tekstpositie, typografie, witruimte, hoeken en uitsnede, op desktop/tablet/mobiel. Afwijkingen hersteld: 99 controles zonder geometrie-, stijl- of runtimeafwijkingen. Opslag en expliciete publicatie volgen vanuit deze gecontroleerde versie; eindstatus wordt bevestigd met de publicatiereceipt.

Aanvulling gebruiker 11 december 2026: ‘Ja — compacte uniforme hero’s; volledige langere teksten direct eronder behouden.’ Daarna bevestigd: korte teksten zoals ‘18 jaar, en dan?’ en hero-blokafmetingen identiek aan die referentie. Korte hero-titel en ondertitel toegestaan; volledige bestaande langere titel/introductie en bestaande acties direct onder het beeldblok behouden. Beeldblokken daadwerkelijk 300 px hoog vanaf 801 px en 360 px tot en met 800 px, met de gemeten referentiebreedtes en verhoudingen. De referentie zelf blijft exact behouden.

Resultaat vóór publicatie: 32 hero’s aangepast (31 publieke subpagina’s plus de 404-pagina); alle 33 subpagina’s inclusief referentie via dezelfde component. 99 afzonderlijke route/schermcontroles op 390, 820 en 1440 px, plus negen extra schermbreedtes. De referentie is op de drie controleformaten pixelidentiek en de homepage en alle bestaande inhoud onder de hero’s inclusief footer zijn byte-identiek; ook alle bestaande headers zijn byte-identiek. Zeven gerichte behoud/cover-regressietests en de geïsoleerde TypeScript-check, zes blijvende hero-tests en productiebuild geslaagd. Oudere werkboomwijzigingen zijn uitgesloten.

Open beeldvoorwaarden: geen gekozen groen wandelpad of originele De Eik-foto’s aangetroffen. Werkwijze behoudt daarom het bestaande gesprekbeeld; De Eik gebruikt een correct als Arnhem-omgevingsbeeld aangeduide foto. Originele aangeleverde bestanden niet gewijzigd. De eerdere 91 opvul-/canvasbeelden zijn volledig verwijderd op aanwijzing van de gebruiker. Alle hero’s gebruiken nu rechtstreeks één originele bronfoto (met bestaande mobiele/tabletvariant) als cover-achtergrond over het volledige blok, achter het halftransparante tekstpaneel. Geen nieuwe AI-foto’s gegenereerd of als echte locatie gepresenteerd.

Aanvulling gebruiker 11 december 2026: foto’s exact als bij 18 jaar, en dan? over het hele hero-blok, niet een losse foto rechts. Centrale media is volledig dekkend met object-fit: cover; geen wazige opvulling of apart beeldvenster. Compacte 300/360-px-blokken en korte teksten blijven behouden. De definitieve achtergrondfoto-versie opnieuw gecontroleerd: 99 route-/schermmetingen, zonder stijl- of runtimeafwijkingen; overal cover en dezelfde volledige beeldafmetingen als de referentie. Paneel zoals de referentie over de foto; niet alle personen in een groepsbeeld zijn tegelijk zichtbaar. Mobiele gesprekfocus gericht verbeterd. Deze gecontroleerde versie wordt afzonderlijk opgeslagen en gepubliceerd; publicatiestatus volgt uit de daadwerkelijke receipt.

## Hero-prestaties en subtiele paneelinteractie — 11 december 2026

- [x] Laadtijd en prestaties van de hero-component testen op trage mobiele verbindingen met koude browsercache, 390×844 px, DPR2 en 4× CPU-vertraging. Trage 4G: 1,6 Mbit/s download en 150 ms latentie; trage 3G: 0,4 Mbit/s download en 400 ms latentie. Echte FCP/LCP, beeldtransfer, CLS, laadfouten en volledige cover-weergave meten; labemulatie duidelijk onderscheiden van fysieke apparaten en Lighthouse.
- [x] Subtiel hover-effect op de halftransparante tekstpanelen toevoegen zonder gewijzigde afmetingen, verschuiving, verborgen tekst of vertraging van de eerste beeldweergave. Uitsluitend een lichte opacity-overgang voor muis/fijne aanwijzer; geen vastlopend touch-hover, geen schijnbaar klikbaar paneel, geen extra JavaScript of animatiebibliotheek. Reduced-motion respecteren. Referentie /18-jaar-en-dan, volledige achtergrondfoto’s, oorspronkelijke inhoud, header/footer en oudere werkzaamheden behouden.
- [x] Gerichte visuele en toegankelijkheidscontrole op desktop, mobiel en reduced-motion, plus TypeScript, blijvende hero-regressies en productiebuild. Alleen opdrachtgebonden veranderingen als afzonderlijk checkpoint opslaan. Nieuwe publicatie is niet gevraagd en wordt niet automatisch ingediend.
- [x] Aantoonbaar zwaar mobiel De Eik-omgevingsbeeld optimaliseren met een afzonderlijke WebP-versie onder 64 kB. Originele desktopfoto, 16:9-verhouding, inhoudelijke aanduiding en bron/licentie behouden; geen nieuw of fictief locatiebeeld. Vóór/na-vergelijking op dezelfde geïsoleerde productiebundelserver, los van de live nulmeting; geen productiegegevens gebruiken.

Resultaat: 12 live mobiele nulmetingen en 8 gecontroleerde productiebundelmetingen. Ouders live LCP-mediaan 1,87 s (trage 4G) / 5,81 s (trage 3G); referentie 3,13 / 11,81 s, ongewijzigd. De Eik gecontroleerde vóór/na LCP 7,74→4,24 s en 31,43→15,82 s; beeldresponse-einde 7,69→2,05 s en 31,39→7,82 s. Zeer trage 3G blijft een prestatie-aandachtspunt voor overige pagina-assets. Mobiele bron 330.324→54.990 bytes (83,35% minder), originele bron byte-identiek. CSS-only hover 220 ms, geen beweging of verborgen tekst, 0 extra JavaScript. Desktop/touch/reduced-motion/referentie en mobiele/tablet/desktop-bronselectie geslaagd; 7 blijvende hero-regressies, TypeScript en geïsoleerde productiebuild geslaagd. Oudere lokale wijzigingen blijven uitgesloten. Afzonderlijk checkpoint; geen nieuwe publicatie gevraagd of ingediend.
