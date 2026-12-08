# DNS-werkblad – Optie A

Datum controle: 2026-12-08.

## Publiek gecontroleerde huidige records

De actieve nameservers zijn nog steeds:

- `ns1.landingsite.ai`
- `ns2.landingsite.ai`
- `ns3.landingsite.ai`
- `ns4.landingsite.ai`

De huidige website-records zijn:

| Host | Type | Huidige publieke waarde |
|---|---|---|
| `@` | A | `166.117.246.71` |
| `@` | A | `75.2.29.147` |
| `www` | CNAME | `proxy-ssl.getlandingsite.com.` |

De publiek zichtbare Microsoft 365-/mailrecords zijn:

| Host | Type | Waarde |
|---|---|---|
| `@` | MX | `0 zorgkompasgroep-nl.mail.protection.outlook.com.` |
| `@` | TXT | `NETORGFT20743372.onmicrosoft.com` |
| `@` | TXT | `v=spf1 include:secureserver.net -all` |
| `_dmarc` | TXT | `v=DMARC1; p=quarantine; adkim=r; aspf=r; rua=mailto:dmarc_rua@onsecureserver.net;` |

Voor `autodiscover`, `selector1._domainkey` en `selector2._domainkey` is in de publieke controle geen eigen recordwaarde gevonden. Dat betekent niet dat Microsoft 365-administratieve instellingen niet bestaan; het betekent alleen dat deze standaardnamen publiek geen antwoord gaven tijdens deze controle.

## Voorgestelde GoDaddy-zone na overstap

Nadat de custom domain in Manus is toegevoegd en bevestigd, kan de websitekoppeling als volgt worden opgebouwd:

| Host | Type | Nieuwe waarde | Actie |
|---|---|---|---|
| `@` | A | `104.18.26.246` | bestaande Landingsite-A-record vervangen |
| `@` | A | `104.18.27.246` | bestaande Landingsite-A-record vervangen |
| `www` | CNAME | `cname.manus.space` | bestaande Landingsite-CNAME vervangen |
| `@` | MX | `0 zorgkompasgroep-nl.mail.protection.outlook.com.` | behouden |
| `@` | TXT | `NETORGFT20743372.onmicrosoft.com` | behouden |
| `@` | TXT | `v=spf1 include:secureserver.net -all` | behouden, niet aanpassen |
| `_dmarc` | TXT | `v=DMARC1; p=quarantine; adkim=r; aspf=r; rua=mailto:dmarc_rua@onsecureserver.net;` | behouden, niet aanpassen |

GoDaddy beheert de NS-records zelf nadat de GoDaddy-nameservers zijn geactiveerd. De vier Landingsite-nameservers worden dan niet opnieuw als NS-records ingevoerd.

## Veiligheidsvolgorde

1. Voeg `www.zorgkompasgroep.nl` en indien nodig `zorgkompasgroep.nl` toe in Manus via Settings → Domains.
2. Controleer dat Manus de domeinbinding als `pending`, `verified` of vergelijkbare geldige status toont en de bovenstaande Manus-DNS-waarden bevestigt.
3. Zet bij GoDaddy de nameservers om naar de GoDaddy-nameservers.
4. Maak de e-mailrecords aan voordat of tijdens de overgang, zonder inhoudelijke wijziging.
5. Vervang uitsluitend de Landingsite-website-records door de Manus-records.
6. Wacht op DNS-propagatie en controleer website, HTTPS, MX en e-mailrouting.

## Huidige blokkade

De Manus-configuratie retourneert nog steeds een lege `domains`-lijst. Daarom is de custom domain nog niet toegevoegd en is het niet veilig om de nameservers al om te zetten. Er zijn in dit werkblad geen DNS-wijzigingen uitgevoerd.
