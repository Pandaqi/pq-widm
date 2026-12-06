# Architectuur

Dit is voor ontwikkelaars. Wil je de app alleen gebruiken? Begin bij de
[Snelstart](/handleiding/snelstart). Je hoeft dit document niet te lezen.

De app is één statische bundel. De dev-server en de build gebruiken Bun; de
documentsite gebruikt VitePress. Hieronder staat hoe de onderdelen samenhangen.

De volledige milestone staat in [M01](./roadmap/01-architectuur.md); dit
document beschrijft wat er nu echt staat.

## Wat er nu is

```text
src/
├─ brand.ts                 # naam en disclaimer
├─ main.ts                  # starttaal, startroute en Svelte mounten
├─ app/
│  ├─ App.svelte            # shell, router en import
│  ├─ router.ts             # pad- of hashroute, links en navigatie
│  ├─ routes.ts             # routes, sitepaden en onderdeeleisen
│  ├─ Help.svelte           # ingebouwde hulp, lazy geladen
│  ├─ Hub.svelte            # hub, bestandskiezer en archief
│  ├─ SessiePaneel.svelte   # sessiekaart met levenscyclusacties
│  ├─ SessieStart.svelte    # startwizard: spelers, mol en thema
│  ├─ Onboarding.svelte     # eerste-keer-uitleg
│  ├─ Instellingen.svelte   # thema, geluid, opslag en zelftest
│  ├─ RolGuard.svelte       # UX-grens voor speler en scherm
│  ├─ TimerView.svelte      # zichtbare timer met timestamp-ticker
│  ├─ ToolRoute.svelte      # tool op /tool/<id>/ of #/tool/<id>
│  ├─ PackageToolView.svelte
│  ├─ PakketView.svelte     # samenvatting, diagnostiek en opdrachten
│  ├─ Editor.svelte         # vier standen: tekst, vorm, code, naslag
│  ├─ VormEditor.svelte     # schema-gestuurde formulieren
│  ├─ VeldInvoer.svelte     # één formulierveld per schematype
│  ├─ CodeEditor.svelte     # pakketbestanden, preview en zip-export
│  ├─ SchemaNaslag.svelte   # gegenereerde toolreferentie
│  ├─ NormalisatieDialog.svelte # wijzigingslijst vóór download
│  ├─ Wizard.svelte         # vijf stappen naar een geldig pakket
│  ├─ teksten/              # teksten per optioneel scherm
│  ├─ TrustDialog.svelte    # modale trustvraag
│  ├─ pakket-import.ts      # parseropties uit een geladen codepakket
│  ├─ editor-opslag.ts      # lokaal concept, geen upload
│  ├─ sessie-opslag.ts      # sessies in localStorage
│  ├─ sessie-start.ts       # startconfiguratie van de wizard
│  ├─ sessie-acties.ts      # acties van het sessiepaneel
│  ├─ instellingen.ts       # apparaatinstellingen en zelftest
│  ├─ rol.ts                # rol per tab via ?als=
│  ├─ wakker.ts             # wake lock tijdens een actieve sessie
│  └─ opslag.ts             # optionele localStorage-adapter
├─ core/
│  ├─ types.ts              # tool-, sessie- en pakketcontract
│  ├─ tool-registry.ts      # ingebouwde tools en geladen pakketten
│  ├─ package-runtime.ts    # lifecycle, start/stop en rollback
│  ├─ registratie-app.ts    # tijdelijke app tijdens code-registratie
│  ├─ trust.ts              # trustvraag, trustfout en codehash
│  ├─ widmpakket.ts         # zip lezen en pakketbestanden valideren
│  ├─ zip-schrijven.ts      # zip zonder compressie
│  ├─ widmpakket-schrijven.ts # pakketmap maken
│  ├─ bestandsnamen.ts      # extensies, aliassen en import
│  ├─ formaten/
│  │  ├─ document.ts        # gedeelde lezer voor secties en records
│  │  ├─ thema.ts           # thema.txt en de .widm-thema-zip
│  │  ├─ sessie.ts          # het .widm-sessie-model
│  │  ├─ resultaat.ts       # resultaattekst, JSON en samenvoegen
│  │  └─ rol.ts             # persoonlijk rolbestand en controle
│  ├─ sessie/
│  │  └─ cyclus.ts          # pure sessiestatus en acties
│  ├─ i18n/
│  │  ├─ index.ts           # register, t(), laden en formatteren
│  │  ├─ sleutels.ts        # alle berichtsleutels als type
│  │  ├─ types.ts           # catalogus, meervoud en taallader
│  │  ├─ nl.ts              # re-export van de kern
│  │  └─ teksten/kern.ts    # teksten die elk scherm nodig heeft
│  ├─ widm/
│  │  ├─ parser.ts          # koppen, subkoppen, records, validatie
│  │  ├─ schemas.ts         # velden van alle acht tools
│  │  ├─ waarde.ts          # coercie van tekst naar waarde
│  │  ├─ serialiseer.ts     # canonieke export en round-trip
│  │  ├─ vorm.ts            # vormmodel, normalisatie en referentie
│  │  ├─ voorbeeld.ts       # referentiepakket
│  │  └─ delen.ts           # base64url-deellink
│  ├─ ids.ts                # id-validatie
│  ├─ onderdelen.ts         # onderdelen voor de buildvlaggen
│  └─ fouten.ts             # fout naar leesbare tekst
├─ tools/index.ts           # ingebouwde tools van deze build
├─ tools/timer/             # tool: meta, schema, logica, teksten en view
└─ index.ts                 # publieke exports
scripts/
├─ dev.ts                   # Bun.serve dev-server
├─ svelte-compile.ts        # Svelte-plugin voor Bun
├─ build.ts                 # SPA, site, single-file en offline tools
├─ maak-fixture.ts          # demo.widm-pakket maken
├─ maak-pwa-iconen.ts       # PNG-iconen uit het SVG-logo
├─ zip.ts                   # minimale zip-writer voor tests
└─ genereer-toolreferentie.ts # docs/tools/referentie.md
public/                     # manifest, serviceworker en iconen
bunfig.toml                 # Svelte-plugin voor de dev-server
pakketten/demo/              # tekst, code/main.js en demo.widm-pakket
tests/                      # unit- en contracttests
e2e/trust-import.spec.ts    # browserflow voor trust en import
e2e/vorm-bewaren.spec.ts    # vormwijziging overleeft een routewissel
docs/                       # VitePress-site
```

De app heeft geen runtime-dependencies. Svelte, TypeScript, Playwright,
svelte-check en VitePress staan in `devDependencies`.

## Draaien en bouwen

De dev-server is `scripts/dev.ts`. Die gebruikt `Bun.serve`, standaard op
`127.0.0.1:5173`, met HMR en één route voor `index.html`. De Svelte-plugin staat
in `scripts/svelte-compile.ts` en wordt via `bunfig.toml` geladen:

```toml
[serve.static]
plugins = ["./scripts/svelte-compile.ts"]
```

De plugin compileert elk `.svelte`-bestand met `generate: "client"`,
`css: "injected"` en `runes: true`. De CSS komt dus in de JavaScript-chunk van
de route terecht. Dat scheelt een tweede bestand en houdt de single-file build
eenvoudig.

`scripts/build.ts` gebruikt dezelfde plugin, maar dan met `dev: false`. Daarna
volgt `Bun.build`:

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
(`src/core/thema/standaard/alles.ts` of `minimaal.ts`). De bron blijft
`themas/`; `bun run thema:genereer` schrijft beide sets. Het eerste thema van
een set is het standaardthema en de fallback. De buildgate controleert alleen
de thema's die in dat profiel zitten. `bun run thema:controleer` en
`bun run contrast` controleren de bron en dus alle thema's.

Bovenop het profiel zet je elk onderdeel los aan of uit:

```bash
bun run build:site --zonder=editor,wizard,timer
bun run build:site:minimaal --met=help,thema
```

De namen staan in `src/core/onderdelen.ts`: `editor`, `thema`, `wizard`,
`help` en `timer`. `--minimaal` is dus niets anders dan het volledige profiel
met `thema` en `help` uit; `--met` zet ze weer aan. Een uitgezet onderdeel
levert geen eigen pagina, knop, chunk of teksten op. De buildvlaggen staan als
bare constanten in de app (`__PQ_EDITOR__`, `__PQ_THEMA__`, `__PQ_WIZARD__`,
`__PQ_HELP__`, `__PQ_TIMER__`, `__PQ_PAD_ROUTER__`); Bun vervangt ze tijdens
het bundelen. De dev-server zet ze in `index.html` op `true`, want daar staat
alles aan.

Voorbeeld: `bun run scripts/build.ts site --minimaal`.

De SPA- en site-build splitsen de routes in chunks. De single-file build zet
splitting uit en inlinet daarna JavaScript en CSS. De build controleert of de
offline pagina niet meer naar `app.js` verwijst.

Svelte laat dev-controles achter `if (DEV)` staan. Bun vouwt die niet weg als
`DEV` uit een module komt, dus vervangt `svelteProductie` in de build de
Svelte-bron door `false`. Zonder die stap blijft er ongeveer 13 kB aan
dev-controles in de bundel zitten.

De documentsite gebruikt VitePress. Dat is een aparte build met een eigen
config in `docs/.vitepress/config.ts`. De appbuild staat daar los van.

## Routes

Er is één router met twee vervoermiddelen:

- De **site-build** gebruikt echte paden: `/help/`, `/thema/`, `/tool/timer/`.
  Elke pagina is een eigen `index.html`, dus een reload en een deep link werken
  zonder hash. Een submap zoals `/pq-widm/help/` werkt ook: de router haalt de
  deploybase uit het pad en schrijft hem bij elke link terug.
- De **SPA, de single-file build en de offline tools** gebruiken hash-routes:
  `#/help`, `#/tool/timer`. Die werken ook vanaf `file://`, waar geen server
  paden kan afhandelen.

`src/app/router.ts` is de enige ingang. `linkVoor()` maakt van een route de
juiste href, `navigeer()` past de geschiedenis aan zonder reload en
`volgLink()` vangt een gewone klik af. Ctrl/Cmd, Shift en de middelste
muisknop blijven gewone browserlinks. `huidigeRoute()` leest eerst een hash en
dan het pad; `startRouteToepassen()` zet de startroute van een offline bestand
(`data-start-route`) of de SPA goed.

Pakketdetails en pakket-tools hebben geen statische pagina en blijven altijd
een hash-route. Een site-pagina kan dus een pad hebben en daarnaast een hash
voor een pakket. De build zet `data-route` op de body van elke pagina; de
rootpagina gebruikt dat als vangnet voor een submap.

De routecomponenten en de pakketimport worden pas geladen als een route ze
nodig heeft. Daardoor blijft de eerste chunk klein. De shell bevat de hub, de
navigatie en de gedeelde state. Een uitgezet onderdeel wordt niet geïmporteerd;
de bijbehorende route bestaat dan ook niet in de site-build.

## Editor en import

De editor heeft vier standen: tekst, vorm, code en naslag. De tekststand is de
bron. De vormstand leest die tekst, toont formulieren uit de schema's en
schrijft canonieke tekst terug. De codestand beheert de bestanden van een
`.widm-pakket` en exporteert opnieuw een zip. De naslagstand komt uit dezelfde
schema's.

De vormstand schrijft niet bij elke toets naar de tekst. Hij bewaart zijn
uitvoer apart in `editor-opslag.ts` tot de gebruiker bevestigt. Daardoor
overleeft een onbevestigde wijziging een routewissel of herlaad, en verdwijnt
commentaar niet stil. Bij het verlaten van de stand of bij downloaden toont de
editor eerst de normalisatiedialoog.

Import gaat altijd door `importeerBestand()` in `src/app/importer.ts`: de
bestandskiezer, slepen en plakken gebruiken dezelfde trust- en foutflow. De wizard op `#/nieuw` maakt een pakket en opent het via dezelfde importflow. De
vijf uitwisselingsformaten komen uit `src/core/formaten/` en worden bij import
gelezen, gecontroleerd en samengevat.

Een sessie wordt na het lezen geopend en in `localStorage` bewaard; een
resultaat wordt alleen toegevoegd aan de sessie met dezelfde `sessieId`. Een
rolbestand verandert nooit de hostsessie: de app controleert het en toont de
melding op het apparaat waar het bestand wordt geopend.

## Uitwisselingsformaten

`src/core/formaten/` bevat de modellen die geen pakket zijn:

| Formaat | Model | Vorm |
|---------|-------|------|
| `.widm-thema` | `thema.ts` | Zip met `thema.txt`, optioneel css, fonts en beelden |
| `.widm-sessie` | `sessie.ts` | JSON |
| `.widm-resultaat` | `resultaat.ts` | Tekst; JSON is een export |
| `.widm-rol` | `rol.ts` | Tekst; JSON is een export |

Alle vier leunen op `document.ts` voor dezelfde leesbare grammar: een kop is
een naam, een instelling is `Sleutel => Waarde`. Een onbekende waarde wordt
bewaard; een fout krijgt een regelnummer en een Nederlandse uitleg. De
resultaat- en rolmodellen hebben daarnaast een JSON-schema en een export die
standaard geen codes of geheimen meeneemt.

Een `.widm-sessie` is het enige formaat dat de app ook zelf bewaart. De sessie
staat onder `pqwidm:v1:sessies`, met de actieve id in dezelfde opslag. De
statusovergangen staan puur in `src/core/sessie/cyclus.ts`; de UI roept die aan
en bewaart het resultaat. Zo blijven starten, pauzeren, hervatten, afronden,
heropenen, archiveren, dupliceren en opnieuw spelen los van Svelte testbaar.

## Sessies, instellingen en offline

De sessie-opslag is klein genoeg voor `localStorage` en is synchroon te lezen
vóór de eerste render. Thema-assets blijven in IndexedDB; pakketten en
pakketcode leven in het geheugen en moeten na een herlaad opnieuw worden
geïmporteerd. Een sessie bewaart de pakkettekst, spelers, mol, thema,
resultaten en het log, zodat de avond niet van het bronbestand afhankelijk is.

De instellingen staan onder `pqwidm:v1:instellingen` en gelden per apparaat.
De rol staat in `sessionStorage` en komt uit `?als=speler` of `?als=scherm`.
De hostroutes weigeren die rollen via een UX-guard; dat is geen
beveiligingsgrens. Zie [ADR-0004](./adr/0004-opslag-en-sessiegrens.md).

De gehoste build heeft `public/manifest.webmanifest`, een serviceworker en
192/512-iconen. De serviceworker wordt alleen op https of een lokale gebouwde
versie geregistreerd, nooit in de dev-server of de single-file build. Hij
cachet de app-shell, gebruikt een versie in de cachenaam en toont een
herlaadvraag bij een update. De single-file build detecteert `file://` en toont
een offline-tip. De PWA-installatie op een fysiek toestel is nog niet getest.

## Taal

De UI en de parser gebruiken `t()` uit `src/core/i18n/`. De Nederlandse kern
staat altijd in `teksten/kern.ts`. Elk optioneel scherm en elke tool heeft een
eigen tekstmodule die zich bij het laden registreert met `registreerTeksten()`.
Daardoor kan een build de teksten van een uitgezet onderdeel weglaten zonder in
één groot bestand te filteren. De sleutels staan als type in `sleutels.ts`.

De starttaal staat in `STANDAARD_TAAL` en komt via `standaardTaal()` terug.
`laadStandaardTaal()` wacht op die catalogus vóór de eerste render. Er is nog
geen taalkiezer in de UI. Zie [docs/i18n.md](./i18n.md).

## Parser en formaat

`src/core/widm/` is framework-vrij en de enige bron voor het tekstformaat.
`parseWidm(tekst, opties)` leest koppen op vier niveaus, subkoppen en records,
coerceert waarden volgens het schema en geeft altijd een `WidmResultaat`
terug: het pakket, de diagnoses en een samenvatting. De parser gooit nooit.

- `#` is een sectie, `##` een element, `###` een tool, `####` een record.
  Een kop bevat geen `=>`; dat is `HEADER_MET_PIJL` met een voorbeeld.
- Onbekende sleutels en secties worden bewaard, zodat een nieuwer bestand
  round-tript zonder verlies.
- Duurwaarden worden intern milliseconden en bij export weer leesbaar
  (`20m`, `1u30m`, `500ms`).
- `serialiseerWidm(pakket, { schemas })` schrijft canoniek; de round-trip is
  waarden-gelijk.
- `src/core/bestandsnamen.ts` kent de canonieke gestreepte extensies en de
  oude aliassen; de app schrijft altijd de canonieke naam.
- De volledige referentie staat in [docs/formaten/widm.md](./formaten/widm.md).

De app gebruikt de parser bij import, in de teksteditor en bij het laden van een
gedeelde link. De vorm- en code-editor uit M15 bouwen op dezelfde schema's.

## Pakketten lezen

`src/core/widmpakket.ts` leest `.widm-pakket`-zips zonder zip-library. De lezer
is async omdat deflate via `DecompressionStream("deflate-raw")` gaat.

De lezer controleert de end-of-central-directory, de centrale map en de lokale
headers. Hij ondersteunt stored en deflate, weigert ZIP64 en versleutelde
bestanden, en controleert paden op `..`, absolute paden en schijflabels. De
limieten zijn 8 MB voor het pakket, 512 bestanden, 2 MB voor `pakket.widm` en
2 MB voor `code/main.js`.

`scripts/zip.ts` is een kleine writer voor tests en `scripts/maak-fixture.ts`.
Die schrijft alleen stored bestanden; de lezer tests daarnaast deflate met een
zelfgemaakte zip.

## Toolcontract

Een ingebouwde tool levert `meta`, `schema` en `create(ctx, waarden)`. De
`create` geeft een `ToolInstance` met `state`, `load`, `summary` en optioneel
`commands`.

Een pakket-tool heeft dezelfde optionele methoden, maar wordt pas gestart als
de app hem mount. De runtime maakt daar een `GestartePakketTool` van; `stop()`
hoort bij de runtime, niet bij de view.

## Twee fasen

1. **Registreren.** `laadPakketMetVraag()` vraagt eerst aan de UI; alleen na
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
`VERTROUWENSVRAAG`; `laadPakketMetVraag()` is de loader die de UI vraagt en pas
daarna de runtime aanroept. `laadPakket()` is de geteste onderlaag en verwacht
`trusted: true` van de caller.

## Registry

`ToolRegistry` kent ingebouwde tools en geladen pakketten. Tool-id's zijn
globaal uniek. Een override mag alleen een ingebouwde tool vervangen en krijgt
via `ctx.tool` toegang tot de bestaande state en commando's. De registry is de
startfaçade voor pakket-tools, -schermen en -overrides. `removePackage()` stopt
alle actieve tools, schermen en overrides van dat pakket.

## Checks

```bash
bun install
bun run check
```

`check` draait `svelte-check`, `tsc --noEmit`, `bun run test`, het
pakkettenlint, de site-, single-file- en toolbuilds, `bun run docs:build` en
daarna Playwright. De UI-test start via `playwright.config.ts` een Bun-server op
poort 5174. De browser is de lokaal geïnstalleerde Chrome.

De unit- en browsertests dekken:

- het ingebouwde timercontract;
- de exacte trustvraag, de loader en de weigering zonder bevestiging;
- schema-loze en schema-tools;
- `ctx.waarden`, state/load/summary/commands;
- rollback bij code- en registratiefouten;
- opruimen na een mislukte start en het start-event;
- id-conflicten en override-validatie;
- de root die een pakket-tool van de view krijgt via de registry;
- teardown van tools, schermen en overrides;
- de stabiele codehash;
- de echte `.widm-pakket`-fixture: zip lezen, trustvraag, registratie, starten
  en annuleren;
- de echte UI-flow: annuleren start geen code, accepteren registreert de tool
  en de view toont de pakketcode en -CSS;
- de routevertaling van `/tool/timer/`, `/help/index.html` en een submap;
- welke routes een echt sitepad hebben en welk onderdeel ze nodig hebben.

## Volgende stappen

De parser, validatie, serialisatie, teksteditor, themamotor en de
sessielevenscyclus staan. De vorm- en code-editor volgen in M15. De lobby en
QR-join (M05), de schermstand (M07) en het draaiboek (M14) bouwen op de sessie
en de rollen. De grens tussen app-opslag en pakketopslag staat in
[ADR-0004](./adr/0004-opslag-en-sessiegrens.md).
