# Architectuur

Dit is de ontwikkelaarsversie van de architectuur. De volledige milestone staat
in [M01](./roadmap/01-architectuur.md); dit document beschrijft wat er nu echt
staat.

## Wat er nu is

```text
src/
├─ brand.ts                 # definitieve naam en disclaimer
├─ main.ts                  # Svelte-mount
├─ app/
│  ├─ App.svelte            # shell, hash-routes en import
│  ├─ Hub.svelte            # hub en bestandskiezer
│  ├─ TimerView.svelte      # zichtbare timer met timestamp-ticker
│  ├─ ToolRoute.svelte      # timer of pakkettool op #/tool/<id>
│  ├─ PackageToolView.svelte
│  ├─ PakketView.svelte
│  ├─ TrustDialog.svelte    # modale trustvraag
│  ├─ routes.ts             # hash- en sitepadnormalisatie
│  ├─ pakket-import.ts      # minimale pakketmetadata voor de hub
│  └─ opslag.ts             # optionele localStorage-adapter
├─ core/
│  ├─ types.ts              # tool-, sessie- en pakketcontract
│  ├─ tool-registry.ts      # ingebouwde tools + geladen pakketten
│  ├─ package-runtime.ts    # actieve lifecycle, start/stop, rollback
│  ├─ registratie-app.ts    # tijdelijke app tijdens code-registratie
│  ├─ trust.ts              # vraag, trustfout en codehash
│  ├─ widmpakket.ts         # zip lezen en runtimebestanden valideren
│  ├─ ids.ts                # id-validatie
│  └─ fouten.ts             # fout naar leesbare tekst
├─ tools/timer/             # demo van het ingebouwde contract
└─ index.ts                 # publieke exports
scripts/build.ts             # SPA, site, single-file en offline tools
pakketten/demo/              # tekst, code/main.js en demo.widmpakket
tests/
├─ timer.test.ts
├─ tool-registry.test.ts
├─ package-runtime.test.ts
├─ routes.test.ts
└─ widmpakket.test.ts
e2e/
└─ trust-import.spec.ts     # echte browserflow voor trust en zip-import
```

De Svelte-shell gebruikt hash-routes. De site-build maakt daarnaast echte
routebestanden en normaliseert die bij het openen naar dezelfde hash. De
single-file build inlinet JavaScript en CSS; de offline tool zet
`data-start-route` op de body.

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

> Dit pakket laadt code. Vertrouw je het?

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

`check` draait `svelte-check`, `tsc --noEmit`, `bun run test`, de site-, single-file- en tool(s)-builds en daarna `bun run test:ui`. De UI-test start een eigen Vite-server op poort 5174 en gebruikt de lokaal geïnstalleerde Chrome. Zo faalt dezelfde poort ook op een kapotte offline bundel of een gebroken trustflow. De unit- en browsertests dekken:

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
- de echte `.widmpakket`-fixture: zip lezen, trustvraag, registratie, starten en annuleren;
- de echte UI-flow: annuleren start geen code, accepteren registreert de tool en de view toont de pakketcode en -CSS;
- hash-routes en normalisatie van `/tool/timer/` en `/help/index.html`.

## Volgende stappen

De volledige `.widm`-parser, validatie en serialisatie horen bij M02. De shell
houdt voorlopig alleen de minimale metadata en waarden bij die de hub en de
fixture nodig hebben. Sessiepersistentie en de thema-/opslagadapters volgen in
M03/M04; de grens staat in [ADR-0004](./adr/0004-opslag-en-sessiegrens.md).
