# ZorgKompas Groep — overdracht

Deze map bevat de websitecode van ZorgKompas Groep, inclusief de actuele homepage, officiële logo-assets en de interactieve kompasanimatie op het headerlogo.

## Starten

Vereist: Node.js en pnpm 10.18.0.

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Open daarna de lokale URL die de ontwikkelomgeving toont, meestal `http://localhost:3000`.

## Controle en build

```bash
pnpm check
pnpm build
```

## Belangrijke onderdelen

- `client/src/components/site/Shell.tsx` — header, logo en klikgedrag.
- `client/src/components/site/LogoCompass.css` — kompasring, N/O/Z/W, kompasroos en naald.
- `client/src/components/site/OpeningIntro.tsx` — homepage-openingsanimatie.
- `client/src/components/site/OpeningIntro.css` — styling van de homepage-intro.
- `client/public/official/` — officiële merk- en kwaliteitsassets.
- `plan.md` en `TODO.md` — projectbesluiten en opleverstatus.

Er zijn geen `node_modules`, buildmappen, Git-history, Preview-credentials of `.env`-bestanden opgenomen. De oude Manus Preview-link verhuist niet mee; de nieuwe Manus-account moet het project in een eigen omgeving importeren/starten.
