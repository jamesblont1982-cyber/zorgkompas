# Gecontroleerde kennisbank – Zorgkompas AI-assistent

Deze map bevat de **100% gratis, gecontroleerde kennisbank** van de digitale assistent van Zorgkompas Groep.

## Bestanden (Fase 2)
- `knowledgeTypes.ts`: datastructuur voor kennisbank-items, veiligheidsgrenzen en bronregistratie.
- `knowledgeBase.ts`: de Zorgkompas-specifieke gecontroleerde onderwerpen in 4 talen (`nl`, `en`, `ar`, `tr`) plus het volledige bronregister (`verifiedSourceInventory`) over alle officiële websitepagina's en de officiële `Aanmeldfactsheet` (PDF, versie 1.0, 5 december 2026). De Zorgkompas-items blijven vóór de algemene laag staan, zodat directe vragen over Zorgkompas voorrang houden.
- `generalYouthCareKnowledge.ts`: **7 aparte algemene onderwerpen** over jeugdhulp en zorg (basisvormen, toegang/verwijzing, 18 jaar, privacy/dossier, crisis/veiligheid, zorgbegrippen en klachten/inspraak). Elk item bevat vier talen, een controledatum, officiële externe bronlinks en expliciete grenzen. Antwoorden krijgen zichtbaar het label **Algemene informatie (niet Zorgkompas-specifiek)**.
- `../../../../docs/assistant-general-youth-care-sources.md`: onderhouds- en onderzoeksregister met de zeven domeinen, onderzoeksdatum, officiële URL's en herhaalregels voor broncontrole.
- `knowledgeGuardrails.ts`: **6 verplichte veiligheids- en privacygrenzen** (geen BSN/dossiers, geen diagnoses/indicaties, geen beschikbaarheids- of plaatsingsbeloftes, geen verzonnen tarieven, crisisverwijzing 112/113/Veilig Thuis, en bescherming tegen onbevestigde claims zoals `orthopedagoog` of `wakende nachtdienst`).

## Eenvoudig bijwerken
1. Pas bij wijzigingen op de website eerst het bijbehorende bronbestand in `client/src/content/` aan.
2. Werk voor Zorgkompas-feiten het betreffende item in `client/src/components/assistant/knowledgeBase.ts` bij en pas `verifiedAt` aan. Werk voor algemene jeugdzorginformatie `generalYouthCareKnowledge.ts` én het bronregister in `docs/assistant-general-youth-care-sources.md` bij.
3. Draai `pnpm vitest run server/assistant-knowledge.test.ts server/assistant-engine.test.ts` om automatisch te controleren dat de interne links en goedgekeurde officiële bronlinks geldig zijn, alle 4 talen gevuld zijn, de scheiding zichtbaar blijft en de veiligheidsgrenzen intact zijn.

## Fase 3: vraagbeantwoording en privacy

`assistantEngine.ts` is een deterministische client-side zoek- en intentiemotor. Er wordt geen externe LLM, API-key, cloud-AI-dienst, betaald abonnement of externe vraag naar bezoekersinhoud gebruikt. De antwoorden komen uitsluitend uit de Zorgkompas-items en de apart gemarkeerde `generalYouthCareKnowledge.ts`; bij onvoldoende zekerheid volgt een eerlijke doorverwijzing naar een medewerker.

De assistent bewaart alleen de lokale chatsessie in `sessionStorage` om routewisselingen binnen dezelfde browsersessie te ondersteunen. BSN-achtige invoer en gevoelige berichten worden vóór opslag vervangen door een privacyplaceholder. Een bezoeker kan de sessie wissen met de resetknop. Dit is geen volledige AVG-juridische beoordeling; Fase 4 werkt de zichtbare privacytransparantie van de website verder bij.
