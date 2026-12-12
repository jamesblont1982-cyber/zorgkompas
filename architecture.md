# Architectuur Zorgkompas Groep

De bestaande website gebruikt React, TypeScript, Vite, wouter, Express met serverrendering, tRPC en een beheerde MySQL-database. Publieke inhoud staat in `client/src/content/site.ts`. Alle subpagina’s gebruiken de bestaande centrale fotohero. Het bestaande visuele ontwerp blijft de norm; er worden geen nieuwe kleuren, lettertypen, hero’s of navigatiepatronen toegevoegd.

## Assistent

De lokale kennisbank en `assistantEngine.ts` blijven beschikbaar zonder externe AI. `ZorgkompasAssistant.tsx` biedt een expliciete keuze tussen lokaal en AI. Nieuwe AI-interfacecopy staat apart in vier talen. De actuele AI-geschiedenis blijft in React-geheugen en wordt niet door de bestaande lokale sessiepersistentie opgeslagen. Intrekken van de keuze en wissen annuleren het verzoek en verwijderen de geschiedenis.

Een nieuw tRPC-subrouter wordt aangesloten via het bestaande `server/_core/systemRouter.ts`, onder `system.assistant`. Zo blijven de oudere, niet-opdrachtgebonden wijzigingen in `server/routers.ts`, het medewerkersportaal en de serverinstap buiten het checkpoint. Alle AI-verwerking en credentials blijven server-side.

Een gedeeld contract in `shared/assistant-ai.ts` bevat privacyversie, verzoek-/antwoordtypen en vaste limieten. De server geeft een ondertekend gesprektoken uit, screent invoer opnieuw, selecteert publieke broncontext uit de website en valideert modeloutput en bron-ID’s. Het model is `gpt-6-luna`, met een begrensde aanvraag, timeout en nul automatische herhalingen. Er zijn geen modeltools, vrije URL-fetches, bijlagen of toegang tot medewerkersgegevens.

Een afzonderlijke, additieve SQL-migratie en module bewaren uitsluitend technische quotatellers in `zorgkompas_ai_quota`. De tellers zijn transactioneel en projectbreed; zonder werkende database of voorbereiding valt de assistent lokaal terug. De bestaande Drizzle-migraties voor andere werkzaamheden worden niet uitgevoerd. Herhaalde tests gebruiken testdubbels. Echte SQL-tests gebruiken een geïsoleerde MySQL-compatibele testdatabase wanneer die beschikbaar is, of een eigen testnamespace binnen één volledig teruggedraaide transactie. Het controleprogramma `scripts/check-assistant-quota-rollback.ts` commit geen testtellers.

Privacyinformatie onderscheidt de lokale variant, de vrijwillige AI-verwerking, tijdelijke gesprekscontext en technische quota-/platformverwerking. Deze opdracht verandert geen beveiligde contact- of aanmeldprocedure.
