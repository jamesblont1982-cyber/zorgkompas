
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
