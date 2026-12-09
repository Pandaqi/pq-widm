# PQ WIDM

PQ WIDM helpt je een avond in de trant van *Wie is de Mol?* voor te bereiden
en te draaien. Je stopt de spelers, de mol en de opdrachten in één
`.widm`-tekstbestand. De app leest en controleert dat bestand en toont daarna
de spelers, opdrachten, tools en timer.

PQ WIDM is gratis en open source. De code is MIT. De documentatie en de
voorbeeldpakketten zijn CC BY-SA 4.0. Zie [LICENTIES.md](./LICENTIES.md) voor
de herkomst van elk bestand.

**Gebruik je de app?** Begin met de
[Snelstart](https://github.com/pandaqi/pq-widm/blob/main/docs/handleiding/snelstart.md).
Je hoeft niets te installeren als je een kant-en-klaar `pq-widm.html` hebt.

## Voor gebruikers

### Je hebt de app gekregen

1. Zet `pq-widm.html` in een map die je terugvindt.
2. Dubbelklik op het bestand. De app opent in je browser.
3. Klik op **Kies pakket** en open je `.widm`- of `.widm-pakket`-bestand.

Een pakket zonder code is alleen tekst. Een pakket met code vraagt eerst of je
de maker vertrouwt. Weet je het niet? Klik op **Annuleer**.

### Je wilt zelf een avond maken

Open **Editor** in de app. Daar typ je de avond of vul je de formulieren in.
De app controleert je tekst en je kunt een schoon `.widm`-bestand downloaden.
Wil je snel beginnen? Op **Home** staat **Nieuwe avond maken**. De uitleg staat
in [Een pakket maken](https://github.com/pandaqi/pq-widm/blob/main/docs/handleiding/pakket-maken.md).

### Je zoekt hulp

De [handleiding](https://github.com/pandaqi/pq-widm/tree/main/docs/handleiding)
begint bij de snelstart en gaat daarna verder met importeren, de editor en de
timer. Wil je met meerdere apparaten spelen? Lees
[Samen spelen](https://github.com/pandaqi/pq-widm/blob/main/docs/verbindingen.md).
Korte antwoorden staan in de
[veelgestelde vragen](https://github.com/pandaqi/pq-widm/blob/main/docs/handleiding/veelgestelde-vragen.md).

## Voor ontwikkelaars

Vereist [Bun](https://bun.sh/).

```bash
bun install
bun run dev
```

Open [http://127.0.0.1:5173/](http://127.0.0.1:5173/). De dev-server draait op
Bun, met HMR.

### Bouwen

| Commando | Uitvoer |
|----------|---------|
| `bun run build` | SPA in `dist/` met `pq-widm.html` |
| `bun run build:site` | Site met een pagina per route en een sitemap |
| `bun run build:single` | Alleen `dist/pq-widm.html`, met JS en CSS inline |
| `bun run build:tool timer` | Eén offline tool |
| `bun run build:tools` | Alle offline tools |
| `bun run release:artifacts` | De zipbestanden en checksums in `dist/` |

Elke buildmodus accepteert `--minimaal` of `--alles`. Onderdelen kun je daarna
los aan- of uitzetten met `--zonder` en `--met`:

```bash
bun run build:site --zonder=editor,wizard,timer
bun run build:site:minimaal --met=help,thema
```

Zie [Architectuur](docs/architectuur.md) voor de namen en de routegevolgen.

### Controleren

```bash
bun run check:fast
```

Dat draait `svelte-check`, `tsc --noEmit` en de unit-tests. Het duurt seconden.

Een gerichte test of browserflow:

```bash
bun run test:focus tests/portofoon-kern.test.ts tests/portofoon-sessie.test.ts tests/herinneringen.test.ts
bun run test:ui -- m11-portofoon.spec.ts
```

De volledige controle:

```bash
bun run check
```

Dat draait `svelte-check`, `tsc --noEmit`, de unit-tests, het pakkettenlint, de
sitebuilds met beide themaprofielen, de single-file- en toolbuilds, de
groottegate, de VitePress-docs en daarna alle Playwright-flows. De browsertest
start zelf een Bun-dev-server op poort 5174. Gebruik deze alleen na een grote
wijziging die builds, docs en alle browserflows raakt.

Alleen de grootte van de laatste build meten:

```bash
bun run size
```

De kwaliteitspoort, de testlagen en de releasechecklist staan in
[Kwaliteit en release](./docs/release.md).

### Documentatie

De documentatie staat in `docs/` en wordt met VitePress gebouwd:

```bash
bun run docs:dev
bun run docs:build
bun run docs:preview
bun run test:docs
```

`docs:build` controleert eerst elke link, elk anker, elk volledig voorbeeld en
de dekking van alle tools. `test:docs` opent de site op 320 pixels, test het
toetsenbord en controleert dat de cheatsheet op één A4 past. Met
`bun run docs:screenshots` maak je de screenshots opnieuw uit de echte app.

GitHub Actions publiceert de site via `.github/workflows/docs.yml` naar GitHub
Pages. De base is standaard `/pq-widm/`. Zet de repositoryvariabele `DOCS_BASE`
op `/` als de site op een eigen domein draait.

## Opbouw

```text
src/
├─ index.html               # de enige HTML: container en startscript
├─ brand.ts                 # naam, domein en disclaimer
├─ main.ts                  # Svelte mount en starttaal
├─ app/                     # shell, routes, hub, editor, wizard, timer
│  ├─ pagina.ts             # titel, metadata en sitemap
│  ├─ router.ts             # echte paden op de site, hash elders
│  ├─ routes.ts             # routes, sitepaden en feature-eisen
│  ├─ Editor.svelte         # tekst, vorm, code en naslag
│  └─ teksten/              # teksten per optioneel scherm
├─ core/
│  ├─ types.ts              # tool-, sessie- en pakketcontract
│  ├─ verbinding/           # protocol, lobbyregels en transporten
│  ├─ tool-registry.ts      # ingebouwde tools en geladen pakketten
│  ├─ package-runtime.ts    # lifecycle, start/stop en rollback
│  ├─ trust.ts              # trustvraag, trustfout en codehash
│  ├─ widmpakket.ts         # zip lezen en pakketbestanden valideren
│  ├─ formaten/             # thema, sessie, resultaat en rol
│  ├─ i18n/                 # kern, register en formatteren
│  ├─ onderdelen.ts         # onderdelen die een build aan of uit zet
│  └─ widm/                 # parser, schema's, serialisatie en vormmodel
├─ tools/                   # ingebouwde tools met eigen code en view
└─ index.ts                 # publieke exports
scripts/                    # dev, build, generatoren en controles
assets/bron/                # originele bronbestanden, buiten de build
examples/
├─ pakketten/               # demo, klassiek en leeg pakket
├─ themas/                  # bron voor de ingebouwde thema's
├─ widm-theme/              # originele bronbestanden
└─ trol-ontwaakt-theme/     # originele bronbestanden
tests/
├─ *.test.ts                # unit- en contracttests
└─ e2e/                     # browserflows
vault/                      # oude versies, buiten de build
public/                     # manifest, serviceworker en iconen
docs/                       # VitePress-site
```

De app heeft twee runtime-dependencies: `qrcode` voor de lobby en `trystero`
voor verbindingen tussen apparaten. De zip-lezer in `src/core/widmpakket.ts`
leest stored en deflate met `DecompressionStream`. Svelte, TypeScript,
Playwright, svelte-check en VitePress zijn developmentdependencies.

## Pakketcode

Een `.widm`-bestand is tekst. Een `.widm-pakket` is een zip en mag
`code/main.js` bevatten. De app voert die code uit met `new Function`.

De loader `laadPakketMetVraag()` vraagt eerst:

> Dit pakket bevat code. Vertrouw je het?

Pas na bevestiging gaat `trusted: true` naar de runtime. Er is geen sandbox of
scanner. Importeer alleen pakketten van makers die je vertrouwt. Zie
[Architectuur](docs/architectuur.md#toolcontract).

## Privacy

Je pakketten, sessies en thema's staan in je browser. De app heeft geen
account, geen tracking en geen analytics. Bij spelen tussen apparaten gaan
berichten rechtstreeks van browser naar browser, dus deelnemers kunnen elkaars
IP-adres zien. De gehoste site loopt via Cloudflare en die bewaart gewone
bezoeklogs.

## Licenties

De code is MIT. Documentatie en voorbeeldpakketten zijn CC BY-SA 4.0. De
Trol-PDF's zijn printmateriaal en horen niet in deze repository.

PQ WIDM is een gratis, open source hulpmiddel voor het organiseren van een
Wie is de Mol?-achtige avond. Het is niet verbonden aan AVROTROS, NPO,
Woestijnvis of het televisieprogramma. Alle namen, logo's en beelden van
derden zijn eigendom van hun rechthebbenden.

Wil je helpen? Lees [Bijdragen](./docs/bijdragen.md) voor de kortste route en
de eisen per bijdrage.
