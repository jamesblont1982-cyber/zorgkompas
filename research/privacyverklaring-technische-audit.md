# Technische audit privacyverklaring Zorgkompas Groep

Datum: 2026-12-07.

## Conclusie

De privacyverklaring sluit voor een groot deel aan op de actieve publieke website. De website gebruikt in de gecontroleerde runtime geen zichtbare cookies en geen actieve externe AI- of analytics-aanroep vanuit de projectcode. De belangrijkste afwijking is dat de privacyverklaring de lokale zoek- en FAQ-functies beschrijft, maar de lokale AI-assistent en diens tijdelijke `sessionStorage`-opslag niet expliciet benoemt. Daarnaast vermeldt de privacyverklaring dat analytics van het hostingplatform is ingeschakeld, terwijl dit vanuit de projectcode niet onafhankelijk kon worden vastgesteld; de hostingruntime is wel een externe component buiten de projectbron.

## Wat technisch is bevestigd

Het contactformulier verstuurt geen formulierdata naar de Zorgkompas-server. De code maakt uitsluitend een `mailto:`-concept in de eigen mailapp van de bezoeker. De bezoeker controleert en verstuurt zelf. Er is geen contact- of aanvraagendpoint in de publieke router aangetroffen. Dit komt overeen met de privacytekst over het e-mailconcept en met de zichtbare waarschuwing om geen dossier, BSN of medische informatie via gewone e-mail of WhatsApp te delen.

De zoekfunctie draait client-side. Zoekwoorden worden tijdens het typen in React-state verwerkt en niet naar een zoek- of AI-endpoint gestuurd. De zoekcomponent vermeldt zelf dat de zoekterm niet wordt bewaard. Tijdens een runtimecontrole was geen netwerkverzoek zichtbaar bij een lokale zoekactie.

De voorleesfunctie gebruikt de lokale browser-/toestelstem en leest geen formulierinvoer volgens de projecttekst. De leesinstellingen worden in geheugen beheerd; er is in de geteste publieke runtime geen lokale opslag voor deze instellingen gezien.

De AI-assistent draait volgens `assistantEngine.ts` en de kennisbanknotitie volledig lokaal in de browser. Er werd bij een testvraag geen netwerkverzoek naar OpenAI, ChatGPT, Manus AI of een andere chatdienst gezien. De assistent gebruikt wel `sessionStorage` met sleutel `zorgkompas-assistant-session-v1` om taal, doelgroep en chatberichten tijdelijk te bewaren tijdens dezelfde browsersessie. Een testvraag werd daar als leesbare chattekst opgeslagen. Gevoelige berichten die door de guardrails worden herkend, worden vóór opslag vervangen door een privacyplaceholder; dit is geen garantie dat iedere persoonlijke formulering automatisch wordt herkend.

De runtimecontrole op de preview zag geen cookies, geen localStorage-items en alleen de sessiesleutel van de assistent. De site laadt daarnaast het externe Manus-runtimebestand `https://files.manuscdn.com/manus-web-dev-runtime/prod/runtime.js`. Dat bestand behoort niet tot de Zorgkompas-projectcode; eventuele platformtelemetrie of foutafhandeling ervan moet bij de hostingprovider worden bevestigd. De projectcode bevat daarnaast ongebruikte generieke componenten die cookies of localStorage kunnen gebruiken, maar die werden niet als actief gedrag van de publieke website waargenomen.

## Waar de privacyverklaring moet worden aangepast of gecontroleerd

1. Voeg expliciet toe dat de lokale AI-assistent vragen en antwoorden tijdelijk in `sessionStorage` op het apparaat kan bewaren om de chat bij routewisselingen te behouden, en dat de bezoeker de sessie met de resetknop kan wissen. Vermeld dat bezoekers geen persoonsgegevens, BSN, dossierinformatie of medische gegevens moeten invoeren.

2. Maak duidelijk dat de lokale zoekfunctie, de FAQ-hulp en de AI-assistent verschillende functies zijn. De huidige tekst noemt zoek- en FAQ-functies, maar niet de AI-assistent die op de website zichtbaar is.

3. Controleer de claim over hostinganalytics. De privacyverklaring zegt dat de analyticsfunctie van het hostingplatform is ingeschakeld, maar de projectbron bevat geen analytics-SDK, trackingpixel, gtag, Plausible-, Matomo- of vergelijkbare aanroep. Vraag Manus/WebDev of het hostingplatform platformstatistieken of telemetrie verwerkt, welke gegevens daarvoor worden gebruikt, wat de grondslag is en hoe lang gegevens worden bewaard.

4. Controleer cookies buiten de publieke runtime. In een schone browsercontext werden geen cookies gezet. De bron bevat wel algemene auth/sidebar-componenten met cookie- of opslaglogica, maar die zijn in de actieve publieke route niet waargenomen. Een productiecontrole na de uiteindelijke domeinmigratie blijft nodig.

5. Controleer externe diensten en doorgiften. De website bevat links naar WhatsApp, LinkedIn, Google Maps, JeugdStem, BIG, SKJ, HKZ, SBB, Klachtenportaal Zorg en andere externe sites. Een gewone klik naar een externe site is iets anders dan een ingebedde dienst, maar de privacyverklaring moet eventuele gegevensdoorgifte of externe verzoeken bij het openen van zulke diensten correct beschrijven.

## Beoordeling per onderdeel

- Contactformulier: sluit aan; het maakt alleen een e-mailconcept. De mailprovider verwerkt het daadwerkelijke bericht nadat de bezoeker zelf verzendt.
- Lokale zoekfunctie: sluit aan; geen netwerkverzending of opslag waargenomen.
- FAQ-functie: sluit grotendeels aan; lokale verwerking, maar gezamenlijke uitleg met de assistent kan duidelijker.
- AI-assistent: gedeeltelijke afwijking; lokale verwerking klopt, maar `sessionStorage` en de zichtbare assistent ontbreken als expliciete privacyuitleg.
- Analytics: niet volledig verifieerbaar uit de projectcode; hostingclaim moet bij Manus worden bevestigd.
- Cookies: geen actieve cookies waargenomen in de publieke runtime; productie- en platformcookies moeten na domeinpublicatie opnieuw worden gecontroleerd.
- Externe links: privacytekst benoemt WhatsApp en LinkedIn, maar moet worden getoetst aan alle actieve externe embeds of scripts.

## Bronnen

- Projectcode: `client/src/components/assistant/assistantEngine.ts`, `client/src/components/assistant/ZorgkompasAssistant.tsx`, `client/src/components/search/SiteSearch.tsx`, `client/src/components/site/Contact.tsx`, `client/src/lib/contact-draft.ts`.
- Publieke privacyverklaring: `https://8328-isfsh9amsv8sn0zc6d9hz-322bd31a.us5.manus.computer/privacy`.
- Autoriteit Persoonsgegevens, cookies: `https://www.autoriteitpersoonsgegevens.nl/themas/internet-slimme-apparaten/cookies/cookies-en-uw-organisatie-zorg-voor-een-goed-beleid`.
