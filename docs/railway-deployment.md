# Zorgkompas Groep op Railway

Deze applicatie is voorbereid voor Railway als een doorlopende Node.js/Express-app. De bestaande `Dockerfile` bouwt de React-client en SSR-server en start `dist/index.js`.

## Vereisten

Maak in Railway een service aan vanuit deze projectmap of repository. Railway detecteert de root-`Dockerfile`. De applicatie luistert op `process.env.PORT` en heeft de healthcheck `/api/health`.

Stel daarna de volgende servicevariabelen in Railway in:

- `NODE_ENV=production`
- `DATABASE_URL` — MySQL-connection string voor de productieomgeving
- `MANUS_PROJECT_ID` — project-ID voor de bestaande Manus-authenticatie
- `MANUS_JWT_SECRET` — nieuw lang, willekeurig productiegeheim; gebruik niet het lokale ontwikkelgeheim
- `MANUS_OAUTH_API_URL` — OAuth-endpoint van de bestaande authenticatieomgeving
- `OWNER_OPEN_ID` — OpenID van de hoofdbeheerder
- `MANUS_API_URL` — bestaande Manus API-URL, wanneer opslag of platformfuncties dit vereisen
- `MANUS_API_KEY` — bestaande server-side API-sleutel, wanneer opslag of platformfuncties dit vereisen
- `MANUS_STORAGE_GATEWAY_MODE` — alleen instellen wanneer de bestaande opslaggateway dit vereist

De variabelen moeten in Railway worden ingesteld. Upload nooit `.env`-bestanden of echte geheimen naar Git, ZIP-archieven of een publieke repository.

## Database en bestanden

Maak een aparte productie-MySQL-database aan en voer de Drizzle-migraties uit voordat de productieomgeving voor medewerkers wordt geopend. Gebruik geen bestaande ontwikkel- of Manus-database zonder eerst een back-up en migratieplan te maken.

Documenten en certificaten worden via de bestaande private storage-integratie verwerkt. Gebruik geen lokaal containerbestandssysteem voor definitieve privébestanden. Railway-volumes of een S3-compatibele opslag kunnen alleen worden gebruikt na een expliciete opslagmigratie en controle van toegangsrechten.

## Testvolgorde

1. Deploy eerst naar een Railway-preview of aparte testomgeving.
2. Controleer `/api/health`.
3. Controleer de homepage, SSR-pagina’s en client-side navigatie.
4. Test inloggen met een bevoegde medewerker.
5. Test `portal_admin`, gewone medewerker, geblokkeerde en niet-goedgekeurde toegang.
6. Test documenten, certificaten, uploads en signed downloadlinks.
7. Controleer logs en databasefouten.
8. Koppel pas daarna het eigen domein.

## Domein en Microsoft 365

Pas bij de domeinmigratie alleen de website-records aan die Railway opgeeft, meestal `@` en `www`. Laat de Microsoft 365-records `MX`, `SPF`, `DKIM` en `DMARC` ongemoeid. De actieve nameservers staan momenteel bij Landingsite.ai, dus DNS-wijzigingen moeten daar worden uitgevoerd tenzij DNS eerst bewust wordt verhuisd.

Publiceer niet naar het productie-domein voordat de testomgeving en de e-mailrecords afzonderlijk zijn gecontroleerd.
