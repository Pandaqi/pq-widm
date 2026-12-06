# PQ WIDM

**Een gratis, offline avond voor wie zelf de mol wil zoeken.**

PQ WIDM is een open source hulpmiddel voor het organiseren van een *Wie is de
Mol?*-achtige avond. De app is bedoeld als één statische webapp die je lokaal
opent: geen account, geen server en geen tracking. Pakketten mogen echte code
bevatten; de enige grens is de vertrouwensvraag bij het laden.

> PQ WIDM is niet verbonden aan AVROTROS, NPO, Woestijnvis of het
> televisieprogramma. Alle namen, logo's en beelden van derden zijn eigendom
> van hun rechthebbenden.

## Status

- **M00 — Fundament:** klaar. Naam, scope, licentiesoorten,
  repositorystructuur en Definition of Done staan vast in
  [ADR-0001](./docs/adr/0001-naam-scope-licenties.md). Drie fonts en vier
  beelden hebben nog een te bevestigen herkomst; ze worden niet gepubliceerd
  en de controle is een releasegate in M18/M19. Zie
  [LICENTIES.md](./LICENTIES.md).
- **M01 — Architectuur:** klaar. De Svelte-app heeft een hub, hash-routes,
  een zichtbare timer, een trustdialoog en een echte `.widmpakket`-import. De
  package-runtime is end-to-end getest met `pakketten/demo/demo.widmpakket`,
  inclusief een Playwright-test voor annuleren en accepteren. De SPA-, site-,
  single-file- en offline-toolbuilds werken. De volledige
  `.widm`-parser/validatie is bewust M02; sessiepersistentie is M04 en staat
  als zodanig in ADR-0004.

De app is nu vanaf `bun run dev` bruikbaar. `bun run build:single` schrijft
`dist/pq-widm.html`, dat zonder netwerk vanaf `file://` opent.

## Snel starten

Vereist [Bun](https://bun.sh/).

```bash
bun install
bun run check
```

`bun run check` draait de Svelte- en TypeScript-check, de unit- en UI-tests en
daarna de site-, single-file- en tool(s)-builds. De UI-test gebruikt
Playwright met de lokaal geïnstalleerde Chrome. Voor alleen de unit- of
UI-tests:

```bash
bun run test
bun run test:ui
```

## Wat er nu in zit

```text
src/
├─ brand.ts                 # definitieve naam, domein en disclaimer
├─ main.ts                  # Svelte-mount
├─ app/                     # shell, routes, hub, timer-view, trustdialoog
├─ core/
│  ├─ types.ts              # tool-, sessie- en pakketcontract
│  ├─ tool-registry.ts      # ingebouwde tools en geladen pakketten
│  ├─ package-runtime.ts    # actieve lifecycle, start/stop, rollback
│  ├─ registratie-app.ts    # tijdelijke app tijdens code-registratie
│  ├─ trust.ts              # vraag, trustfout en codehash
│  ├─ widmpakket.ts         # zip lezen en pakketbestanden valideren
│  ├─ ids.ts                # id-validatie
│  └─ fouten.ts             # fout naar leesbare tekst
├─ tools/timer/             # demo van het ingebouwde toolcontract
└─ index.ts                 # publieke exports
pakketten/demo/              # echte .widmpakket-fixture met code/main.js
scripts/build.ts             # SPA, site, single-file en offline tools
tests/                       # contract-, runtime-, route- en ziplessen
e2e/                         # echte browserflow voor trust en pakketimport
docs/
├─ adr/                      # beslissingen met gevolgen
├─ architectuur.md           # ontwikkelaarsoverzicht van de core
└─ roadmap/                  # de volledige planning
```

De package-runtime voert `code/main.js` uit met `new Function('app', code)`.
De loader `laadPakketMetVraag()` vraagt eerst **"Dit pakket laadt code.
Vertrouw je het?"** en geeft pas daarna `trusted: true` door. Er is bewust geen
sandbox of scanner: de gebruiker kiest zijn makers. Zie
[ADR-0002](./docs/adr/0002-toolcontract-en-package-runtime.md).

## Licenties

De code is MIT; documentatie en voorbeeldpakketten zijn CC BY-SA 4.0. De
herkomst van fonts en beelden staat in [LICENTIES.md](./LICENTIES.md). De
Trol-PDF's zijn printmateriaal en horen niet in deze repository.

## Roadmap

De inhoudsopgave staat in [ROADMAP.md](./ROADMAP.md). Elke milestone heeft een
eigen bestand in [docs/roadmap](./docs/roadmap/).
