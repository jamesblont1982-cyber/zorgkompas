# Microsoft Graph configureren voor het medewerkersportaal

Deze handleiding beschrijft twee afzonderlijke Graph-flows in het Zorgkompas-medewerkersportaal:

1. de bestaande server-to-serverflow voor systeemmails zoals uitnodigingen en wachtwoordresetmails;
2. de persoonlijke delegated OAuth-flow waarmee iedere medewerker het eigen Microsoft 365-account koppelt voor Mail en Agenda.

De persoonlijke flow slaat Microsoft-wachtwoorden nooit op. Access tokens, refresh tokens en de MSAL-cache blijven server-side en versleuteld; de browser krijgt alleen de eigen geschoonde mail-, agenda- en koppelstatusgegevens.

De koppeling gebruikt de bestaande mailbox die je als afzender instelt. Microsoft Graph `sendMail` vereist de machtiging `Mail.Send` als **Application permission**. Microsoft Graph accepteert een geslaagde verzendaanvraag met HTTP-status `202 Accepted`; die status betekent dat Exchange de aanvraag heeft aangenomen, niet dat de mail al bij de ontvanger is afgeleverd.

## Persoonlijke Microsoft 365-flow: actuele serverconfiguratie

De persoonlijke medewerkerflow gebruikt dezelfde Entra-appregistratie alleen als confidential web client met delegated permissions. Controleer in **API permissions** dat tenant-adminconsent is verleend voor:

```text
Calendars.ReadWrite
email
Mail.ReadWrite
Mail.Send
offline_access
openid
profile
User.Read
```

Gebruik als Web redirect URI exact:

```text
https://zorgkompas-mxufjvte.manus.space/api/m365/callback
```

Voor een echte lokale OAuth-test moet daarnaast een lokale redirect URI in dezelfde appregistratie staan, bijvoorbeeld:

```text
http://localhost:3000/api/m365/callback
```

De server heeft voor de persoonlijke flow deze waarden nodig in de beveiligde runtimeconfiguratie:

```dotenv
M365_TENANT_ID=<Directory-tenant-ID>
M365_CLIENT_ID=<Application-client-ID>
M365_CLIENT_SECRET=<waarde-van-de-client-secret>
M365_REDIRECT_URI=https://zorgkompas-mxufjvte.manus.space/api/m365/callback
M365_TOKEN_ENCRYPTION_KEY=<lange-willekeurige-serverkey>
```

De code gebruikt Authorization Code Flow met PKCE, een eenmalige state/nonce en uitsluitend persoonlijke Graph-routes onder `/me`. De volgende stap vóór productie-inbedrijfstelling is de additive Drizzle-migratie voor `m365_connections`, `m365_oauth_states` en `m365_token_caches` op de gedeelde database. Die migratie is bewust nog niet uitgevoerd. Voer daarna met een tijdelijk testaccount deze beperkte ketentest uit: `Koppel Microsoft 365` → Entra-login → eigen inbox → eigen agenda → verzenden/beantwoorden → ontkoppelen. Test nooit met een mailbox van een collega en zet geen token in logs.

## Wat vooraf nodig is

Je hebt nodig:

- beheerrechten in de juiste Microsoft Entra-tenant;
- een bestaande Microsoft 365-mailbox die als afzender mag worden gebruikt;
- de tenant-ID;
- een nieuwe appregistratie in Microsoft Entra ID;
- een client-ID;
- een client secret of, bij voorkeur voor een strengere productie-inrichting, een certificaat/federated credential;
- tenant-adminconsent voor `Mail.Send` als applicatiemachtiging;
- veilige opslag voor de vier productievariabelen.

De Microsoft 365-mailbox, de Graph-machtiging en eventuele Exchange-beperkingen vallen onder de bestaande Microsoft 365-licenties en tenantconfiguratie. De Graph API maakt een ontbrekende mailbox of vereiste licentie niet automatisch beschikbaar.

## 1. Registreer de applicatie

1. Open het [Microsoft Entra admin center](https://entra.microsoft.com).
2. Controleer rechtsboven of de juiste tenant is geselecteerd.
3. Ga naar **Identity → Applications → App registrations**.
4. Kies **New registration**.
5. Gebruik bijvoorbeeld deze naam:

   `Zorgkompas Medewerkersportaal Mail`

6. Kies bij **Supported account types** voor **Accounts in this organizational directory only**.
7. Laat **Redirect URI** leeg. Deze koppeling gebruikt de client-credentialsflow en geen interactieve gebruikerslogin.
8. Kies **Register**.
9. Noteer op het overzichtsscherm:
   - **Directory (tenant) ID**;
   - **Application (client) ID**.

Gebruik de **Application (client) ID** als `M365_CLIENT_ID`. Gebruik de **Directory (tenant) ID** als `M365_TENANT_ID`.

## 2. Voeg alleen de benodigde Graph-machtiging toe

1. Open binnen de nieuwe appregistratie **API permissions**.
2. Kies **Add a permission**.
3. Kies **Microsoft Graph**.
4. Kies **Application permissions**. Kies dus niet **Delegated permissions**.
5. Zoek naar `Mail.Send`.
6. Vink uitsluitend **Mail.Send** aan.
7. Kies **Add permissions**.
8. Kies **Grant admin consent for [tenantnaam]**.
9. Bevestig de toestemming als Microsoft daarom vraagt.

Voor de afzonderlijke systeemmailflow gebruikt de applicatie geen `Mail.Read`, `Mail.ReadWrite` of agenda-permissies. De persoonlijke medewerkerflow hierboven gebruikt wél de gedelegeerde Mail- en Agenda-permissies; verwijder die niet uit de Entra-appregistratie.

## Legacy Outlook Calendar: niet gebruiken voor de persoonlijke medewerkerflow

De onderstaande app-only configuratie is historische documentatie van een eerdere tussenfase en hoort niet bij de actuele persoonlijke Outlook-koppeling. De actuele portalagenda gebruikt de persoonlijke OAuth-verbinding en Graph `GET /me/calendarView`; er wordt geen mailboxadres uit de browser aangenomen en er wordt geen `/users/{mailbox}/calendarView` gebruikt in de persoonlijke medewerkerflow.

Gebruik de volgende legacy-variabelen daarom niet voor de nieuwe persoonlijke koppeling en voeg geen app-only mailboxmapping toe:

```dotenv
M365_CALENDAR_ENABLED=true
M365_CALENDAR_PERMISSION=Calendars.Read
M365_CALENDAR_USER_MAPPING=businessEmail
```

Mochten deze variabelen nog in een oude omgeving bestaan, verwijder of deactiveer ze pas na controle van eventuele andere legacy-consumers. Ze zijn geen onderdeel van de persoonlijke OAuth-configuratie.

## 3. Maak een client secret aan

1. Open **Certificates & secrets**.
2. Kies **New client secret**.
3. Geef de secret een herkenbare omschrijving, bijvoorbeeld:

   `Zorgkompas productie mail`

4. Kies een beperkte geldigheidsduur volgens het interne beveiligingsbeleid.
5. Kies **Add**.
6. Kopieer direct de kolom **Value**.

De waarde is daarna niet opnieuw volledig zichtbaar. Gebruik niet de **Secret ID** als `M365_CLIENT_SECRET`; de applicatie heeft de geheime **Value** nodig.

Bewaar de waarde uitsluitend in de geheime configuratie van de productieomgeving. Zet deze waarde niet in Git, Markdown, screenshots, browsercode of gewone chatberichten.

### Aanbevolen productiealternatief

Microsoft ondersteunt ook certificaatcredentials en federated credentials voor de client-credentialsflow. Die voorkomen dat een langlevende client secret als gedeelde tekstwaarde wordt gebruikt. De huidige Zorgkompas-implementatie leest een client secret via `M365_CLIENT_SECRET`. Gebruik daarom eerst de client-secretvariant die hieronder staat. Plan een aparte technische wijziging als certificaat- of federated-authenticatie gewenst is.

## 4. Controleer de afzender-mailbox

Gebruik een bestaand Microsoft 365-e-mailadres of de UPN van de mailbox die Graph mag gebruiken. Bijvoorbeeld:

`medewerkers@zorgkompasgroep.nl`

Vul dit adres in als `M365_GRAPH_SENDER`. De applicatie roept dan dit Graph-endpoint aan:

```text
POST https://graph.microsoft.com/v1.0/users/{M365_GRAPH_SENDER}/sendMail
```

Controleer vóór de productietest:

- de mailbox bestaat in dezelfde tenant;
- het adres is exact gespeld;
- de mailbox kan e-mail verzenden;
- de organisatie blokkeert application access niet voor deze mailbox;
- de Exchange-beheerdersinstellingen laten verzending toe.

Als de tenant application access policies gebruikt, beperk de Graph-toegang dan tot deze ene afzender-mailbox. Dat is veiliger dan brede toegang tot alle mailboxen.

## 5. Stel de productievariabelen in

Voeg de volgende waarden toe aan de server-side omgevingsvariabelen van de productieomgeving:

```dotenv
M365_TENANT_ID=<Directory-tenant-ID>
M365_CLIENT_ID=<Application-client-ID>
M365_CLIENT_SECRET=<waarde-van-de-client-secret>
M365_GRAPH_SENDER=medewerkers@zorgkompasgroep.nl
```

Gebruik echte waarden alleen in de geheime configuratie van de hostingomgeving. Een lokaal `.env`-bestand mag buiten Git worden gebruikt, maar mag nooit worden gecommit.

De bestaande servercode gebruikt deze waarden als volgt:

1. De server vraagt bij Microsoft Entra ID een access token aan.
2. De scope is `https://graph.microsoft.com/.default`.
3. De server gebruikt het token tegen Graph `sendMail`.
4. De server verzendt uitnodigingen en wachtwoordresetmails vanuit `M365_GRAPH_SENDER`.

De fallback naar Resend blijft in productie niet stilzwijgend actief. Zonder Graph-configuratie kan de productie-app dus geen echte uitnodiging of resetmail versturen.

## 6. Tokenaanvraag handmatig controleren

Voer deze controle uit vanaf een beveiligde computer. Zet secrets niet in shell-history als dat in jouw omgeving een risico vormt.

```bash
curl --fail-with-body \
  -X POST \
  -H 'Content-Type: application/x-www-form-urlencoded' \
  --data-urlencode 'client_id=<Application-client-ID>' \
  --data-urlencode 'client_secret=<waarde-van-de-client-secret>' \
  --data-urlencode 'scope=https://graph.microsoft.com/.default' \
  --data-urlencode 'grant_type=client_credentials' \
  'https://login.microsoftonline.com/<Directory-tenant-ID>/oauth2/v2.0/token'
```

Bij succes bevat de JSON-respons een `access_token`. Print het token niet in logs en sla het niet op. Een fout zoals `AADSTS700016` wijst meestal op een verkeerde client-ID of tenant-ID. Een fout zoals `invalid_client` wijst vaak op een verkeerde client-secretwaarde of een verlopen secret.

## 7. Graph `sendMail` testen

Gebruik voor de eerste test een tijdelijk, door jou beheerd testadres. Maak geen resetaanvraag voor een medewerker zolang de mailconfiguratie nog niet is gecontroleerd.

Vraag eerst een token aan en plaats het tijdelijk in een shellvariabele. Gebruik deze test alleen op een beveiligde machine:

```bash
TOKEN='<tijdelijk-access-token>'

curl --fail-with-body \
  -X POST \
  -H "Authorization: Bearer ${TOKEN}" \
  -H 'Content-Type: application/json' \
  --data '{
    "message": {
      "subject": "Zorgkompas Graph-test",
      "body": {
        "contentType": "Text",
        "content": "Dit is een eenmalige technische test van Microsoft Graph."
      },
      "toRecipients": [
        {
          "emailAddress": {
            "address": "<eigen-testadres>"
          }
        }
      ]
    },
    "saveToSentItems": false
  }' \
  "https://graph.microsoft.com/v1.0/users/<M365_GRAPH_SENDER>/sendMail"
```

Een geslaagde aanvraag geeft `202 Accepted` zonder responsebody. Controleer daarna de testmail en de verzendlogs in Exchange/Microsoft 365. Verwijder het tijdelijke token direct na de test.

## 8. Test de volledige Zorgkompas-flow

Test na het instellen van de productievariabelen eerst met een tijdelijk testaccount dat je zelf beheert:

1. Maak in het medewerkersportaal een uitnodiging aan.
2. Controleer of de uitnodigingsmail aankomt.
3. Accepteer de uitnodiging met een sterk tijdelijk wachtwoord.
4. Log uit.
5. Vraag een wachtwoordreset aan.
6. Controleer of de resetmail aankomt.
7. Gebruik de link één keer.
8. Controleer dat het nieuwe wachtwoord werkt.
9. Controleer dat het oude wachtwoord niet meer werkt.
10. Controleer dat dezelfde resetlink niet opnieuw werkt.
11. Verwijder of deactiveer het tijdelijke testaccount volgens het beheerproces.

Gebruik geen productieaccount van een medewerker als technische test zonder voorafgaande toestemming. De resetflow geeft bij onbekende e-mailadressen bewust dezelfde neutrale uitkomst om account-enumeratie te voorkomen.

## 9. Veelvoorkomende fouten

| Fout | Waarschijnlijke oorzaak | Controle |
|---|---|---|
| `Microsoft 365-authenticatie kon niet worden uitgevoerd` | Tenant-ID, client-ID of secret klopt niet | Controleer de drie waarden en of de secret nog geldig is |
| HTTP `401` bij `sendMail` | Ongeldig of verlopen access token | Vraag een nieuw token aan en controleer de clientcredentials |
| HTTP `403` bij `sendMail` | `Mail.Send` ontbreekt, is niet als Application permission toegevoegd of adminconsent ontbreekt | Controleer **API permissions** en de kolom **Granted for tenant** |
| HTTP `404` bij `sendMail` | Afzender-mailbox bestaat niet of `M365_GRAPH_SENDER` is verkeerd | Controleer de mailbox-UPN en tenant |
| HTTP `400` bij `sendMail` | Ongeldige requestbody of ontvanger | Controleer JSON, adres en `Content-Type` |
| Tokenaanvraag werkt, maar mail komt niet aan | Exchange-verwerking, spamfilter, transportregel of mailboxbeperking | Controleer Message trace en Exchange-beleid |
| Mail wordt niet verzonden vanuit productie | Graph-variabelen ontbreken in de runtimeomgeving | Controleer de server-side secrets en herstart/deploy de app |
| Resetlink verwijst naar localhost | Verkeerde publieke URL of proxyheaders in de deployment | Controleer `APP_PUBLIC_URL`, `x-forwarded-host` en `x-forwarded-proto` |

Log nooit de client secret, access token, resetlink of volledige Graph-response met gevoelige inhoud. Log alleen een tijdstip, een intern correlatie-ID en de HTTP-status of foutcategorie.

## 10. Rotatie en beheer

Plan een herinnering vóór de vervaldatum van de client secret. Maak de nieuwe secret aan, test de koppeling, wijzig daarna de productievariabele en trek de oude secret in. Houd de periode waarin beide secrets geldig zijn zo kort mogelijk.

Beperk in Microsoft Entra en Exchange de beheerders die deze app, de `Mail.Send`-machtiging en de afzender-mailbox kunnen wijzigen. Controleer periodiek of de app nog uitsluitend `Mail.Send` nodig heeft.

## Bronnen

- [Microsoft Graph `user: sendMail`](https://learn.microsoft.com/en-us/graph/api/user-sendmail?view=graph-rest-1.0)
- [OAuth 2.0 client credentials flow](https://learn.microsoft.com/en-us/entra/identity-platform/v2-oauth2-client-creds-grant-flow)
- [Register an application with the Microsoft identity platform](https://learn.microsoft.com/en-us/graph/auth-register-app-v2)
