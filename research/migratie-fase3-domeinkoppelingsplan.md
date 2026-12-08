# Migratie Zorgkompas Groep – Fase 3 domeinkoppelingsplan

Datum controle: 2026-12-08.

## Huidige status

De officiële website `www.zorgkompasgroep.nl` wordt nog steeds door Landingsite.ai geleverd. Het Manus-project werkt op de preview en de healthcheck geeft HTTP 200. In de Manus-configuratie staat nog geen custom domain geregistreerd.

De controle van `infra/domains` retourneert momenteel:

- `domains`: leeg;
- CNAME-doel: `cname.manus.space`;
- A-records: `104.18.26.246` en `104.18.27.246`.

## Veilige volgorde

De eigenaar moet eerst in het Manus-dashboard bij **Settings → Domains** het bestaande domein toevoegen. De Manus-documentatie bevestigt dat dit niet via de technische configuratie-endpoint kan worden uitgevoerd; die endpoint is alleen-lezen.

Pas nadat Manus het domein heeft geregistreerd en de exacte status en records heeft teruggegeven, kan de actieve DNS-zone worden aangepast. De noodzakelijke website-records zijn op basis van de huidige projectconfiguratie:

| Host | Type | Waarde |
|---|---|---|
| `@` | A | `104.18.26.246` |
| `@` | A | `104.18.27.246` |
| `www` | CNAME | `cname.manus.space` |

Deze waarden mogen alleen worden toegepast nadat de custom-domainbinding in Manus is aangemaakt en gecontroleerd.

## Records die behouden moeten blijven

Microsoft 365 gebruikt het bestaande MX-record `zorgkompasgroep-nl.mail.protection.outlook.com`. Ook de bestaande SPF-, DMARC-, Microsoft 365-verificatie-, DKIM-, autodiscover- en eventuele overige e-mailrecords mogen niet worden verwijderd of vervangen. De actieve nameservers zijn momenteel van Landingsite.ai; daarom is eerst vaststelling nodig waar de actieve DNS-zone daadwerkelijk kan worden beheerd.

## Niet uitgevoerd

Er zijn in deze fase geen DNS-records, nameservers, MX-records, GoDaddy-instellingen, Landingsite-instellingen of Manus-publicatie-instellingen gewijzigd. De oude website blijft actief. Er is geen publicatie of domeinomschakeling uitgevoerd.

## Blokkade voor uitvoering

De custom-domainstap vereist een ingelogde eigenaarsessie in het Manus-dashboard. De beschikbare browser toont de Manus-login, maar er is geen geauthenticeerde sessie. Zonder die sessie kan de domeinbinding niet worden aangemaakt en zou een DNS-wijziging onveilig zijn, omdat Manus het domein dan nog niet als geldige binding kent.

## Fase 3-conclusie

Het koppelingsplan is technisch gereed, maar de daadwerkelijke domeinregistratie wacht op een ingelogde Manus-eigenaarsessie. Na die login kan de domeinbinding worden toegevoegd en gecontroleerd. Daarna volgt afzonderlijke toestemming/controle voor de DNS-omschakeling; Microsoft 365-e-mail blijft daarbij buiten de wijziging.
