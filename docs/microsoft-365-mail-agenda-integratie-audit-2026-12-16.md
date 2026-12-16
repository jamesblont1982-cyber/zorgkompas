# Audit Microsoft 365 Mail en Agenda — Zorgkompas Groep

Datum: 16 december 2026

## Conclusie

Het bestaande medewerkersportaal heeft server-side medewerkersauthenticatie met wachtwoord, sessies, portalrollen en server-side toegangscontroles. De persoonlijke Microsoft Entra OAuth-koppeling is inmiddels lokaal geïmplementeerd als delegated Authorization Code Flow met PKCE, versleutelde server-side token-cache, persoonlijke `/me`-Graphroutes en status-only beheerweergave. De oude agenda-adapter gebruikt nog een app-only client-credentialsflow met mailboxmapping en blijft buiten deze persoonlijke flow.

De code, schemawijziging, UI en pure beveiligingstests zijn aanwezig. De volledige productie-inbedrijfstelling vereist nog de additive databasemigratie op de gedeelde managed database en een gecontroleerde echte login met een tijdelijk medewerkeraccount. Zonder zo'n echte OAuth- en Graph-test mogen mailbox- en agendagegevens niet als end-to-end gevalideerd worden geclaimd.

## Actuele implementatiestatus

- Entra-appregistratie, tenantcontrole, redirect URI, delegated Graph-consent, client secret en de vijf M365-runtimewaarden zijn ingericht volgens deze architectuur.
- `server/m365Service.ts` gebruikt uitsluitend persoonlijke `/me`-routes; `/users/{id}` wordt niet gebruikt voor de medewerkerflow.
- OAuth-state, nonce en PKCE-verifier worden aan de lokale medewerker gekoppeld; state is kort geldig en atomisch eenmalig consumeerbaar.
- MSAL-cache en PKCE-verifier worden met AES-GCM server-side opgeslagen. Browserresponses bevatten geen access token, refresh token of MSAL-cache.
- De beheerweergave toont alleen lokaal medewerker-ID, koppelstatus en generieke synchronisatiemetadata; persoonlijke mailbox- en agendainhoud blijft uitgesloten.
- `pnpm check`, `pnpm build`, `pnpm exec vitest run server/m365-security.test.ts` en `drizzle-kit check` slagen.
- De productiedatabasemigratie is nog niet uitgevoerd. De geïsoleerde database-E2E kon in deze sandbox niet starten omdat `tidb-server` ontbreekt.

## Huidige codebasis

De medewerkerslogin staat in `server/employeeAuth.ts`. Wachtwoorden worden met scrypt gehasht. Sessies worden server-side opgeslagen in `employee_sessions`; de browser krijgt alleen een HttpOnly-sessiecookie. `portalProcedure` beschermt portalqueries server-side. `portal_admin` is een afzonderlijke portalrol.

De bestaande Graph-mailflow in `server/employeeAuth.ts` gebruikt client credentials. Deze flow is alleen bedoeld voor uitnodigings- en wachtwoordresetmails vanuit één afzender. De runtimevariabelen zijn `M365_TENANT_ID`, `M365_CLIENT_ID`, `M365_CLIENT_SECRET` en `M365_GRAPH_SENDER`.

De bestaande agenda-adapter in `server/portalCalendar.ts` gebruikt eveneens client credentials. Hij leest `GET /users/{mailbox}/calendarView` na een mapping via `businessEmail` of `accountIdentifier`. De bestaande tests noemen dit bewust een app-only/demo-grens. De UI bevat een tijdelijke agendaweergave en een Outlook-tegel die naar Outlook verwijst. Er is geen persoonlijke mailboxweergave, berichtdetail, compose-flow, bijlagenflow of OAuth-koppelknop.

Er is geen `@azure/msal-node`-dependency, geen token-cache-tabel, geen OAuth-state-tabel voor Microsoft en geen versleutelde Microsoft-accountkoppeling in het Drizzle-schema.

## Gewenste technische architectuur

De medewerker blijft eerst inloggen met het bestaande Zorgkompas-account. Via `Koppel Microsoft 365` start de server een Microsoft Entra authorization-code-flow voor een confidential web client. De server genereert een cryptografisch willekeurige state en PKCE-verifier, koppelt de state aan de ingelogde medewerker en accepteert daarna uitsluitend een callback met dezelfde state en een korte geldigheid.

Na de callback wisselt de server de code om via MSAL Node. De token-cache wordt per medewerker en tenant opgeslagen in de database en versleuteld met AES-GCM met een afzonderlijke server-side encryptiesleutel. Access tokens komen nooit in de browser, URL, logs of API-responses. De Graph-adapter gebruikt uitsluitend `/me/...`-endpoints op basis van het gekoppelde account. De browser kan geen mailboxadres of Graph-user-id kiezen.

De nieuwe database-laag heeft minimaal een Microsoft-accountkoppeling, een OAuth-state-record en een versleutelde MSAL-token-cache nodig. De koppeling bevat de Zorgkompas-user-id, Entra home-account-id, tenant-id, Microsoft-object-id, e-mailadres, status, laatste succesvolle tokenvernieuwing, laatste foutcategorie en ontkoppeldatum. OAuth-state-records zijn eenmalig en kort geldig. De token-cache bevat geen onversleutelde refresh token.

De beheerdersweergave toont alleen koppelstatus, actief/inactief, laatste synchronisatie en een generieke foutcategorie. Beheerders krijgen geen mailboxinhoud, agenda-inhoud of tokens.

## Minimale delegated Graph-rechten

Voor de gevraagde functies zijn deze delegated scopes nodig:

| Scope | Doel |
|---|---|
| `openid profile email` | Identiteit en OpenID-loginresultaat |
| `offline_access` | Server-side tokenvernieuwing zonder telkens interactieve login |
| `User.Read` | Gekoppelde Microsoft-identiteit verifiëren via `/me` |
| `Mail.ReadWrite` | Inbox, verzonden items, openen, markeren, archiveren, verwijderen, concepten en beantwoorden/doorsturen |
| `Mail.Send` | Nieuwe berichten, antwoorden en doorgestuurde berichten verzenden |
| `Calendars.ReadWrite` | Dag/week/maand lezen en afspraken maken, wijzigen en verwijderen |

De code moet de rechten als delegated permissions aanvragen. Application permissions en brede `/users/{id}`-toegang zijn niet nodig voor de persoonlijke flow en moeten niet voor deze functie worden gebruikt. Microsofts Graph-permissiereferentie adviseert de minst ruime machtigingen die de functie nodig heeft.

## Benodigde Entra-configuratie

Maak of controleer in Microsoft Entra ID een app registration voor een webapplicatie met `Accounts in this organizational directory only`, tenzij Zorgkompas expliciet meerdere tenants moet ondersteunen. Voeg als Web redirect URI toe:

```text
https://zorgkompas-mxufjvte.manus.space/api/m365/callback
```

Voor lokale tests is een aparte redirect URI nodig, bijvoorbeeld:

```text
http://localhost:3000/api/m365/callback
```

Voeg in API permissions de delegated Microsoft Graph-rechten uit de tabel hierboven toe. Laat een tenantbeheerder consent geven als de tenant dit voor mail- of kalenderrechten vereist. Maak een client secret met beperkte geldigheid of kies een certificaat/federated credential als de productieomgeving dat ondersteunt.

De productieomgeving heeft minimaal deze server-side waarden nodig:

```text
M365_TENANT_ID
M365_CLIENT_ID
M365_CLIENT_SECRET
M365_REDIRECT_URI
M365_TOKEN_ENCRYPTION_KEY
```

`M365_TOKEN_ENCRYPTION_KEY` moet een willekeurige, lange sleutel zijn die uitsluitend in de geheime runtimeconfiguratie staat. Zet geen secret, token of sleutel in Git, Markdown, screenshots of gewone chatberichten. Beschikbare app-only mailvariabelen blijven alleen voor de bestaande systeemmails en worden niet gebruikt om persoonlijke mailboxen te lezen.

## Implementatieonderdelen

1. Server-side Microsoft OAuth start- en callbackroutes met state, PKCE, redirect-URI-validatie en koppeling aan de bestaande Zorgkompas-sessie.
2. Versleutelde MSAL token-cache per medewerker, inclusief disconnect en directe intrekking van de lokale koppeling.
3. Graph client voor `/me/mailFolders`, `/me/messages`, `/me/sendMail`, reply/forward, attachments en `/me/calendarView` plus event create/update/delete.
4. Server-side mailbox- en agendaqueries die uitsluitend de sessie-user gebruiken.
5. Database-migratie en audit-events voor koppelen, vernieuwen, fout, ontkoppelen en uitdiensttreding.
6. Portal-UI voor Mijn mail, Mijn agenda, koppelen/ontkoppelen, inbox, verzonden items, ongelezen-indicator, berichtdetail, compose, bijlagen en dag/week/maandagenda.
7. Beheerstatus zonder persoonlijke inhoud.
8. Geautomatiseerde securitytests voor state-hergebruik, verkeerde user, tokenisolatie, disconnect, scopefouten en cross-account toegang.
9. Lokale Graph-mocktests en daarna echte tests met een tijdelijk testaccount in de Microsoft-tenant.

## Grenzen van de huidige opdrachtuitvoering

De lokale code-audit en Microsoft-architectuurcontrole zijn uitgevoerd. De echte delegated OAuth-flow kan pas end-to-end worden getest nadat de Entra-appregistratie, redirect URI, Graph-consent en server-side secrets beschikbaar zijn. Een demo of app-only mailboxmapping mag niet als persoonlijke Microsoft 365-integratie worden gepresenteerd.

## Officiële bronnen

- Microsoft identity platform authorization code flow: https://learn.microsoft.com/en-us/entra/identity-platform/v2-oauth2-auth-code-flow
- Microsoft Graph permissions reference: https://learn.microsoft.com/en-us/graph/permissions-reference
- Microsoft Graph Outlook mail REST API: https://learn.microsoft.com/en-us/graph/api/resources/mail-api-overview?view=graph-rest-1.0
- Microsoft Graph calendar resource: https://learn.microsoft.com/en-us/graph/api/resources/calendar?view=graph-rest-1.0
- MSAL Node token caching: https://learn.microsoft.com/en-us/entra/msal/javascript/node/caching
