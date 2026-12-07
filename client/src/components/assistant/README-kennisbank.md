# Gecontroleerde kennisbank – Zorgkompas AI-assistent

Deze map bevat de **100% gratis, gecontroleerde kennisbank** van de digitale assistent van Zorgkompas Groep.

## Bestanden (Fase 2)
- `knowledgeTypes.ts`: datastructuur voor kennisbank-items, veiligheidsgrenzen en bronregistratie.
- `knowledgeBase.ts`: **22 gecontroleerde onderwerpen** in 4 talen (`nl`, `en`, `ar`, `tr`) plus het volledige bronregister (`verifiedSourceInventory`) over alle officiële websitepagina's en de officiële `Aanmeldfactsheet` (PDF, versie 1.0, 5 december 2026).
- `knowledgeGuardrails.ts`: **6 verplichte veiligheids- en privacygrenzen** (geen BSN/dossiers, geen diagnoses/indicaties, geen beschikbaarheids- of plaatsingsbeloftes, geen verzonnen tarieven, crisisverwijzing 112/113/Veilig Thuis, en bescherming tegen onbevestigde claims zoals `orthopedagoog` of `wakende nachtdienst`).

## Eenvoudig bijwerken
1. Pas bij wijzigingen op de website eerst het bijbehorende bronbestand in `client/src/content/` aan.
2. Werk daarna het betreffende item in `client/src/components/assistant/knowledgeBase.ts` bij en pas `verifiedAt` aan.
3. Draai `pnpm vitest run server/assistant-knowledge.test.ts` om automatisch te controleren dat alle links bestaan, alle 4 talen gevuld zijn, alle aantallen/registraties kloppen en geen verboden claims voorkomen.

## Fase 3: vraagbeantwoording en privacy

`assistantEngine.ts` is een deterministische client-side zoek- en intentiemotor. Er wordt geen externe LLM, API-key, cloud-AI-dienst, betaald abonnement of externe vraag naar bezoekersinhoud gebruikt. De antwoorden komen uitsluitend uit `knowledgeBase.ts`; bij onvoldoende zekerheid volgt een eerlijke doorverwijzing naar een medewerker.

De assistent bewaart alleen de lokale chatsessie in `sessionStorage` om routewisselingen binnen dezelfde browsersessie te ondersteunen. BSN-achtige invoer en gevoelige berichten worden vóór opslag vervangen door een privacyplaceholder. Een bezoeker kan de sessie wissen met de resetknop. Dit is geen volledige AVG-juridische beoordeling; Fase 4 werkt de zichtbare privacytransparantie van de website verder bij.
