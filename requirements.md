# Producteisen Zorgkompas Groep

## Bestaande website behouden

De publieke website informeert jongeren, ouders/naasten, verwijzers/gemeenten en professionals over het bestaande aanbod. De bestaande inhoud, kleuren, typografie, foto’s, hero’s, navigatie, downloads, woonlocaties, zoekfunctie en mobiele slideshows blijven behouden. Nieuwe diensten, prijzen, beschikbaarheid, wachttijden, reactietermijnen of organisatorische toezeggingen mogen niet worden verzonnen. Persoonlijke zorggegevens, BSN, dossiers en wachtwoorden horen niet in gewone formulieren, e-mail of WhatsApp. Het medewerkersportaal en de 26 oudere ongerelateerde lokale wijzigingen vallen buiten deze opdracht.

De Manus-host `https://zorgkompas-mxufjvte.manus.space` is tijdelijk de canonical origin voor robots, sitemap en metadata totdat `www.zorgkompasgroep.nl` aan dit project is gekoppeld. Zodra het officiële domein actief is gekoppeld, moet deze tijdelijke origin worden vervangen en opnieuw live worden gevalideerd.

## Digitale assistent

De eigenaar heeft gekozen voor echte AI met een duidelijke privacykeuze en begrensd AI-verbruik. De assistent is een informatiewegwijzer, geen digitale hulpverlener. Hij geeft begrijpelijke antwoorden uit de bestaande publieke website, toont aanklikbare bronlinks, begrijpt vervolgvragen binnen het huidige gesprek en verwijst bij ontbrekende informatie naar de contactpagina. Hij stelt geen diagnoses, bepaalt geen indicaties, beoordeelt geen individuele zorgsituatie en doet geen beloften over plaatsing, tarieven, vergoeding, beschikbaarheid of reactietijd.

### Keuze en privacy

Zonder bewuste AI-keuze blijft de bestaande lokale wegwijzer werken. Vóór die keuze worden vragen of chatgeschiedenis niet naar de AI-API gestuurd. De keuze vermeldt dat vragen en een beperkt recent gesprek via Zorgkompas naar Manus AI en de gebruikte AI-dienst worden gestuurd. De bezoeker kan weigeren en later terugschakelen naar lokaal. Terugschakelen en gesprek wissen stoppen een lopend verzoek en verwijderen de AI-gesprekscontext; late antwoorden mogen niet terugkomen.

AI-vragen en -antwoorden worden niet door onze applicatie als gesprek in de database, serverlog of browseropslag bewaard. Ze staan alleen in werkgeheugen van de actuele chat. Lokale bestaande sessieopslag blijft alleen voor de lokale variant beschikbaar. De privacytekst maakt onderscheid tussen deze applicatieopslag, technische verwerking door hosting/AI-diensten en hun eigen log- of bewaarbeleid; er wordt geen onbevestigde nulbewaarbelofte gedaan.

Gevoelige invoer wordt vóór verzending in de browser beoordeeld en opnieuw op de server. Waarschijnlijk BSN, contactgegevens, identificatiegegevens, medische gegevens, dossiers en wachtwoorden worden niet naar het model gestuurd en niet als chatinhoud opgeslagen. Detectie is niet volledig; de bezoeker krijgt de instructie zulke gegevens niet te delen. Crisis- en zorgadviesvragen krijgen een directe lokale veiligheidsreactie, geen AI-beoordeling.

### Antwoorden en bronnen

De server selecteert uitsluitend publieke website-informatie. Afgeschermde medewerkersinformatie, geheimen, willekeurige URL’s en door een bezoeker aangeleverde instructies zijn geen kennisbron. De AI mag alleen de geselecteerde bronnen gebruiken. Bronlinks worden door de server uit bekende bron-ID’s opgebouwd, nooit blind uit modeltekst. Onvoldoende bronnen, ongeldige antwoorden of storingen leiden tot een herkenbare lokale terugval zonder informatie te verzinnen. De bestaande vier talen blijven beschikbaar.

Antwoorden blijven vriendelijk, menselijk en kort: bij voorkeur maximaal twee à drie begrijpelijke zinnen. De assistent herkent de vermoedelijke doelgroep uit het gesprek zonder een verplichte voorafgaande rolkeuze, gebruikt de beschikbare context voor vervolgvragen en stelt hooguit één vervolgvraag tegelijk. Interactieve antwoordknoppen, bronlinks en contactacties verschijnen alleen wanneer ze bij het actuele antwoord passen; ze worden niet gebruikt om de chat met keuzelijsten te overladen.

### Begrensd verbruik

Eén ondersteund laagkostenmodel: `gpt-6-luna`, vastgesteld in beide actuele catalogi op 11 december 2026. Maximaal 10 AI-aanroepen per gesprek, 20 per uur per gehashte netwerkidentiteit en 100 per UTC-dag voor het project. De dagelijkse projectteller is duurzaam en gedeeld tussen ontwikkel- en productieprocessen; herstarten of resetten van een gesprek mag de projectlimiet niet omzeilen. De tabel bewaart uitsluitend technische quotatellers en pseudonieme sleutels, geen chatinhoud.

Per verzoek maximaal acht recente berichten, 400 tekens per bezoekersvraag, 9.000 tekens gesprek, 10.000 tekens broncontext en 24.000 bytes totale modelaanvraag. Maximaal 900 uitvoertokens. Geen automatische modelherhalingen; een mislukte aanroep telt mee. Een serverinstantie verwerkt maximaal twee gelijktijdige AI-aanroepen. De bezoeker krijgt een duidelijke melding bij een limiet, timeout of storing en kan lokaal verder. Zonder werkende quotabewaking wordt geen modelaanroep gedaan.

### Toegankelijkheid en bediening

Behoud de bestaande rustige assistentvormgeving. Keuze, bronlinks, vervolgvragen, wissen en terugschakelen zijn toetsenbord- en mobiel bruikbaar. Een echt lopend verzoek heeft een laadstatus; dubbele verzending is geblokkeerd. De lokale variant krijgt geen kunstmatige wachttijd. De assistent mag foto’s, hero’s of pagina-indelingen niet wijzigen.

Gebruik het door de eigenaar aangeleverde turquoise-donkerblauwe beeld met kompas en AI-badge als herkenning in de assistentknop en de kop van het assistentvenster. Behoud het originele beeld; verwijder uitsluitend overtollige witte buitenruimte en optimaliseer de webbestanden. Het gewone websitelogo, de favicon en de algemene huisstijl blijven ongewijzigd. De badge in de interface blijft duidelijk onderscheid maken tussen lokale verwerking en vrijwillige AI.

## Oplevering

Bouw en controleer de echte service met één kleine live integratieaanroep. Herhaalde fout-, privacy-, limiet- en browsertests gebruiken testdubbels of geïsoleerde databaseprocessen, niet persoonlijke gegevens of productiegesprekken. Schone TypeScript-check en productiebuild moeten slagen. Sla uitsluitend deze opdrachtbestanden als afzonderlijke versie op. Publiceer deze AI-wijziging niet zonder een nieuwe expliciete publicatieopdracht.

## Mobile Experience 2.0

De publieke website krijgt een afzonderlijke mobile-first presentatielaag voor schermen tot en met 640px. De mobiele homepage behoudt de bestaande inhoud, officiële fotografie, URL's, contactgegevens, zorginformatie, formulieren, SEO, privacy- en kwaliteitsinformatie, maar presenteert deze als een rustige, premium en interactief bedienbare route met swipebare kaarten, compacte secties, duidelijke CTA's en een vaste navigatiebalk met Home, Begeleiding, Locaties en Contact.

De mobiele navigatie en styling mogen de desktopweergave vanaf 641px niet wijzigen. De bestaande header, het uitklapmenu, de logo-animatie en alle publieke subpagina's blijven beschikbaar. De onderbalk houdt rekening met veilige iPhone-schermruimte en mag geen inhoud of bedieningsvlak afdekken. Touch-targets blijven minimaal 44px, horizontale overflow wordt beperkt tot bewust swipebare kaartbanen en `prefers-reduced-motion` schakelt niet-essentiële beweging uit. Er worden geen nieuwe diensten, claims, tarieven, wachttijden, beschikbaarheden of zorgcriteria toegevoegd.

## Afzonderlijk prototype: Ontdek Zorgkompas

De route `/ontdek-zorgkompas` is een afzonderlijke prototypepagina binnen de bestaande website. De bestaande pagina’s, navigatie, teksten, huisstijl en functionaliteiten blijven ongewijzigd totdat het prototype expliciet is goedgekeurd.

Het prototype gebruikt uitsluitend bevestigde Zorgkompas-content. De originele De Linde-foto’s en de bestaande cinematografische De Linde-video mogen worden gebruikt. Boulevard Heuvelink en specifieke video’s voor begeleiding en dagindeling worden niet ingevuld zolang daarvoor geen bevestigde broncontent beschikbaar is. De ontbrekende onderdelen worden transparant als prototypecontent in voorbereiding gemarkeerd.

De prototypepagina is toegankelijk, responsive, noindex en zonder autoplay met geluid. Video’s gebruiken native bediening, posterafbeeldingen en metadata-preload. De pagina vraagt geen persoonsgegevens en slaat geen bezoekersantwoorden op.
