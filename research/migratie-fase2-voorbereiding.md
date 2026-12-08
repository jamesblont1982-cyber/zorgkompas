# Migratieonderzoek Zorgkompas Groep – Fase 2 voorbereiding

Datum controle: 2026-12-08.

## Uitgevoerde voorbereiding

- De publieke huidige website is opnieuw gecontroleerd.
- De sitemap van `https://www.zorgkompasgroep.nl/sitemap.xml` is opgeslagen.
- Alle 11 URL’s uit de huidige sitemap zijn publiek opgehaald en lokaal opgeslagen.
- De homepage, sitemap en robots.txt zijn met HTTP-headers opgeslagen.
- Publieke DNS-, MX-, SPF- en DMARC-antwoorden zijn als referentie opgeslagen.
- De Git-status, recente commits, `package.json` en `pnpm-lock.yaml` zijn vastgelegd.
- De nieuwe website is opnieuw gecontroleerd met TypeScript en productiebuild.

## Back-upbestand

De back-up staat in:

`backups/pre-migration-2026-12-08T1013+0100/`

De back-up bevat onder meer:

- `index.html` – huidige publieke homepage;
- `sitemap.xml` en `robots.txt`;
- HTTP-headerbestanden;
- `pages/` met alle 11 publieke sitemap-pagina’s;
- `pages-manifest.json` met URL, status, bestand, omvang en SHA-256-hash;
- `dns-public.json` met de publiek zichtbare DNS-referentie;
- `SHA256SUMS` voor integriteitscontrole;
- Git- en projectmetadata.

Dit is een publieke inhoudsback-up. Een volledige provider-side back-up van Landingsite/GoDaddy-hosting, accountinstellingen of niet-publieke bestanden kan pas worden gemaakt wanneer daarvoor geautoriseerde toegang beschikbaar is.

## Resultaten nieuwe website

- TypeScript-controle: geslaagd.
- Productiebuild: geslaagd.
- Preview-healthcheck: geslaagd.
- Gecontroleerde routes op de Manus-preview: homepage, contact, aanmelden, privacy, sitemap en robots.txt.
- Er zijn geen publicatie-, DNS-, nameserver-, MX-, SPF-, DKIM- of DMARC-wijzigingen uitgevoerd.

## Vastgelegde migratierisico’s

1. De actieve nameservers zijn `ns1.landingsite.ai` t/m `ns4.landingsite.ai`; DNS wordt dus publiek niet rechtstreeks door de standaard GoDaddy-nameservers geleverd.
2. De huidige website wordt door Landingsite.ai geleverd.
3. Microsoft 365-e-mail gebruikt het MX-record `zorgkompasgroep-nl.mail.protection.outlook.com`.
4. Bestaande SPF- en DMARC-records moeten behouden blijven.
5. Het Manus-project heeft nog geen custom domain gekoppeld.
6. De Manus-configuratie geeft als toekomstige domeinwaarden `cname.manus.space` en de A-records `104.18.26.246` en `104.18.27.246`; deze mogen pas worden gebruikt nadat de domeinkoppeling in Manus is aangemaakt en bevestigd.
7. De werkmap bevat bestaande niet-gecommitte wijzigingen. Daarom is geen branch gewisseld of `git pull` uitgevoerd.

## Fase 2-conclusie

De nieuwe website is technisch voorbereid en er is een controleerbare publieke back-up gemaakt. De veilige volgende stap is niet direct DNS wijzigen, maar eerst de custom-domainkoppeling in Manus voorbereiden en de geautoriseerde beheerroute voor de actieve DNS-zone vaststellen. Publicatie en DNS-wijzigingen blijven afzonderlijke stappen waarvoor na controle van de exacte records expliciete doorgang nodig is.
