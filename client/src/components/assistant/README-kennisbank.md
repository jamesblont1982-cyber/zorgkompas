# Zorgkompas Assistent: lokale wegwijzer en vrijwillige AI

De assistent heeft twee onderscheiden varianten. De lokale wegwijzer gebruikt de bestaande gecontroleerde kennisbank zonder externe AI-aanroepen. De vrijwillige AI-variant begrijpt vragen en vervolgvragen met geselecteerde publieke websitebronnen. De bezoeker kiest bewust voor AI-verwerking; lokaal blijven is een volwaardig alternatief.

## Lokale kennisbank

`knowledgeTypes.ts`, `knowledgeBase.ts`, `generalYouthCareKnowledge.ts` en `knowledgeGuardrails.ts` bevatten de bestaande kennis, bronregistratie, vier talen en veiligheidsreacties. `assistantEngine.ts` is de lokale deterministische intentie- en zoekmotor. Deze lokale motor verstuurt geen vragen naar een externe dienst en veroorzaakt geen AI-verbruik. Alleen deze lokale chat kan tijdelijk in browser-sessieopslag staan.

De zeven algemene jeugdhulponderwerpen blijven apart gemarkeerd als algemene informatie, niet als Zorgkompas-specifieke feiten. Hun bestaande onderhoudsregister en controledatums blijven van toepassing. De AI-service gebruikt uitsluitend de publieke Zorgkompas-website-inhoud, niet willekeurige externe websites of medewerkersdocumenten.

## Echte AI

`shared/assistant-ai.ts` bevat privacyversie, invoerschema, antwoordtypen en vaste grenzen. `shared/assistant-safety.ts` wordt vóór verzending in de browser en opnieuw op de server gebruikt. De servermodules onder `server/assistant/` selecteren broncontext, bewaken quota en valideren het modelantwoord. Het API-aansluitpunt is `system.assistant` in het bestaande systeemrouter.

De server gebruikt het actuele ondersteunde laagkostenmodel `gpt-6-luna`, vastgesteld in de project- en sandboxcatalogus op 11 december 2026. Modelkeuze is server-side. Er zijn geen modeltools, vrije URL-fetches of bijlagen. Bronlinks ontstaan uit bekende bron-ID’s; onbevestigde feiten krijgen een terugval naar de lokale informatie of contactpagina.

AI-gesprekken staan alleen in werkgeheugen van de actuele chat. Ze worden niet door onze applicatie als gesprek in een database, serverlog of browseropslag bewaard. Terugschakelen, wissen of herladen verwijdert AI-context. De bezoeker wordt vóór de AI-keuze geïnformeerd dat vraag en maximaal acht recente berichten via de server naar Manus AI en de gebruikte AI-dienst worden gestuurd. Dit is geen garantie over het eigen log- en bewaarbeleid van hosting- of modeldiensten.

## Grenzen en verbruik

De assistent is geen hulpverlener. Geen diagnoses, individuele zorgbeoordelingen, indicaties, plaatsingsbeloften, verzonnen tarieven, beschikbaarheid of reactietermijnen. Persoonlijke en medische gegevens worden niet gevraagd. Detectie van gevoelige invoer is een voorzorgsmaatregel, geen volledige garantie.

Per gesprek maximaal 10 AI-aanroepen; per gehashte netwerkidentiteit maximaal 20 per uur; projectbreed maximaal 100 per UTC-dag. De projectteller is duurzaam in de afzonderlijke tabel `zorgkompas_ai_quota`. De tabel bevat uitsluitend pseudonieme quotatellers, geen gesprekken. Een ontbrekende database of quotatabel sluit AI-aanroepen af. Storingen tellen mee en er zijn geen automatische modelherhalingen. Maximaal twee gelijktijdige aanvragen per serverinstantie, een timeout van 20 seconden en maximaal 900 uitvoertokens per aanvraag.

Het modelverbruik gaat van de project-AI-ruimte en eventueel betaald verbruik af. De aanvraaglimieten zijn geen belofte van een vast maandbedrag. Verhoog limieten alleen na een bewuste keuze van de eigenaar.

## Onderhoud en verificatie

Werk publieke websitefeiten eerst bij in `client/src/content/site.ts`. De server selecteert de actuele inhoud uit deze bron. Voor de lokale kennisbank moeten de relevante bestaande items, bronverwijzingen en controledatums afzonderlijk blijven worden bijgewerkt.

Draai de bestaande kennisbank- en engine-regressies plus de nieuwe invoer-, service- en quotatests. Herhaalde tests gebruiken modeltestdubbels. Echte schrijftests gebruiken een geïsoleerde database of worden teruggedraaid. De afzonderlijke additieve quotamigratie bereidt uitsluitend de eigen quotatabel voor en voert geen andere Drizzle-migraties uit.
