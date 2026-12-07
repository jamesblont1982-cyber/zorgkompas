# Brononderzoek algemene jeugdzorgkennis

**Onderdeel:** lokale Zorgkompas-assistent
**Onderzoeks- en controledatum:** 7 december 2026
**Kostenmodel:** alleen lokale, vooraf gecontroleerde kennis; geen externe AI-API en geen betaalde dienst.

Dit document is de onderhoudsregistratie voor de algemene informatielaag. De inhoud is bewust gescheiden van feiten over Zorgkompas Groep. De assistent geeft hiermee algemene uitleg en geen individuele juridische, medische, indicatie- of plaatsingsbeslissing.

## Officiële bronnen per kennisdomein

| Domein | Verwerkte veilige kern | Officiële bronnen |
|---|---|---|
| Basis en soorten jeugdhulp | Jeugdhulp kan begeleiding, behandeling en verblijf omvatten; vormen kunnen samengaan. | [Rijksoverheid – Jeugdhulp](https://www.rijksoverheid.nl/onderwerpen/jeugdhulp), [Regelhulp – Jeugdhulp](https://www.regelhulp.nl/onderwerpen/jeugdhulp) |
| Toegang, gemeente en verwijzing | De gemeente is in hoofdlijnen verantwoordelijk; lokale toegang verschilt. Een verwijzing geeft niet automatisch recht op een specifieke aanbieder of plaats. | [Rijksoverheid – Jeugdhulp](https://www.rijksoverheid.nl/onderwerpen/jeugdhulp), [Regelhulp – Jeugdhulp](https://www.regelhulp.nl/onderwerpen/jeugdhulp) |
| Overgang rond 18 jaar | Jeugdwet, verlengde jeugdhulp, Wmo, Zvw en Wlz kunnen afhankelijk van de persoon relevant zijn. | [NJi – 18 jaar en dan?](https://www.nji.nl/18-jaar-en-dan), [Rijksoverheid – Jeugdhulp](https://www.rijksoverheid.nl/onderwerpen/jeugdhulp) |
| Privacy en rechten | Inzage, toestemming en gegevensdeling hangen af van leeftijd, gezag, dossier en wettelijke context. | [Rijksoverheid – Privacy en persoonsgegevens](https://www.rijksoverheid.nl/onderwerpen/privacy-en-persoonsgegevens), [Regelhulp – Jeugdhulp](https://www.regelhulp.nl/onderwerpen/jeugdhulp) |
| Crisis en veiligheid | Bij direct gevaar 112; Veilig Thuis is het landelijke advies- en meldpunt voor huiselijk geweld en kindermishandeling via 0800-2000. Zorgkompas is geen crisisdienst. | [Rijksoverheid – Wanneer 112 bellen](https://www.rijksoverheid.nl/onderwerpen/veiligheid-en-defensie/vraag-en-antwoord/wanneer-kan-ik-112-bellen), [Veilig Thuis](https://veiligthuis.nl/) |
| Veelgebruikte zorgbegrippen | Begrippen als begeleiding, behandeling, verwijzing, indicatie en passende hulp zijn contextafhankelijk. | [Regelhulp – Jeugdhulp](https://www.regelhulp.nl/onderwerpen/jeugdhulp), [Rijksoverheid – Jeugdhulp](https://www.rijksoverheid.nl/onderwerpen/jeugdhulp) |
| Kwaliteit, klachten en inspraak | Klachtenroutes, vertrouwenspersonen, Jeugdstem, IGJ en inspraak worden algemeen uitgelegd zonder oordeel over een individuele klacht. | [Jeugdstem](https://www.jeugdstem.nl/), [IGJ – Klacht of vraag over zorg of jeugdhulp](https://www.igj.nl/onderwerpen/klacht-of-vraag-over-zorg-of-jeugdhulp) |

## Onderhoudsregels

- Gebruik deze algemene bronnen opnieuw bij inhoudelijke wijzigingen; leg de nieuwe controledatum vast in `generalYouthCareKnowledge.ts`.
- Voeg alleen informatie toe die op een officiële, actuele bron controleerbaar is.
- Vermeng deze laag niet met aanbod, locaties, beschikbaarheid, tarieven of toezeggingen van Zorgkompas Groep.
- Vraag nooit om BSN, medische dossiers of cliëntbestanden en sla die niet op.
- Bij direct gevaar verwijst de assistent naar 112; voor advies of melden rond huiselijk geweld en kindermishandeling naar Veilig Thuis (0800-2000).
- De lokale engine blijft gratis en maakt geen netwerkverzoek naar AI-diensten tijdens een gesprek.
