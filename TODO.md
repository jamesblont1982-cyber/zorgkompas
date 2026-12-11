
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
