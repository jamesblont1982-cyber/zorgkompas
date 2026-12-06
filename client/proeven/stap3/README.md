# Afzonderlijke proefbronnen — stap 3

Deze map is geen onderdeel van de normale website-entry en wordt nergens in de app geïmporteerd. De tijdelijke, afgeschermde ontwikkelroute is na de proeven verwijderd. Voeg deze bronnen niet zonder afzonderlijke beoordeling toe aan bestaande pagina’s, het menu of de sitemap.

`node client/proeven/stap3/build.mjs` bouwt vanuit het bestaande Zorgkompas-project naar een aparte map buiten de normale website-output. Het script gebruikt centrale openbare websitecontent, aanwezige bouwtools, fonts en het originele logo. Los van het oorspronkelijke project is deze map daarom geen zelfstandig bouwbaar websitepakket. De tijdelijke serverhelper staat niet in het websiteproject.

- `main.ts`, `index.html`, `proef.css`: alleen lokale leesstand, zoeken/FAQ en conceptbewerking.
- `speech.ts`: besturingslogica voor lokale Nederlandse browserstemmen; geen externe TTS.
- `search.ts`: één lokale index uit centrale content, niet alle afzonderlijke omgevings- en vacaturemodules.
- `vendor/`: Fuse.js 7.1.0 met volledige Apache-2.0-LICENSE en NOTICE; geen nieuwe projectdependency.

Bewezen: lokale leesstand, 23 zoektests, 14 gesimuleerde spraaklogicatests, veilige conceptweergave/export en smalle browserframes. Niet bewezen: echte audio, fysieke iPhone/Safari, volledige PDF/UA/WCAG, beveiligd CMS, duurzame artikelopslag of publicatie. De browser bood nul stemmen aan; voorlezen bleef uit. Geen cliëntgegevens gebruiken.

Resultaten en voorbeelddocumenten: `/home/ubuntu/zorgkompas-validatie-stap3/`. Alleen Preview/checkpoint, niets gepubliceerd.
