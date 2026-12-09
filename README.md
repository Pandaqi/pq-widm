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

Open **Editor** in de app. Daar typ je de avond of vul je de formulieren in;
de app controleert je tekst en je kunt een schoon `.widm`-bestand downloaden.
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

Een los bestand voor gebruik zonder server:

```bash
bun run build:single
```

Open daarna `dist/pq-widm.html`. Alle JavaScript, CSS en het voorbeeld zitten in
dat ene bestand.

De volledige app bevat drie thema's. Een kleine versie met alleen **Klassiek**,
zonder thema-editor en zonder ingebouwde hulp:

```bash
bun run build:single:minimaal
```

Elke buildmodus accepteert `--minimaal` of `--alles`. Onderdelen kun je daarna
los aan- of uitzetten met `--zonder` en `--met`:

```bash
bun run build:site --zonder=editor,wizard,timer
bun run build:site:minimaal --met=help,thema
```

Zie [Architectuur](docs/architectuur.md) voor de namen en de routegevolgen.

De snelle controle na elke wijziging:

```bash
bun run check:fast
```

Dat draait `svelte-check`, `tsc --noEmit` en de unit-tests. Het duurt seconden.

Een gerichte test of browserflow:

```bash
bun run test:focus tests/portofoon-kern.test.ts tests/portofoon-sessie.test.ts tests/herinneringen.test.ts
bunx playwright test e2e/m11-portofoon.spec.ts
```

De volledige controle:

```bash
bun run check
```

Dat draait `svelte-check`, `tsc --noEmit`, de unit-tests, het pakkettenlint, de
sitebuilds met beide themaprofielen, de single-file- en toolbuilds, de
groottegate, de VitePress-docs en daarna alle Playwright-flows. De browsertest
start zelf een Bun-dev-server op poort 5174. Gebruik deze alleen na een
milestone of een grote wijziging die builds, docs en alle browserflows raakt.

Alleen de grootte van de laatste build meten:

```bash
bun run size
```

De kwaliteitspoort, de testmatrix, de chaosscenario's en de handmatige
releasechecklist staan in [Kwaliteit en release](./docs/release.md).

## Documentatie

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
Pages. De base is standaard `/pq-widm/`; zet de repositoryvariabele `DOCS_BASE`
op `/` als de site op een eigen domein draait.

De app zelf bouwt met Bun. VitePress is alleen voor de documentsite.

## Status

Alle milestones M00 tot en met M24 zijn klaar. De app bevat de complete avond,
de groepen met een eigen portofoonkanaal en stand, de hosting-workflows en de
release-workflow. Alleen [M25](./docs/roadmap/25-menselijke-acceptatie.md) heeft
nog open taken: wat een echt account, een echt apparaat, echt papier, echte
mensen of een juridische keuze vraagt. Zie [ROADMAP.md](./ROADMAP.md).

### Hoe het groeide

M00 tot en met M17 zijn klaar. De app heeft een hub, een pad-router op de
statische site (hash op de SPA, het losse bestand en de offline tools), een
timer, een trustdialoog en import voor `.widm` en `.widm-pakket`. De parser
leest en controleert het tekstformaat. De editor heeft vier standen: tekst,
vorm, code en naslag. Slepen, plakken en de wizard gebruiken dezelfde
importflow.

M04 voegt de hub, de startwizard, de sessielevenscyclus, de rollen, de
instellingen en de PWA-basis toe. Sessies worden in `localStorage` bewaard en
overleven een refresh. De Playwright-tests dekken de rol-tabs, instellingen,
alles wissen, de smalle layout, printmedia, de skip-link, het losse bestand en
de PWA offline en update.

M05 voegt de lobby en de verbindingslaag toe. De spelleider deelt een
kamercode of QR, spelers kiezen een naam en wachten op goedkeuring, en het
scherm volgt de sessie. BroadcastChannel werkt op hetzelfde apparaat,
Trystero op andere apparaten. De fysieke netwerkmatrix, de PWA-installatie,
echte browserzoom en print op papier staan in M25.

M06 maakt de test echt: starten vanuit de lobby, live antwoorden van spelers,
voortgang op de host, sluiten, ranglijst, per-vraag-analyse, afvaller,
onthullen en de eigen uitslag op de telefoon. Antwoorden blijven lokaal bewaard
en kunnen als `.widm-resultaat` worden ingeleverd als de wifi wegvalt. De
test-UI, de host-import en de projectie-privacy hebben unit-tests; de volledige
netwerkmatrix met twee telefoons staat in M25.

M07 voegt de show toe: scènes met een eigen kleur, tekst, beeld, geluid en
notitie, een presentatorpaneel met grote knoppen en sneltoetsen, een
tweede venster dat elke scène volgt, een popup-fallback met QR en zes
ingebouwde geluidsaanwijzingen. De show werkt offline via BroadcastChannel,
herstelt na een herlaad en stuurt nooit de mol, antwoorden of notities naar de
projectie. De timer-scène wacht op M09 en de executie-scène op M08.

M08 tot en met M11 maken de rest van de avond af. De executie sluit aan op de
ranglijst met undo, pauze en een mol die pas na een klik in beeld komt. De
timer bewaart tijdstempels en kent fasen, beurten, een bom, een veilingklok en
een verborgen tijd. De code voegt sloten, hints, pogingen en een mastercode toe.
De portofoon is een tijdelijke chat per sessie met een anonieme modus, grenzen
per speler, geschiedenis voor late joiners en moderatie. De chat blijft in de
sessie bewaard en stoppen archiveert hem als herinnering. Het
herinneringenpaneel maakt van de chat, het logboek, de resultaten en de test een
tijdlijn met een schermvullende afterparty. De netwerk- en schermlezercontrole
op echte apparaten staat in M25.

M12 voegt het hoofdkwartier toe: een controlekamer met camera's, gedeelde
schermen, chat, notities, status en opnames. De spelleider beheert kanalen in
een instelbaar raster en kan alles tijdens de avond aanpassen. Meerdere
controlekamers kunnen tegelijk open zijn. Een opname downloadt meteen en komt
op de tijdlijn van de herinneringen. Er is geen vaste bovengrens op kanalen of
camera's.

M13 tot en met M16 maken de rest van de avond af. De molsessie geeft elke
speler een persoonlijke rolcode, molpost, hints en geheime opdrachten. De
spelleider brengt het draaiboek, de pot, de stand, het geluidsbord, de noodknop,
de preflight en het log samen. De pakketten voegen drie kant-en-klare avonden,
een galerij, een pakket-editor, een testloop en print toe. M16 maakt de
documentatie af met een cheatsheet op één A4, noodoplossingen, screenshots uit
de echte app en een build die elke link, elk voorbeeld en elke toolpagina
controleert.

M17 maakt de kwaliteit meetbaar. `bun run check` is dezelfde poort als CI:
unit-tests, builds, de docs, alle browserflows, axe op de kernschermen en de
groottegate. De opslagketen valt terug van vaste opslag naar het tabblad en dan
naar het geheugen, met een blijvende banner. Een volle opslag geeft een melding
met een exportknop in plaats van stil dataverlies. De chaosmatrix en de
handmatige releasechecklist staan in
[Kwaliteit en release](./docs/release.md). De browser-, projector- en
papiermatrix met echte apparaten wordt bij de release afgevinkt.

Ook de vijf uitwisselingsformaten zijn klaar: `.widm-thema`,
`.widm-sessie`, `.widm-resultaat`, `.widm-rol` en de JSON-export van een
resultaat. Elk heeft een model, parser, schrijver en tests. De rolcheck staat
in M13 en bouwt op hetzelfde model. Zie
[ROADMAP.md](./ROADMAP.md) voor de planning.

## Opbouw

```text
src/
├─ brand.ts                 # naam, domein en disclaimer
├─ main.ts                  # Svelte mount en starttaal
├─ app/                     # shell, routes, hub, editor, wizard, timer
│  ├─ router.ts             # echte paden op de site, hash elders
│  ├─ routes.ts             # routes, sitepaden en feature-eisen
│  ├─ Help.svelte           # ingebouwde hulp, alleen in builds met hulp
│  ├─ Editor.svelte         # tekst, vorm, code en naslag
│  ├─ VormEditor.svelte     # formulieren uit de schema's
│  ├─ CodeEditor.svelte     # pakketbestanden en zip-export
│  ├─ SchemaNaslag.svelte   # gegenereerde toolreferentie
│  ├─ Spelleider.svelte     # lobby en verbinding
│  ├─ Speler.svelte         # joinen en meedoen
│  ├─ Scherm.svelte         # projectie volgt de sessie
│  └─ Wizard.svelte         # vijf stappen naar een geldig pakket
├─ core/
│  ├─ types.ts              # tool-, sessie- en pakketcontract
│  ├─ verbinding/           # protocol, lobbyregels en transporten
│  ├─ tool-registry.ts      # ingebouwde tools en geladen pakketten
│  ├─ package-runtime.ts    # lifecycle, start/stop en rollback
│  ├─ trust.ts              # trustvraag, trustfout en codehash
│  ├─ widmpakket.ts         # zip lezen en pakketbestanden valideren
│  ├─ zip-schrijven.ts      # zip schrijven
│  ├─ widmpakket-schrijven.ts # pakketmap maken
│  ├─ bestandsnamen.ts      # extensies, aliassen en import
│  ├─ formaten/             # thema, sessie, resultaat en rol
│  ├─ i18n/                 # kern, register en formatteren
│  ├─ onderdelen.ts         # onderdelen die een build aan of uit zet
│  └─ widm/                 # parser, schema's, serialisatie en vormmodel
├─ tools/index.ts           # ingebouwde tools van deze build
├─ tools/timer/             # tool met eigen code, schema, teksten en view
├─ app/teksten/             # teksten per optioneel scherm
└─ index.ts                 # publieke exports
scripts/
├─ dev.ts                   # Bun.serve dev-server
├─ svelte-compile.ts        # Svelte-plugin voor Bun
└─ build.ts                 # SPA, site, single-file en offline tools
pakketten/                   # demo, klassiek en leeg pakket
tests/                       # unit- en contracttests
e2e/                         # browserflow voor trust, rollen, PWA en lobby
docs/                        # VitePress-site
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
[ADR-0002](./docs/adr/0002-toolcontract-en-package-runtime.md).

## Privacy

Je pakketten, sessies en thema's staan in je browser. De app heeft geen
account, geen tracking en geen analytics. Bij spelen tussen apparaten gaan
berichten rechtstreeks van browser naar browser, dus deelnemers kunnen elkaars
IP-adres zien. De gehoste site loopt via Cloudflare en die bewaart gewone
bezoeklogs.

## Licenties

De code is MIT. Documentatie en voorbeeldpakketten zijn CC BY-SA 4.0. De
herkomst van fonts en beelden staat in [LICENTIES.md](./LICENTIES.md). De
Trol-PDF's zijn printmateriaal en horen niet in deze repository.

PQ WIDM is een gratis, open source hulpmiddel voor het organiseren van een
Wie is de Mol?-achtige avond. Het is niet verbonden aan AVROTROS, NPO,
Woestijnvis of het televisieprogramma. Alle namen, logo's en beelden van
derden zijn eigendom van hun rechthebbenden.

Wil je helpen? Lees [Bijdragen](./docs/bijdragen.md) voor de kortste route en
de eisen per bijdrage.
