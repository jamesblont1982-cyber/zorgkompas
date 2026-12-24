# Architectuur Zorgkompas Groep

De bestaande website gebruikt React, TypeScript, Vite, wouter, Express met serverrendering, tRPC en een beheerde MySQL-database. Publieke inhoud staat in `client/src/content/site.ts`. Alle subpagina’s gebruiken de bestaande centrale fotohero. Het bestaande visuele ontwerp blijft de norm op desktop; de mobile-only presentatielaag staat geïsoleerd in `client/src/components/site/MobileExperience.css` en wordt uitsluitend onder 640px actief. De gedeelde `MobileBottomNav` gebruikt bestaande publieke routes en voegt geen nieuwe informatie-architectuur toe.

## SEO-canonicalstrategie

Het apex-domein `https://zorgkompasgroep.nl` is de enige canonical origin voor canonical tags, Open Graph-URL’s, sitemap, robots en JSON-LD. De `www`-variant blijft een alternatieve productiehost die naar het apex-domein redirect; tijdelijke Manus-hosts en previewhosts blijven niet-indexeerbaar. De indexeerbaarheid is fail-closed: alleen productie, HTTPS en exact de geconfigureerde canonical origin krijgen `index, follow`.

## Assistent

De lokale kennisbank en `assistantEngine.ts` blijven beschikbaar zonder externe AI. `ZorgkompasAssistant.tsx` biedt een expliciete keuze tussen lokaal en AI. Nieuwe AI-interfacecopy staat apart in vier talen. De actuele AI-geschiedenis blijft in React-geheugen en wordt niet door de bestaande lokale sessiepersistentie opgeslagen. Intrekken van de keuze en wissen annuleren het verzoek en verwijderen de geschiedenis.

Een nieuw tRPC-subrouter wordt aangesloten via het bestaande `server/_core/systemRouter.ts`, onder `system.assistant`. Zo blijven de oudere, niet-opdrachtgebonden wijzigingen in `server/routers.ts`, het medewerkersportaal en de serverinstap buiten het checkpoint. Alle AI-verwerking en credentials blijven server-side. De modelprompt stuurt op korte antwoorden van maximaal enkele zinnen, hooguit één vervolgvraag en stille doelgroepherkenning uit de onbetrouwbare maar begrensde gesprekshistorie; relevante suggesties en links blijven server-gevalideerd.

Een gedeeld contract in `shared/assistant-ai.ts` bevat privacyversie, verzoek-/antwoordtypen en vaste limieten. De server geeft een ondertekend gesprektoken uit, screent invoer opnieuw, selecteert publieke broncontext uit de website en valideert modeloutput en bron-ID’s. Het model is `gpt-6-luna`, met een begrensde aanvraag, timeout en nul automatische herhalingen. Er zijn geen modeltools, vrije URL-fetches, bijlagen of toegang tot medewerkersgegevens.

Een afzonderlijke, additieve SQL-migratie en module bewaren uitsluitend technische quotatellers in `zorgkompas_ai_quota`. De tellers zijn transactioneel en projectbreed; zonder werkende database of voorbereiding valt de assistent lokaal terug. De bestaande Drizzle-migraties voor andere werkzaamheden worden niet uitgevoerd. Herhaalde tests gebruiken testdubbels. Echte SQL-tests gebruiken een geïsoleerde MySQL-compatibele testdatabase wanneer die beschikbaar is, of een eigen testnamespace binnen één volledig teruggedraaide transactie. Het controleprogramma `scripts/check-assistant-quota-rollback.ts` commit geen testtellers.

Privacyinformatie onderscheidt de lokale variant, de vrijwillige AI-verwerking, tijdelijke gesprekscontext en technische quota-/platformverwerking. Deze opdracht verandert geen beveiligde contact- of aanmeldprocedure.

## Mobile Experience 2.0

De mobiele homepage en publieke subpagina's hergebruiken bestaande React-markup, content-contracten, hero-afbeeldingen, carrousels en contactlinks. `MobileExperience.css` levert de afgebakende app-achtige compositie: premium hero, compacte routekaart met rolkeuze, swipebare horizontale rails, scanbare locatiekaarten, sticky header, veilige vaste ondernavigatie en reduced-motion-regels. De routekaart maakt bestaande doelgroep-, aanmeld-, contact- en locatieroutes sneller vindbaar zonder nieuwe zorgclaims of URL's toe te voegen. Vanaf 641px blijft de bestaande desktop-CSS leidend. De bottom navigation wordt in `Home.tsx` naast de bestaande `Header`, `Footer`, accessibility-tools, assistent en cookiebanner gemonteerd, zodat alleen publieke routes deze mobiele bediening tonen.

## Afzonderlijk prototype: Ontdek Zorgkompas

`/ontdek-zorgkompas` wordt bewust naast de bestaande `Home`-route gerenderd via een eigen `DiscoveryPrototype`-pagina en een gescopeerd stylesheet. De bestaande Shell, navigatieconfiguratie en reguliere pagina-rendering worden hergebruikt maar niet inhoudelijk aangepast. De route is server-side bekend, staat in `manus-routes.json` en blijft `noindex, nofollow` totdat het prototype is goedgekeurd.

De interactieve ervaring bestaat uit vier hoofdstukken met lokale React-state: locatiekeuze en De Linde-fototour, begeleidingsthema’s, een voorbeeld-dagindeling en drie kennismakingsroutes. Echte De Linde-media komen uit de bestaande publieke assets. Niet-bevestigde beelden of video’s worden niet gesimuleerd; de interface toont daarvoor een expliciete contentstatus.
