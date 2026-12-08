# Fase 1 – Technische inventarisatie personeelsportaal

**Project:** Zorgkompas Groep  
**Werkmap:** `/home/ubuntu/zorgkompas`  
**Datum:** 8 december 2026  
**Status:** afgerond ter controle; er is nog geen portaalcode toegevoegd en niets gepubliceerd.

## 1. Samenvatting

Het bestaande Zorgkompas-project bevat voldoende bestaande technische bouwstenen om een minimaal, professioneel personeelsportaal te bouwen zonder een nieuwe maandelijkse dienst, betaalde plugin of aparte externe software te activeren.

De bestaande Manus WebDev-omgeving bevat:

- een Express-server met runtimepoort 3000;
- bestaande Manus OAuth-authenticatie en sessiecontrole;
- een beheerde MySQL-database via Drizzle ORM;
- bestaande tRPC-serverroutes;
- bestaande Manus private storage-helpers voor afgeschermde bestanden;
- bestaande responsive React/TypeScript/Vite-frontend;
- bestaande Zorgkompas-huisstijl en websitecomponenten.

De belangrijkste beperking is dat de huidige autorisatie nog slechts twee rollen kent: `user` en `admin`. Iedere ingelogde gebruiker kan in de huidige basisopzet als gewone gebruiker worden herkend, maar er bestaat nog geen medewerkers-allowlist, personeelsrol of beheer van portaalrechten. Dat moet vóór het toevoegen van interne documenten worden opgelost.

## 2. Bestaande authenticatie en autorisatie

### Wat al aanwezig is

- Manus OAuth-login en logout-flow.
- Server-side sessiecontrole via de bestaande tRPC-context.
- `protectedProcedure` die een niet-ingelogde gebruiker blokkeert.
- `adminProcedure` die uitsluitend gebruikers met de bestaande rol `admin` toestaat.
- Gebruikers worden in de bestaande `users`-tabel opgeslagen met onder meer `openId`, naam, e-mail, rol en laatste login.
- De bestaande OAuth-cookie- en state-flow blijft herbruikbaar.

### Wat nog ontbreekt

- Een afzonderlijke rol of status voor medewerkers.
- Een goedgekeurde medewerkerslijst of uitnodigings-/toelatingsproces.
- Een onderscheid tussen bijvoorbeeld medewerker, portaalbeheerder en eventueel hoofdbeheerder.
- Een veilige procedure voor het intrekken van toegang.
- Een beheerfunctie om alleen bevoegde beheerders mededelingen, documenten, contacten en opleidingen te laten wijzigen.

### Veilige minimale oplossing

Ik adviseer een aparte tabel voor portaaltoegang, gekoppeld aan de bestaande gebruiker. De toegang wordt dan niet alleen bepaald door “ingelogd”, maar door een expliciete goedkeuring:

- `pending`: nog geen toegang;
- `active`: toegang tot het medewerkersportaal;
- `suspended`: toegang geblokkeerd;
- eventueel een beperkte rolverdeling zoals `employee` en `portal_admin`.

De backend controleert deze status op iedere portaalquery en iedere documentdownload. De frontend verbergt alleen onderdelen voor gebruiksgemak; de echte beveiliging vindt server-side plaats.

## 3. Database en inhoud

### Bestaande situatie

De database bevat op dit moment alleen de basisgebruikerstabel. Er zijn nog geen portaal-, document-, mededelingen-, contact- of opleidingstabellen.

### Voorgestelde tabellen

De volgende beperkte structuur is voldoende voor de eerste versie:

- `portal_access`: koppeling met gebruiker, status, rol, goedgekeurd door, tijdstempels;
- `portal_announcements`: titel, tekst, publicatiestatus, publicatie- en wijzigingsdatum;
- `portal_contacts`: naam/functie, afdeling, telefoon/e-mail, volgorde en zichtbaarheid;
- `portal_training`: opleiding/certificaat, omschrijving, geldigheid of herhaling, link of documentverwijzing;
- `portal_documents`: titel, categorie, beschrijving, versie, zichtbaarheid, opslagkey, MIME-type, bestandsgrootte en wijzigingsdatum.

Er wordt in deze structuur geen cliëntdossier, BSN, medische informatie of cliëntidentificerende inhoud opgenomen.

## 4. Documentopslag en downloads

### Bestaande mogelijkheid

De code bevat expliciete private-storagehelpers:

- bestanden kunnen onder `private/` worden opgeslagen;
- private objecten worden niet via de publieke storage-proxy aangeboden;
- een backend kan na authenticatie en autorisatie tijdelijk een ondertekende download-URL uitgeven;
- de opslag- en downloadlaag gebruikt bestaande Manus/Forge-configuratie en vereist geen nieuw opslagabonnement.

De storage-proxy weigert directe publieke toegang tot paden onder `private/`. Dat is de juiste basis voor interne protocollen, formulieren en werkinstructies.

### Vereiste implementatieregels

1. Interne documenten komen niet in `client/public` en niet in een publiek webpad.
2. Alleen een database-objectkey wordt opgeslagen; niet een permanent openbaar bestandspad.
3. Elke download gaat via een beschermde serverroute.
4. De server controleert sessie, medewerkersstatus en documentzichtbaarheid vóór het uitgeven van een tijdelijke URL.
5. Bestandsnamen en metadata worden genormaliseerd; uploadtypes en maximale bestandsgrootte worden beperkt.
6. Uploaden, vervangen en verwijderen wordt uitsluitend aan `portal_admin` toegestaan.
7. Er komt geen clientgegevensopslag in documenten zonder afzonderlijke, expliciete opdracht en privacybeoordeling.

### Beperking

De bestaande storage-laag maakt veilige downloads technisch mogelijk, maar de actuele opslagquota, retentie en eventuele gebruiksgrenzen van het bestaande Manus-plan zijn niet als afzonderlijke prijs- of quota-informatie in de broncode zichtbaar. Daarom kan ik bevestigen dat er geen nieuwe opslagdienst nodig is, maar niet garanderen dat onbeperkte opslag binnen het bestaande plan valt. Voor een eerste bibliotheek met kleine interne documenten is dit de meest kostenarme route.

## 5. Shiftbase en ZilliZ

Voor de eerste versie is een directe externe koppeling veilig en passend:

- een tegel of knop naar de officiële loginomgeving;
- openen in een nieuw tabblad;
- duidelijke externe-linkaanduiding;
- geen wachtwoorden, tokens of cliëntgegevens in Zorgkompas opslaan;
- geen iframe, scraping of zelfgebouwde loginlaag;
- geen API-integratie voordat officiële documentatie, toegangsgegevens en eventuele kosten zijn bevestigd.

De exacte officiële URL’s moeten vóór implementatie worden bevestigd of gecontroleerd. Ik zal geen URL raden die medewerkers naar een onjuiste of mogelijk onveilige omgeving kan sturen.

## 6. Voorgestelde portaalarchitectuur

### Medewerkersroute

Een aparte beveiligde route, bijvoorbeeld `/medewerkers`, die:

- de bestaande Zorgkompas-huisstijl gebruikt;
- op mobiel, tablet en desktop responsive is;
- eerst sessie en portaaltoegang controleert;
- geen portaalinhoud rendert vóór die controle;
- bij geen toegang een neutrale melding toont zonder interne informatie prijs te geven.

### Hoofdonderdelen

1. **Shiftbase** – directe veilige koppeling.
2. **ZilliZ** – directe veilige koppeling.
3. **Documenten** – categorieën voor protocollen, formulieren en werkinstructies, met beveiligde tijdelijke downloads.
4. **Mededelingen** – interne berichten met publicatie- en wijzigingsdatum.
5. **Contactgegevens** – alleen interne contactinformatie die expliciet voor medewerkers bedoeld is.
6. **Opleidingen & certificaten** – BHV, opleidingen en belangrijke certificaten; aanvankelijk als overzicht en eventueel verwijzing naar een document.

### Beheer

Beheerfuncties worden niet via publieke frontend-logica beveiligd, maar via server-side `portal_admin`-controles. Alleen bevoegde beheerders kunnen inhoud publiceren, wijzigen of verwijderen.

## 7. Kostenbeoordeling

### Geen nieuwe terugkerende kosten nodig voor

- frontendontwikkeling;
- serverroutes;
- database-tabellen;
- Manus OAuth-hergebruik;
- directe links naar Shiftbase en ZilliZ;
- private opslag via de al aanwezige storage-laag, voor zover binnen bestaande quota;
- responsive UI-componenten en iconen uit de bestaande codebase.

### Niet inbegrepen of nog niet te garanderen

- een nieuw Shiftbase- of ZilliZ-abonnement;
- betaalde API-integraties of SSO-add-ons van die leveranciers;
- onbeperkte opslag buiten het bestaande Manus-plan;
- automatische e-mails, sms, MFA of aparte back-updienst;
- koppeling met cliëntdossiers of automatische synchronisatie.

De minimale versie blijft binnen de gevraagde budgetvoorwaarde zolang we bestaande accounts, bestaande hosting, de bestaande database en bestaande storage gebruiken en geen nieuwe leverancier activeren.

## 8. Privacy- en veiligheidsrisico’s

### Belangrijkste risico’s

- Een ingelogde maar niet-goedgekeurde gebruiker mag geen portaaldata zien.
- Een private storage-key mag niet rechtstreeks naar de browser of in publieke HTML terechtkomen.
- Externe Shiftbase- en ZilliZ-links mogen geen verborgen credentials of cliëntgegevens in URL-parameters bevatten.
- Mededelingen, contacten en documenten kunnen interne informatie bevatten en moeten daarom standaard achter medewerkersautorisatie staan.
- Beheeracties moeten server-side worden gecontroleerd en bij voorkeur worden gelogd.

### Expliciet uitgesloten

- cliëntdossiers;
- BSN’s;
- medische gegevens;
- wachtwoorden van externe systemen;
- automatische data-import vanuit Shiftbase of ZilliZ zonder afzonderlijke goedkeuring en beveiligingsbeoordeling.

## 9. Fase-indeling na goedkeuring

**Fase 2 – autorisatiebasis:** medewerkersstatus, portaalrollen, beveiligde route en server-side guards.  
**Fase 3 – portaal-shell:** responsive layout, navigatie en tegels voor Shiftbase/ZilliZ.  
**Fase 4 – inhoud:** mededelingen, contacten, opleidingen en certificaten.  
**Fase 5 – documenten:** metadata, private uploads en beveiligde tijdelijke downloads.  
**Fase 6 – beheer en testen:** beheerschermen, foutafhandeling, mobiele/tablet/desktopcontrole en security-regressietest.  
**Fase 7 – gebruikerscontrole:** preview tonen; pas na expliciete toestemming publiceren.

Elke fase wordt afzonderlijk gecontroleerd. Er wordt niet automatisch gepubliceerd en er wordt niets gecommit of gepusht zonder afzonderlijke toestemming.

## 10. Besluit voor Fase 1

**Technisch oordeel:** haalbaar binnen de bestaande omgeving en zonder nieuwe maandelijkse dienst, mits de eerste versie beperkt blijft tot bestaande hosting, database, OAuth, private storage en directe externe links.

**Niet veilig om zonder aanvullende autorisatie te doen:** interne documenten of andere portaalinhoud alleen achter een generieke “ingelogd”-controle plaatsen.

**Aanbevolen volgende stap:** eerst de autorisatiebasis bouwen en testen; daarna pas portaalinhoud en documenten toevoegen.

**Goedkeuring nodig:** ja. Na goedkeuring van dit Fase 1-rapport kan Fase 2 worden uitgevoerd. Tot die tijd blijft de bestaande website ongewijzigd.
