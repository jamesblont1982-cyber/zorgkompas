# Fase 1 — Technische inventarisatie medewerkersbeheer

**Project:** Zorgkompas Groep — medewerkersportaal  
**Datum:** 8 december 2026  
**Status:** Inventarisatie afgerond; nog geen functionele wijzigingen uitgevoerd.

## Samenvatting

De bestaande portalarchitectuur heeft een bruikbare en veilige basis voor medewerkersbeheer:

- bestaande Manus OAuth-authenticatie;
- server-side sessiecontrole;
- expliciete portaltoegang met `pending`, `active` en `suspended`;
- rollen `employee` en `portal_admin`;
- server-side `portalProcedure` en `portalAdminProcedure`;
- privé documentopslag met signed download-URL's;
- bestaande adminroutes voor toegang, mededelingen, contacten, opleidingen en documenten.

De bestaande inrichting is **niet** ingericht voor lokale wachtwoorden, wachtwoordresets of eigen e-mailuitnodigingen. Medewerkers authenticeren via hun bestaande Manus-account. Een lokale wachtwoordfunctie bovenop OAuth zou een nieuwe authenticatielaag worden en is zonder bestaande, gecontroleerde providerfunctionaliteit niet verantwoord binnen de randvoorwaarden.

## 1. Authenticatie en accounts

De tabel `users` bevat een Manus OAuth-identificatie (`openId`), naam, e-mailadres, loginmethode en de bestaande applicatierol `user` of `admin`. Nieuwe gebruikers ontstaan via de bestaande OAuth-flow; er is geen lokale wachtwoordkolom en geen lokale wachtwoordverificatie.

Daarom zijn de volgende onderdelen nu niet beschikbaar:

- lokaal wachtwoord instellen;
- lokaal wachtwoord resetten;
- eigen uitnodigingsmail met wachtwoordlink;
- apart gebruikersnaam-/wachtwoordaccount binnen het portaal.

Een veilige toekomstige uitnodigingsprocedure kan alleen worden gebouwd als Manus OAuth daar een officiële uitnodigings- of accountprovisioningfunctie voor beschikbaar stelt. Anders kan de beheerder een bestaande Manus-account laten aanmelden en daarna expliciete portaaltoegang toekennen.

## 2. Bestaande portaaltoegang en rollen

`portal_access` koppelt één gebruiker aan één portaalrecord. De tabel bevat:

- status: `pending`, `active` of `suspended`;
- rol: `employee` of `portal_admin`;
- goedkeurende gebruiker;
- goedkeuringsdatum;
- aanmaak- en wijzigingsdatum.

De autorisatie wordt server-side afgedwongen:

- een gewone ingelogde gebruiker krijgt niet automatisch portaaltoegang;
- alleen een actieve portaltoegang geeft toegang tot interne inhoud;
- alleen een actieve `portal_admin` krijgt beheerprocedures;
- een gewone medewerker kan via directe URL's geen beheerprocedures aanroepen;
- autorisatiefalen sluit standaard af met `FORBIDDEN`.

Het bestaande applicatie-account met rol `admin` is een bootstrap-uitzondering en wordt als `portal_admin` behandeld. Dit account mag niet worden verwijderd of overschreven.

## 3. Bestaande beheerfuncties

De server bevat al admin-only routes voor:

- portaaltoegang toekennen, activeren, opschorten en rol instellen;
- mededelingen aanmaken, publiceren en archiveren;
- interne contacten aanmaken, zichtbaar maken/verbergen en archiveren;
- opleidingen/BHV/certificaten aanmaken, publiceren en archiveren;
- documenten uploaden, publiceren en archiveren.

De bestaande beheerinterface bevat hiermee een werkende basis voor portalinhoud. Een aparte professionele functie **Medewerkers beheren** met personeelsvelden als voornaam, achternaam, functie en werklocatie bestaat nog niet.

## 4. Documenten en opslag

Documentmetadata staat in `portal_documents`. De objectbestanden staan onder private storage. De opslaglaag:

- geeft geen private storage-key door aan de browser;
- blokkeert directe publieke private-storageweergave;
- maakt alleen na server-side autorisatie een signed download-URL;
- gebruikt maximaal 300 seconden voor downloads;
- zet `Cache-Control: no-store` op documentdownloadreacties;
- hanteert een uploadlimiet van 10 MB;
- accepteert PDF, Word, Excel en PowerPoint.

Medewerkers kunnen gepubliceerde documenten lezen en downloaden. Uploaden, publiceren, wijzigen en archiveren zijn server-side beperkt tot `portalAdminProcedure`.

## 5. Belangrijke afwijkingen ten opzichte van de opdracht

De volgende onderdelen moeten nog worden ontworpen en gebouwd:

1. een personeels-/medewerkersprofiel naast de bestaande OAuth-gebruiker;
2. een aparte functie **Medewerkers beheren**;
3. veilige koppeling van personeelsvelden aan een bestaand Manus-account;
4. een strikt model voor één hoofdbeheerder versus eventuele portal-admins;
5. een auditlog voor belangrijke beheeracties;
6. een gecontroleerde uitnodigings- of onboardingprocedure die geen wachtwoorden in het portaal verwerkt;
7. eventueel een officiële providerfunctie voor accountuitnodiging en wachtwoordinstelling.

De eis “inactieve accounts kunnen niet inloggen” moet worden gesplitst:

- toegang tot het medewerkersportaal kan server-side worden geblokkeerd met `suspended` of zonder actieve toegang;
- volledig blokkeren van het onderliggende Manus-account valt buiten de huidige portalfunctionaliteit en kan niet veilig worden nagebouwd zonder providerondersteuning.

## 6. Beveiligingsbeoordeling

De huidige portalinhoud en documentroutes hebben een passende server-side basis. De volgende beveiligingsprincipes moeten bij Fase 2 behouden blijven:

- nooit alleen knoppen verbergen in de frontend;
- elke mutatie via `portalAdminProcedure` blijven controleren;
- nooit OAuth-tokens, wachtwoorden of private storage-keys in portaldata opslaan;
- toegang standaard weigeren bij ontbrekende of ongeldige records;
- de bestaande hoofdbeheerder niet wijzigen of verwijderen;
- geen cliëntgegevens in personeelsrecords of portaalcontent opnemen;
- auditlogging toevoegen vóór grootschalig medewerkersbeheer wordt gebruikt.

## 7. Kostenbeoordeling

De inventarisatie laat geen noodzaak zien voor nieuwe maandelijkse diensten voor de bestaande portaalfuncties. De bestaande Manus-hosting, database, OAuth en private storage kunnen worden hergebruikt.

Een lokale wachtwoordserver, aparte e-maildienst of betaalde identity-provider zou buiten de afgesproken kosten- en architectuurvoorwaarden vallen en wordt daarom niet toegevoegd zonder afzonderlijke toestemming en technische onderbouwing.

## 8. Veilige voorgestelde vervolgfase

**Fase 2** kan veilig starten met een medewerkersregister dat uitsluitend bestaande Manus-gebruikers koppelt aan beheerde personeelsvelden, bijvoorbeeld:

- voornaam;
- achternaam;
- zakelijk e-mailadres;
- functie;
- werklocatie;
- interne accountnotitie of identificatie;
- portalstatus.

Daarbij blijft authenticatie bij Manus OAuth en blijft autorisatie server-side. De beheerder kan dan een bestaande gebruikersaccount koppelen, activeren of opschorten zonder wachtwoorden te verwerken.

Voor een echte uitnodigingsprocedure met eigen wachtwoord moet eerst worden bevestigd dat de bestaande Manus-authenticatie dit officieel ondersteunt. Zonder die bevestiging wordt die functie niet gebouwd.

## Conclusie

De huidige technische basis is voldoende om veilig verder te gaan met een medewerkersregister en uitgebreid beheer, mits de authenticatie bij Manus OAuth blijft. De gevraagde lokale wachtwoord- en uitnodigingsfunctie is op dit moment niet aanwezig en mag niet zelf worden nagebouwd. De bestaande hoofdbeheerder blijft intact. Fase 1 is daarmee afgerond; voor Fase 2 is afzonderlijke goedkeuring nodig.
