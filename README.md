# PQ WIDM

PQ WIDM helpt je een avond in de trant van *Wie is de Mol?* voor te bereiden
en te draaien. Je stopt de spelers, de mol en de opdrachten in één
`.widm`-tekstbestand. De app leest en controleert dat bestand en toont daarna
de spelers, opdrachten, tools en timer.

**Gebruik je de app?** Begin met de
[Snelstart](https://github.com/pandaqi/pq-widm/blob/main/docs/handleiding/snelstart.md).
Je hoeft niets te installeren als je een kant-en-klaar `pq-widm.html` hebt.

## Voor gebruikers

### Je hebt de app gekregen

1. Zet `pq-widm.html` in een map die je terugvindt.
2. Dubbelklik op het bestand. De app opent in je browser.
3. Klik op **Kies bestand** en open je `.widm`- of `.widm-pakket`-bestand.

Een pakket zonder code is alleen tekst. Een pakket met code vraagt eerst of je
de maker vertrouwt. Weet je het niet? Klik op **Annuleer**.

### Je wilt zelf een avond maken

Open **Editor** in de app. Daar typ je de avond, controleert de app je tekst en
kun je een schoon `.widm`-bestand downloaden. De uitleg staat in
[Een pakket maken](https://github.com/pandaqi/pq-widm/blob/main/docs/handleiding/pakket-maken.md).

### Je zoekt hulp

De [handleiding](https://github.com/pandaqi/pq-widm/tree/main/docs/handleiding)
begint bij de snelstart en gaat daarna verder met importeren, de editor en de
timer. Korte antwoorden staan in de
[veelgestelde vragen](https://github.com/pandaqi/pq-widm/blob/main/docs/handleiding/veelgestelde-vragen.md).

## Voor ontwikkelaars

Vereist [Bun](https://bun.sh/).

```bash
bun install
bun run dev
```

Open [http://127.0.0.1:5173/](http://127.0.0.1:5173/). De dev-server draait op
Bun, met HMR.

Een los bestand voor gebruik zonder server:

```bash
bun run build:single
```

Open daarna `dist/pq-widm.html`. Alle JavaScript, CSS en het voorbeeld zitten in
dat ene bestand.

De volledige controle:

```bash
bun run check
```

Dat draait `svelte-check`, `tsc --noEmit`, de unit-tests, het pakkettenlint, de
site-, single-file- en toolbuilds, de VitePress-docs en daarna Playwright. De
browsertest start zelf een Bun-dev-server op poort 5174.

## Documentatie

De documentatie staat in `docs/` en wordt met VitePress gebouwd:

```bash
bun run docs:dev
bun run docs:build
bun run docs:preview
```

GitHub Actions publiceert de site via `.github/workflows/docs.yml` naar GitHub
Pages. De base is standaard `/pq-widm/`; zet de repositoryvariabele `DOCS_BASE`
op `/` als de site op een eigen domein draait.

De app zelf bouwt met Bun. VitePress is alleen voor de documentsite.

## Status

M00, M01 en de tekstvorm van M02 zijn klaar. De app heeft een hub, hash-routes,
een timer, een trustdialoog en import voor `.widm` en `.widm-pakket`. De parser
leest en controleert het tekstformaat; de editor kan het bewerken en schoon
terugschrijven.

De vorm- en code-editor, wizard en drag-and-drop staan in M15. Sessieopslag,
thema's, rollen en de andere tools staan in M03, M04, M06 en M13. Zie
[ROADMAP.md](./ROADMAP.md) voor de planning.

## Opbouw

```text
src/
├─ brand.ts                 # naam, domein en disclaimer
├─ main.ts                  # Svelte mount en starttaal
├─ app/                     # shell, routes, hub, editor, timer, trustdialoog
├─ core/
│  ├─ types.ts              # tool-, sessie- en pakketcontract
│  ├─ tool-registry.ts      # ingebouwde tools en geladen pakketten
│  ├─ package-runtime.ts    # lifecycle, start/stop en rollback
│  ├─ trust.ts              # trustvraag, trustfout en codehash
│  ├─ widmpakket.ts         # zip lezen en pakketbestanden valideren
│  ├─ bestandsnamen.ts      # extensies, aliassen en import
│  ├─ i18n/                 # taalcatalogus en formatteren
│  └─ widm/                 # parser, schema's, serialisatie en deellink
├─ tools/timer/             # ingebouwde tool
└─ index.ts                 # publieke exports
scripts/
├─ dev.ts                   # Bun.serve dev-server
├─ svelte-compile.ts        # Svelte-plugin voor Bun
└─ build.ts                 # SPA, site, single-file en offline tools
pakketten/demo/              # demo.widm-pakket met code/main.js
tests/                       # unit- en contracttests
e2e/                         # browserflow voor trust en import
docs/                        # VitePress-site
```

De app heeft geen runtime-dependencies. De zip-lezer in
`src/core/widmpakket.ts` leest stored en deflate met `DecompressionStream`.
Svelte, TypeScript, Playwright, svelte-check en VitePress zijn
developmentdependencies.

## Pakketcode

Een `.widm`-bestand is tekst. Een `.widm-pakket` is een zip en mag
`code/main.js` bevatten. De app voert die code uit met `new Function`.

De loader `laadPakketMetVraag()` vraagt eerst:

> Dit pakket bevat code. Vertrouw je het?

Pas na bevestiging gaat `trusted: true` naar de runtime. Er is geen sandbox of
scanner. Importeer alleen pakketten van makers die je vertrouwt. Zie
[ADR-0002](./docs/adr/0002-toolcontract-en-package-runtime.md).

## Licenties

De code is MIT. Documentatie en voorbeeldpakketten zijn CC BY-SA 4.0. De
herkomst van fonts en beelden staat in [LICENTIES.md](./LICENTIES.md). De
Trol-PDF's zijn printmateriaal en horen niet in deze repository.
