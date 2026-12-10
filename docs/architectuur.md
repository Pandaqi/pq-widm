# Architectuur

Dit is voor ontwikkelaars. Wil je de app alleen gebruiken? Begin bij de
[Snelstart](/handleiding/snelstart). Je hoeft dit document niet te lezen.

De app is één statische bundel. De dev-server en de build gebruiken Bun. De
documentsite gebruikt VitePress.

## Opbouw

```text
src/
├─ index.html               # de enige HTML: container en startscript
├─ main.ts                  # taal, startroute, thema en Svelte mounten
├─ app/
│  ├─ App.svelte            # shell, router, import en sessies
│  ├─ pagina.ts             # titel, metadata en sitemap
│  ├─ router.ts             # pad- of hashroute, links en navigatie
│  ├─ routes.ts             # routes, sitepaden en onderdeeleisen
│  ├─ Hub.svelte            # hub, bestandskiezer en archief
│  ├─ Editor.svelte         # tekst, vorm, code en naslag
│  ├─ PakketView.svelte     # samenvatting, diagnostiek en print
│  ├─ ToolRoute.svelte      # tool op /tool/<id>/ of #/tool/<id>
│  ├─ Wizard.svelte         # vijf stappen naar een geldig pakket
│  └─ teksten/              # teksten per optioneel scherm
├─ core/
│  ├─ types.ts              # tool-, sessie- en pakketcontract
│  ├─ tool-registry.ts      # ingebouwde tools en geladen pakketten
│  ├─ package-runtime.ts    # lifecycle, start/stop en rollback
│  ├─ trust.ts              # trustvraag, trustfout en codehash
│  ├─ widmpakket.ts         # zip lezen en pakketbestanden valideren
│  ├─ formaten/             # thema, sessie, resultaat en rol
│  ├─ sessie/cyclus.ts      # pure sessiestatus en acties
│  ├─ i18n/                 # register, t(), sleutels en taalladers
│  ├─ widm/                 # parser, schema's, waarde en serialisatie
│  ├─ thema/                # tokens, standaardsets en gegenereerde data
│  └─ onderdelen.ts         # namen van de buildvlaggen
├─ tools/                   # ingebouwde tools met meta, schema en view
└─ index.ts                 # publieke exports
scripts/                    # dev, build, generatoren en controles
public/                     # manifest, serviceworker en iconen
assets/bron/                # originele bronbestanden, buiten de build
examples/
├─ pakketten/               # demo, klassiek en leeg
├─ themas/                  # bron voor de ingebouwde thema's
├─ widm-theme/              # originele bronbestanden
└─ trol-ontwaakt-theme/     # originele bronbestanden
tests/
├─ *.test.ts                # unit- en contracttests
└─ e2e/                     # browserflows
vault/                      # oude versies, buiten de build
docs/                       # VitePress-site
```

De app heeft twee runtime-dependencies: `qrcode` en `trystero`. Svelte,
TypeScript, Playwright, svelte-check en VitePress staan in `devDependencies`.

## Draaien en bouwen

De dev-server is `scripts/dev.ts`. Die gebruikt `Bun.serve` op
`127.0.0.1:5173` met HMR. De Svelte-plugin staat in
`scripts/svelte-compile.ts` en wordt via `bunfig.toml` geladen. De plugin
compileert elk `.svelte`-bestand met `css: "injected"` en `runes: true`.

`scripts/build.ts` gebruikt dezelfde plugin met `dev: false` en daarna
`Bun.build`:

| Modus | Commando | Uitvoer |
|-------|----------|---------|
| SPA | `bun run build` | `dist/index.html`, `app.js`, `app.css` en `dist/pq-widm.html` |
| Site | `bun run build:site` | SPA plus een pagina per statische route en `sitemap.xml` |
| Single | `bun run build:single` | Alleen `dist/pq-widm.html`, met JS en CSS inline |
| Tool | `bun run build:tool timer` | `dist/offline/timer/index.html` |
| Tools | `bun run build:tools` | Alle tools met een offline variant |

Elke modus kent twee profielen:

| Profiel | Vlag | Thema's | Standaardthema | Onderdelen |
|---------|------|---------|----------------|------------|
| Volledig | `--alles` (standaard) | Basis, Klassiek, Trol Ontwaakt | Basis | alles |
| Minimaal | `--minimaal` | Klassiek | Klassiek | geen thema-editor, geen hulp |

`scripts/build.ts` kiest bij het bundelen de bijbehorende themaset
(`src/core/thema/standaard/alles.ts` of `minimaal.ts`). De bron staat in
`examples/themas/` en `bun run thema:genereer` schrijft beide sets. Het eerste
thema van een set is het standaardthema en de fallback.

Bovenop het profiel zet je elk onderdeel los aan of uit:

```bash
bun run build:site --zonder=editor,wizard,timer
bun run build:site:minimaal --met=help,thema
```

De namen staan in `src/core/onderdelen.ts`. Een uitgezet onderdeel levert geen
eigen pagina, knop, chunk of teksten op. De buildvlaggen staan als bare
constanten in de app (`__PQ_EDITOR__`, `__PQ_THEMA__`, `__PQ_PAD_ROUTER__` en
zo verder). Bun vervangt ze tijdens het bundelen. In de dev-server zet
`src/app/dev-vlaggen.ts` ze bij het starten op `true`, uit dezelfde lijst met
onderdelen.

De SPA- en site-build splitsen de routes in chunks. De single-file build zet
splitting uit en inlinet daarna JavaScript en CSS. De build controleert of de
offline pagina niet meer naar `app.js` verwijst.

## Pagina en metadata

`src/index.html` bevat alleen de app-container, het startscript en de drie
basis-tags die de browser nodig heeft. De build zet daar de stylesheet en het
gebundelde script bij. Titel, beschrijving, canonical, deelkaart, manifest en
iconen zet de app bij het starten. `src/app/pagina.ts` is daar de enige bron.
Dezelfde module schrijft de sitemap.

## Routes

Er is één router met twee vervoermiddelen:

- De **site-build** gebruikt echte paden: `/help/`, `/thema/`, `/tool/timer/`.
  Elke pagina is een eigen `index.html`, dus een reload en een deep link werken
  zonder hash. Een submap zoals `/pq-widm/help/` werkt ook: de router haalt de
  deploybase uit het pad en schrijft hem bij elke link terug.
- De **SPA, de single-file build en de offline tools** gebruiken hash-routes:
  `#/help`, `#/tool/timer`. Die werken ook vanaf `file://`.

`src/app/router.ts` is de enige ingang. `linkVoor()` maakt van een route de
juiste href, `navigeer()` past de geschiedenis aan zonder reload en
`volgLink()` vangt een gewone klik af. `huidigeRoute()` leest eerst een hash en
dan het pad. `startRouteToepassen()` zet de startroute van een offline bestand
(`data-start-route`) of de SPA goed.

Pakketdetails en pakket-tools hebben geen statische pagina en blijven altijd
een hash-route. De build zet `data-route` op de body van elke pagina. De
rootpagina gebruikt dat als vangnet voor een submap.

De routecomponenten worden pas geladen als een route ze nodig heeft. Daardoor
blijft de eerste chunk klein. Een uitgezet onderdeel wordt niet geïmporteerd en
krijgt ook geen pagina in de site-build.

## Editor en import

De editor heeft vier standen: tekst, vorm, code en naslag. De tekststand is de
bron. De vormstand leest die tekst, toont formulieren uit de schema's en
schrijft canonieke tekst terug. De codestand beheert de bestanden van een
`.widm-pakket` en exporteert opnieuw een zip. De naslagstand komt uit dezelfde
schema's.

De vormstand schrijft niet bij elke toets naar de tekst. Hij bewaart zijn
uitvoer apart in `editor-opslag.ts` tot de gebruiker bevestigt. Daardoor
overleeft een onbevestigde wijziging een routewissel of herlaad. Bij het
verlaten van de stand of bij downloaden toont de editor eerst de
normalisatiedialoog.

Import gaat altijd door `importeerBestand()` in `src/app/importer.ts`: de
bestandskiezer, slepen en plakken gebruiken dezelfde trust- en foutflow. De
wizard op `#/nieuw` maakt een pakket en opent het via dezelfde importflow.

## Sessies en opslag

Een sessie wordt na het lezen geopend en in `localStorage` bewaard. Een
resultaat wordt alleen toegevoegd aan de sessie met dezelfde `sessieId`. Een
rolbestand verandert nooit de hostsessie.

De sessie staat onder `pqwidm:v1:sessies`, met de actieve id in dezelfde
opslag. De statusovergangen staan puur in `src/core/sessie/cyclus.ts`. De UI
roept die aan en bewaart het resultaat. Zo blijven starten, pauzeren, hervatten,
afronden, heropenen, archiveren, dupliceren en opnieuw spelen los van Svelte
testbaar.

De instellingen staan onder `pqwidm:v1:instellingen` en gelden per apparaat.
De rol staat in `sessionStorage` en komt uit `?als=speler` of `?als=scherm`.
De hostroutes weigeren die rollen via een UX-guard. Dat is geen
beveiligingsgrens.

De gehoste build heeft `public/manifest.webmanifest`, een serviceworker en
192/512-iconen. De serviceworker wordt alleen op https of een lokale gebouwde
versie geregistreerd, nooit in de dev-server of de single-file build. Hij
cachet de app-shell, gebruikt een versie in de cachenaam en toont een
herlaadvraag bij een update.

## Taal

De UI en de parser gebruiken `t()` uit `src/core/i18n/`. De Nederlandse kern
staat altijd in `teksten/kern.ts`. Elk optioneel scherm en elke tool heeft een
eigen tekstmodule die zich bij het laden registreert met `registreerTeksten()`.
Daardoor kan een build de teksten van een uitgezet onderdeel weglaten. De
sleutels staan als type in `sleutels.ts`. Zie [Taal en i18n](/i18n).

## Parser en formaat

`src/core/widm/` is framework-vrij en de enige bron voor het tekstformaat.
`parseWidm(tekst, opties)` leest koppen op vier niveaus, subkoppen en eigenschappen,
coerceert waarden volgens het schema en geeft altijd een `WidmResultaat` terug.
De parser gooit nooit.

- `#` is een sectie, `##` een element, `###` een tool, `####` een eigenschap.
  Een kop bevat geen `=>`.
- Onbekende sleutels en secties worden bewaard, zodat een nieuwer bestand
  round-tript zonder verlies.
- Duurwaarden worden intern milliseconden en bij export weer leesbaar
  (`20m`, `1u30m`, `500ms`).
- `serialiseerWidm(pakket, { schemas })` schrijft canoniek. De round-trip is
  waarden-gelijk.
- `src/core/bestandsnamen.ts` kent de canonieke extensies en de oude aliassen.
  De app schrijft altijd de canonieke naam.

De volledige referentie staat in [Het `.widm`-formaat](/formaten/widm).

## Pakketten lezen

`src/core/widmpakket.ts` leest `.widm-pakket`-zips zonder zip-library. De lezer
is async omdat deflate via `DecompressionStream("deflate-raw")` gaat.

De lezer controleert de end-of-central-directory, de centrale map en de lokale
headers. Hij ondersteunt stored en deflate, weigert ZIP64 en versleutelde
bestanden, en controleert paden op `..`, absolute paden en schijflabels. De limieten zijn 200 MB voor het pakket, 512 bestanden, 2 MB voor `pakket.widm`
en 2 MB voor `code/main.js`.

`scripts/zip.ts` is een kleine writer voor tests. Die schrijft alleen stored
bestanden. De lezer test daarnaast deflate met een zelfgemaakte zip.

## Toolcontract

Een ingebouwde tool levert `meta`, `schema` en `create(ctx, waarden)`. De
`create` geeft een `ToolInstance` met `state`, `load`, `summary` en optioneel
`commands`.

Een pakket-tool heeft dezelfde optionele methoden, maar wordt pas gestart als
de app hem mount. De runtime maakt daar een `GestartePakketTool` van. `stop()`
hoort bij de runtime, niet bij de view.

## Twee fasen

1. **Registreren.** `laadPakketMetVraag()` vraagt eerst aan de UI. Alleen na
   bevestiging roept hij de low-level `laadPakket()` aan. Daarna draait
   `code/main.js` met een vergrendelbare `app`. `app.sessie` is `null`.
2. **Starten.** De parser gebruikt de verzamelde schema's. Daarna start de app
   een tool met `ctx.waarden` en de sessie. `ToolRegistry.startPackageTool()`,
   `startPackageScreen()` en `startPackageOverride()` zetten de sessie op de
   pakket-app en geven de tool zijn waarden.

De registratie-app is na de code gesloten. Een pakket kan zijn eigen tool dus
niet halverwege de avond toevoegen of verwijderen.

## Vertrouwen

De enige vraag is:

> Dit pakket bevat code. Vertrouw je het?

Zonder bevestiging wordt de code niet uitgevoerd. Met bevestiging is er geen
sandbox: de code heeft dezelfde toegang als de pagina. Dat is een bewuste
keuze, geen ontbrekende beveiliging. De exacte tekst staat in
`VERTROUWENSVRAAG`. `laadPakketMetVraag()` is de loader die de UI vraagt en pas
daarna de runtime aanroept. `laadPakket()` is de geteste onderlaag en verwacht
`trusted: true` van de caller.

## Registry

`ToolRegistry` kent ingebouwde tools en geladen pakketten. Tool-id's zijn
globaal uniek. Een override mag alleen een ingebouwde tool vervangen en krijgt
via `ctx.tool` toegang tot de bestaande state en commando's. `removePackage()`
stopt alle actieve tools, schermen en overrides van dat pakket.

## Checks

```bash
bun install
bun run check:fast
```

`check:fast` draait `svelte-check`, `tsc --noEmit` en de unit-tests. De volledige
`bun run check` doet daarna ook het pakkettenlint, alle builds, de groottegate,
de docs en de browserflows. De UI-test start via
`tests/playwright.config.ts` een
Bun-server op poort 5174.
