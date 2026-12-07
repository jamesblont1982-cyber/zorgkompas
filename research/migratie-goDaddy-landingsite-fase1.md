# Migratieonderzoek Zorgkompas Groep – Landingsite/GoDaddy

Datum controle: 2026-12-07.

## Gecontroleerde publieke situatie

De publieke nameservers van `zorgkompasgroep.nl` zijn `ns1.landingsite.ai`, `ns2.landingsite.ai`, `ns3.landingsite.ai` en `ns4.landingsite.ai`. De huidige website wordt publiek door Landingsite.ai geserveerd. Het hoofddomein redirect naar `https://www.zorgkompasgroep.nl/`; de `www`-variant geeft HTTP 200 en antwoordheaders bevatten onder meer `x-landingsite-site-id`.

Publiek gecontroleerde e-mailrecords: MX naar `zorgkompasgroep-nl.mail.protection.outlook.com` (Microsoft 365). Er is een bestaande SPF-TXT-record met `v=spf1 include:secureserver.net -all`, plus een Microsoft 365-verificatiewaarde. Deze records mogen niet worden verwijderd of gewijzigd zonder expliciete controle en toestemming.

## Manus-projectsituatie

Het gebonden Manus WebDev-project is `wdp_66b87309ef9d6329462e62be`, met projectdirectory `/home/ubuntu/zorgkompas`. De huidige Manus-configuratie heeft server en database ingeschakeld, gebruikt runtimepoort 3000 en heeft geen gekoppelde custom domains (`infra/domains` retourneerde een lege domeinlijst). `publishing.auto_publish` staat op false. De Manus-configuratie gaf als DNS-waarden voor aansluiting: CNAME-doel `cname.manus.space` en A-records `104.18.26.246` en `104.18.27.246`; dit is niet hetzelfde als de huidige Landingsite-configuratie.

## Officiële bronnen

- Manus Help Center – custom domain: https://help.manus.im/en/articles/11711203-how-can-i-connect-manage-the-website-created-by-manus-to-my-custom-domain
  - Custom domain-support is volgens de pagina beschikbaar voor betaalde gebruikers; bestaande domeinen kunnen worden verbonden; DNS-records worden in Manus aangegeven.
- Manus docs – custom domains: https://manus.im/docs/website-builder/custom-domains
  - Manus beschrijft aansluiting via A- of CNAME-records en automatische SSL/TLS na koppeling.
- GoDaddy – DNS records: https://www.godaddy.com/help/manage-dns-records-680
  - DNS wordt beheerd bij de provider van de actieve nameservers. A-records wijzen naar IP-adressen; CNAME wijst naar een domein; MX/TXT/SPF betreffen e-mail en verificatie.
- Landingsite Help Center – Connecting a Domain: https://docs.landingsite.ai/domains/connecting-a-domain/
  - Landingsite ondersteunt bestaande domeinen op Basic/Pro. Bij Landingsite-nameservers zijn de vier Landingsite-nameservers nodig. Alternatief is eigen DNS behouden met root A-records `75.2.29.147` en `166.117.246.71`, plus `www` CNAME naar `proxy-ssl.getlandingsite.com`. De pagina waarschuwt dat nameserverwijzigingen e-mail kunnen onderbreken als MX/TXT/CNAME-records niet opnieuw worden ingericht.
- Landingsite Help Center – Publishing: https://docs.landingsite.ai/features/publishing/
  - Een wijziging is pas publiek na Launch/Publish. Landingsite biedt geen volledige downloadbare HTML/CSS/JavaScript-export voor hosting elders volgens de gecontroleerde pagina.
- Landingsite Help Center – Support: https://docs.landingsite.ai/getting-started/support-and-feature-requests/
  - Supportadres: support@landingsite.ai. Vermeld account-e-mail, betrokken website-URL en probleemomschrijving.
- Landingsite supportpagina: https://www.landingsite.ai/support
  - DNS-wijzigingen kunnen 24–48 uur nodig hebben; SSL wordt na correcte DNS-configuratie automatisch uitgegeven. Landingsite noemt expliciet de opties eigen DNS behouden of nameservers naar Landingsite wijzigen.

## Huidige blokkade

GoDaddy-login kon in de browser niet worden geopend door een CAPTCHA. De gebruiker heeft aangegeven alleen GoDaddy-toegang te hebben, maar toegang tot de actieve DNS-beheeromgeving is nog niet bevestigd. Er zijn geen DNS-, MX-, SPF-, DKIM-, DMARC-, hosting- of publicatiewijzigingen uitgevoerd.

## Publieke DNS-controle op 2026-12-07

Een alleen-lezen controle via Cloudflare DNS-over-HTTPS bevestigde de actieve nameservers: `ns1.landingsite.ai` tot en met `ns4.landingsite.ai`. De MX-record is `0 zorgkompasgroep-nl.mail.protection.outlook.com.`. De publieke TXT-records op het hoofddomein zijn `NETORGFT20743372.onmicrosoft.com` en `v=spf1 include:secureserver.net -all`. De DMARC-record is `v=DMARC1; p=quarantine; adkim=r; aspf=r; rua=mailto:dmarc_rua@onsecureserver.net;`.

Voor de standaardvragen `autodiscover.zorgkompasgroep.nl`, `selector1._domainkey.zorgkompasgroep.nl` en `selector2._domainkey.zorgkompasgroep.nl` werd geen publiek antwoord gevonden. Dat bewijst niet dat Microsoft 365 niet werkt; het betekent alleen dat deze standaardrecords publiek niet zichtbaar zijn op die namen. De MX-doelnaam resolveert wel naar Microsoft 365-adressen.

De website-records bevestigen Landingsite: het hoofddomein heeft A-records `75.2.29.147` en `166.117.246.71`; `www` is een CNAME naar `proxy-ssl.getlandingsite.com.`. Er zijn geen records gewijzigd.
