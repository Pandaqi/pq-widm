# M01 · Architectuur en skelet

[← Fundament](./00-fundament.md) · [Roadmap](./index.md) · [Volgende: pakketformaat →](./02-pakketformaat.md)

> **Status:** Klaar · **Fase:** A — Fundament · **Release:** v0.1
> **Afhankelijk van:** [M00](./00-fundament.md) · **Kan starten:** na M00
> **Deze pas:** toolcontract, registry, package-runtime, Svelte-shell, routes, zichtbare timer, trustdialoog, echte zip-import, de buildmodi en een echte browser-UI-test zijn gebouwd en getest. De volledige `.widm`-parser/validatie is M02; sessiepersistentie is expliciet M04 en geen verborgen M01-belofte. De stack- en opslagbesluiten staan in ADR-0003 en ADR-0004.

## Doel

Een werkende, lege app neerzetten met een architectuur die alle latere tools kunnen dragen. Na deze milestone kun je `bun run dev` starten, een demo-tool openen, de app als één HTML-bestand bouwen en vanaf `file://` openen — zonder netwerk.

De belangrijkste opbrengst is niet de demo, maar het **contract**: hoe een tool zich aanmeldt, hoe instellingen en status worden opgeslagen, hoe de shell een tool laadt en hoe alles offline blijft.

### In deze pas gebouwd

- [x] Het toolcontract en de schema-/waardenroute.
- [x] De registry voor ingebouwde tools en pakketten.
- [x] De package-runtime met trustloader, registratie, start/stop, teardown en rollback.
- [x] De demo-timer als bewijs van het ingebouwde contract.
- [x] De Svelte-shell met hub, router en een zichtbare timer.
- [x] De echte trustdialoog; de UI geeft het antwoord aan `laadPakketMetVraag()`.
- [x] De `.widm-pakket`-zip lezen (alleen de twee runtimebestanden) en de minimale metadata voor de hub.
- [x] `build`, `build:site`, `build:single`, `build:tool timer` en `build:tools`.
- [x] De offline single-file en losse timer vanaf `file://`.

### Buiten deze milestone

- De volledige `.widm`-parser, validatie en serialisatie (M02).
- Sessiepersistentie en herstel na refresh/tabsluiting (M04). Zie
  [ADR-0004](../adr/0004-opslag-en-sessiegrens.md); M01 bewaart bewust geen
  pakketcode over een reload heen.
- De thema-, audio- en grotere opslagadapters (M03/M04).

## Stackkeuze

| Laag | Keuze | Waarom |
|------|-------|--------|
| Taal | TypeScript, strict | Vangt de meeste fouten in een project met veel tekstformaten en randgevallen |
| View | Svelte 5 | Compileert weg, kleine runtime, uitstekende eenmalige overgangen; dezelfde keuze als PQ Game Buddy |
| Build | Bun | Één tool voor install, dev-server, bundelen en tests; snel op een oude laptop |
| Tests | `bun test` + Playwright | Logica snel testen; M01 heeft de trust/import-UI-test, de bredere browsermatrix volgt in M17 |
| Stijl | CSS met custom properties | Thema's moeten zonder code kunnen wisselen; geen CSS-in-JS-runtime |
| Realtime | Trystero (alleen M05) | Geen eigen server; bewezen P2P-aanpak |
| QR | één kleine encoder, gebundeld | De join-flow mag niet van een CDN afhangen |

**Waarom niet React of Vue?** Beide brengen een runtime en een ecosysteem mee dat we niet nodig hebben; Svelte geeft dezelfde productiviteit met minder code en een kleinere eerste lading. **Waarom niet alles in vanilla TS?** De stateful schermen (test, chat, draaiboek) worden dan al snel handmatig DOM-werk, met meer bugs en meer code.

**Voorwaarde:** de single-file build moet vanaf `file://` werken. Dat betekent: alle modules inline, CSS geïnjecteerd, fonts als base64, geen externe imports, geen service worker in dat bestand.

## Lagen

```text
src/
├─ app/            shell, routes, hub, instellingen
├─ core/           contract, registry en package-runtime; parser/opslag volgen
├─ tools/<id>/     één tool: meta, schema, logica, view, voorbeeld
└─ themas/         tokens, fonts, beelden (via build ingelezen)
```

Harde regels:

1. **`core/` kent geen tools.** Geen import uit `src/tools/`.
2. **Tools kennen elkaar niet.** Ze praten via de sessie en commando's, nooit via een directe import.
3. **Svelte alleen in de view-laag.** Logica, parser, opslag en berekeningen zijn framework-vrij en met `bun test` te testen.
4. **Alleen de actieve tool wordt geladen.** De shell kent metadata; de code komt binnen via een dynamische import.
5. **Eén ticker.** Geen `setInterval` of `requestAnimationFrame` in tools; tijdsberekeningen gaan van timestamp naar timestamp.
6. **State is platte JSON.** Elke tool kan `state()` exporteren en `load(state)` zonder exceptions uitvoeren.

## Toolcontract

Elke toolmap bevat minimaal:

```text
src/tools/timer/
├─ meta.ts          # naam, familie, rollen, tags
├─ schema.ts        # sleutels, types, defaults, records
├─ logic.ts         # pure berekeningen, geen DOM
├─ Timer.svelte     # bediening voor de spelleider/speler
├─ Display.svelte   # optionele weergave voor het projectiescherm
├─ voorbeeld.widm   # minimaal één werkend voorbeeld
└─ README.md        # korte uitleg voor ontwikkelaars
```

```ts
// meta.ts
export const meta = {
  id: 'timer',
  naam: 'Timer',
  blurb: 'Een grote klok voor elke opdracht.',
  familie: 'tijd',
  rollen: ['spelleider', 'speler', 'scherm'],
  heeftWeergave: true,
  tags: ['klok', 'aftellen', 'opdracht'],
} satisfies ToolMeta;
```

```ts
// schema.ts — de enige bron voor UI, validatie, docs en export
export const schema = {
  sleutels: {
    duur: { type: 'duur', default: '5m', label: 'Duur' },
    aftellen: { type: 'jaNee', default: true, label: 'Aftellen' },
    interactief: {
      type: 'keuze', waarden: ['nee', 'stop', 'ja'], default: 'stop',
      label: 'Interactief',
    },
  },
  records: {}, // timer heeft geen herhalende blokken
} satisfies ToolSchema;
```

```ts
export interface ToolModule {
  meta: ToolMeta;
  schema: ToolSchema;
  create(ctx: ToolContext, waarden: Record<string, unknown>): ToolInstance;
}

export interface ToolInstance {
  state(): unknown;
  load(state: unknown): void;          // mag nooit throwen
  summary(): string;                    // één regel voor het draaiboek
  commands?: Record<string, (arg?: string) => void>;
}
```

`ToolContext` geeft `root`, `sessie`, `diensten` (`opslag`, `ticker`, `audio`, `undo`, `thema`, `verbinding`) en een `log()`-functie. Voor **ingebouwde** tools geldt: geen globale variabelen en geen directe `window`-toegang in de logica. Pakketcode is de uitzondering; die krijgt bewust volledige toegang.

### Pakketcode

Een `.widm-pakket` mag `code/main.js` bevatten. **Dit is de enige contractbron voor pakketcode**; M02 en M15 geven alleen de bestandsvorm en voorbeelden.

```ts
export interface PakketContext {
  root: HTMLElement;
  app: PakketApp;
  sessie: Sessie | null;
  waarden: Record<string, unknown>;     // geparseerde .widm-waarden van deze tool
}

export interface PakketToolBridge {
  summary(): string;
  state(): unknown;
  command(naam: string, arg?: string): void;
}

export interface PakketTool {
  id: string;
  naam: string;
  meta?: Partial<ToolMeta>;             // blurb, familie, rollen, tags; defaults vullen de rest
  schema?: ToolSchema;                 // leeg schema: geldig als ### <id>, zonder eigen sleutels
  start(ctx: PakketContext): void;
  stop?(): void;
  state?(): unknown;                   // default: {}
  load?(state: unknown): void;         // default: negeren
  summary?(): string;                  // default: naam
  commands?: Record<string, (arg?: string) => void>;
}

export interface PakketScherm {
  id: string;
  naam: string;
  toon(ctx: PakketContext): void;
  stop?(): void;
}

export interface PakketOverride {
  start(ctx: PakketContext & { tool: PakketToolBridge }): void;
  stop?(): void;
}

export interface PakketApp {
  addTool(tool: PakketTool): void;
  addScreen(screen: PakketScherm): void;
  removeTool(id: string): void;
  removeScreen(id: string): void;
  override(id: string, vervanging: PakketOverride): void;
  restore(id: string): void;
  on(event: 'start' | 'stop', cb: () => void): void;
  css(css: string): void;
  load(pad: string): void;
  sessie: Sessie | null;               // null tijdens registratie
  opslag: Opslag;
  ui: { melding(tekst: string): void; bevestig(tekst: string): Promise<boolean> };
}
```

- `code/main.js` is een gewoon script, geen ES-module; de runtime voert het uit met `new Function('app', code)`.
- Een pakket met code vraagt eerst: **"Dit pakket bevat code. Vertrouw je het?"** Zonder bevestiging wordt niets uitgevoerd.
- De code heeft toegang tot `document`, `window`, `fetch`, `localStorage` en de sessie-API. De app doet niet aan sandboxing, scanning of ondertekening.
- `PakketTool` is een dunne adapter boven dezelfde levensduur als `ToolInstance`: de runtime maakt een instance met `start`/`stop` en koppelt `state`/`load`/`summary`/`commands` aan de sessie. Zonder die optionele methoden gebruikt de runtime veilige defaults (`{}`, negeren, `naam`).
- De hub en het draaiboek gebruiken `meta`; ontbrekende velden krijgen: familie `pakket`, rollen `spelleider`/`speler`/`scherm`, lege tags en een korte blurb uit `naam`.
- Een tool zonder `schema` krijgt een leeg schema. Hij is dan geldig als `### <id>` en verschijnt in het draaiboek, maar heeft geen eigen `.widm`-sleutels. Een tool met `schema` krijgt dezelfde validatie en formuliergeneratie als een ingebouwde tool; de waarden komen binnen via `ctx.waarden`.
- `app.override` is een **view-wrapper**: de core houdt state, ticker en commando's; de override krijgt `ctx.tool` om die te lezen/besturen en `ctx.waarden` voor de configuratie. Wil een pakket een volledig eigen tool, dan gebruikt het `addTool`.
- `PakketApp` is eigenaar van alle registraties van één pakket. Tijdens de registratie kun je je eigen `addTool`/`addScreen`/`override` met `removeTool`/`removeScreen`/`restore` intrekken. Na de start is `removePackage()` de enige opruimactie: die stopt alle actieve tools, schermen en overrides.
- De runtime is transactioneel: een fout tijdens de registratie draait alle `addTool`, `addScreen` en `override` van dat pakket terug. Na een geslaagde start ruimt `removePackage()` alle actieve tools, schermen en overrides op; `removeTool`/`restore` zijn alleen voor de registratiefase.
- Een thema mag `thema.css` bevatten; JavaScript in een thema is niet nodig en hoort in de pakketcode.

#### Twee-fasenload

1. **Lezen:** de zip wordt lokaal gelezen; `pakket.widm` en `code/main.js` gaan naar de package-runtime.
2. **Vertrouwen:** de app toont de vraag. Annuleren betekent geen code en geen start.
3. **Registreren:** `main.js` draait in registratiemodus. `addTool`, `addScreen`, `override`, `css`, `load`, `on`, `removeTool`, `removeScreen` en `restore` worden uitgevoerd; er wordt nog niets gemount. De runtime verzamelt de schema's van de pakketools.
4. **Parseren:** de parser lost `### …` op tegen de ingebouwde schema's **plus** de zojuist geregistreerde pakketschema's. Daarna volgt de normale validatie.
5. **Starten:** de sessie wordt aangemaakt; pakketools krijgen `start(ctx)` met de sessie.

Een pakket dat zijn eigen tool in `pakket.widm` gebruikt, werkt dus alleen als de code de tool vóór de parse registreert. Zonder bevestiging blijft het tekstbestand leesbaar, maar het pakket start niet.

### Generatie

`scripts/genereer.ts` scant `src/tools/*/meta.ts` en `schema.ts` en schrijft:

- `src/core/manifest.generated.ts` — alleen metadata (voor de hub en zoekfunctie).
- `src/core/tools.generated.ts` — één `import()` per tool.
- `src/core/schema.generated.ts` — schema's voor parser, docs en tests.
- `src/core/pakketten.generated.ts` — index van meegeleverde pakketten.

Een nieuwe tool toevoegen is daarna één map plus `bun run gen`. Vergeet je de map aan te melden, dan faalt de build met een duidelijke melding.

## Sessiemodel

```ts
export interface Sessie {
  versie: 1;
  id: string;
  pakket: {
    id: string;                      // onveranderlijke installatie-id
    naam: string;
    bestand: string;
    versie: number;
    codeHash?: string;               // hash van code/main.js, als die er is
  };
  gemaakt: string;                 // ISO-tijd
  bijgewerkt: string;
  thema: string;
  spelers: Speler[];
  mol?: string;
  opdrachten: OpdrachtStand[];
  tools: Record<string, unknown>;  // per tool-instance
  pot: { doel: number; huidig: number };
  resultaten: Resultaten;
  log: LogRegel[];
}
```

- De **sessie** is de live toestand van één avond op één apparaat.
- Het **pakket** is de bron en blijft onveranderlijk; de sessie verwijst naar een **installatie-id**, niet naar een map die later kan veranderen.
- Een nieuwe import van hetzelfde pakket maakt een nieuwe installatie. Een update verandert dus nooit stil een lopende sessie.
- Een sessie kan worden geëxporteerd als `.widm-sessie` (JSON) en op een ander apparaat worden geopend. De code zelf zit niet in de sessie; de sessie bewaart de `codeHash` en waarschuwt als de lokale pakketinstallatie ontbreekt.
- Onbekende velden in een geïmporteerde sessie worden genegeerd; ontbrekende velden krijgen defaults. Nooit crashen op een onvolledige sessie.

## Routes

| Route | Doel | Rollen |
|-------|------|--------|
| `/` | Hub: pakketten, recente sessies, alle tools | iedereen |
| `/pakket/<id>/` | Pakket bekijken en starten | iedereen |
| `/spelleider/` | Draaiboek en bediening | spelleider |
| `/speler/` | Joinen en spelerstools | speler |
| `/rol/` | Privérolcheck | speler |
| `/scherm/` | Projectieweergave | scherm |
| `/tool/<id>/` | Ingebouwde losse tool openen | iedereen |
| `/instellingen/` | Thema, geluid, data, opslag, info | iedereen |
| `/help/` | Hulp, snelstart, sneltoetsen | iedereen |

In de **SPA** en de **single-file** build zijn dit hash-routes (`#/tool/timer`). In de **site** build bestaat elke route als echt bestand en houdt de URL zijn pad; de router leest dat pad en werkt de geschiedenis bij zonder reload. De rootpagina krijgt `data-route="/"` als vangnet, zodat ook een deploy in een submap als hub opent. Pakketdetails en pakket-tools blijven hash-only.

**Pakketools hebben geen statische route.** Een tool die pas door `code/main.js` wordt geregistreerd, bestaat niet in `routes.ts` en krijgt geen `index.html`. Hij opent als `#/tool/<id>` binnen de actieve pakketsessie. De hub linkt ernaar; een koude reload op `/tool/<id>/` is alleen voor ingebouwde tools. Zo blijven de site-build en de sitemap eerlijk over wat er echt bestaat.

## Buildmodi

| Modus | Commando | Uitvoer |
|-------|----------|---------|
| Dev | `bun run dev` | Lokale server met HMR |
| SPA | `bun run build` | `dist/index.html` met JS, CSS, chunks, fonts, plus `dist/pq-widm.html` |
| Site | `bun run build:site` | SPA plus één pagina per statische route uit `routes.ts`: `/`, `/speler/`, `/rol/`, `/scherm/`, `/spelleider/`, `/instellingen/`, `/help/` en `/tool/timer/`, plus sitemap. Pakketdetails en pakketools zijn hash-only. |
| Single | `bun run build:single` | Alleen `dist/pq-widm.html` met alle JS, CSS, fonts en thema's inline |
| Tool | `bun run build:tool <id>` | `dist/offline/<id>/index.html`, zelfstandig en offline |
| Tools | `bun run build:tools` | Alle tools met een offline variant onder `dist/offline/`; de rest krijgt een uitlegkaart |

Elke modus accepteert `--alles` (standaard) of `--minimaal`. Het profiel kiest de
themaset: volledig (Basis, Klassiek, Trol Ontwaakt) of minimaal (alleen
Klassiek, meteen het standaardthema). De generator schrijft beide sets; de build
wijst de import naar de gekozen set. Zo bevat de minimale site geen Trol-fonts.
`--minimaal` laat ook de thema-editor en de ingebouwde hulp weg. Daarnaast zet
`--zonder=editor,wizard` onderdelen los uit en `--met=help,thema` ze weer aan;
de namen staan in `src/core/onderdelen.ts`. Een uitgezet onderdeel levert geen
pagina, knop, chunk of teksten op.

De SPA- en site-build eindigen met een tweede pas waarin alle dynamische imports worden geïnlined voor `dist/pq-widm.html`. De site-pagina's gebruiken relatieve paden, zodat de app ook in een submap van een domein werkt.

`build:site` leest dezelfde routetabel (`src/app/routes.ts`) als de app. Elke route levert een `index.html`, behalve een route waarvan het onderdeel is uitgezet; die pagina wordt overgeslagen. Daarmee bestaat `/rol/` net zo echt als `/speler/` en `/tool/test/`. Pakketools staan bewust niet in deze tabel: die zijn hash-only en horen bij een geïmporteerd pakket, niet bij de statische site.

De **tool-build** bewaart de belofte uit `docs.md`: één tool is één `index.html` die je dubbelklikt. De M01-build gebruikt dezelfde Svelte-shell met `data-start-route="/tool/<id>"`, zodat de pagina direct op de timer opent en geen server nodig heeft; een smallere, alleen-timer-shell is een latere optimalisatie. De site-pagina's onder `/tool/<id>/` zijn de hosted variant. Tools die niet los kunnen werken (zoals het Hoofdkwartier, dat camera's en een gedeelde sessie nodig heeft) krijgen later een kleine uitlegkaart in plaats van een halfwerkende build.

### Waarom zowel site, single-file als losse tools?

- **Site:** mooie losse URL's per tool en pakket, beter deelbaar en vindbaar, en een kleinere eerste lading.
- **Single-file:** de volledige offline-belofte. Downloaden, uitpakken, dubbelklikken, spelen. Geen server, geen installatie, geen internet.
- **Losse tool:** de workflow uit `docs.md` voor iemand die maar één tool nodig heeft. Geen hub, geen keuze, gewoon de timer of de code.

## Opslag

De adapter probeert in deze volgorde:

1. `localStorage` — kleine instellingen, sessies, recente items.
2. `sessionStorage` — als `localStorage` geblokkeerd is; waarschuw dat sluiten de data wist.
3. Geheugen — laatste redmiddel; toon een duidelijke banner.

Sleutels:

```text
pqwidm:v1:instellingen
pqwidm:v1:sessies              # index
pqwidm:v1:sessie:<id>
pqwidm:v1:recent
pqwidm:v1:imports
pqwidm:v1:thema-assets         # IndexedDB, niet localStorage
```

- **Thema-assets** (fonts, afbeeldingen) gaan naar IndexedDB, niet naar `localStorage`. Een achtergrond van 1 MB past daar niet en zou de hele opslag laten vollopen.
- **Sessies** worden gedebounced (250 ms) opgeslagen; bij een refresh of crash blijft de laatste stand staan.
- **Quota** wordt bij het opslaan gecontroleerd. Bij overschrijding: bewaar de sessie in het geheugen, toon "Opslag vol — exporteer je sessie nu" en blokkeer niet.
- **Verwijderen** gebeurt alleen na een expliciete bevestiging, en nooit stil bij een update.

## Kernservices

| Service | Bestand | Verantwoordelijkheid |
|---------|---------|----------------------|
| Parser | `core/parser/` | Tekst naar pakket, diagnostics (M02) |
| Thema | `core/thema.ts` | Tokens valideren en toepassen (M03) |
| Opslag | `core/opslag.ts` | Adapterketen, quota, opschonen |
| Pakketcode | `core/pakket-runtime.ts` | `code/main.js` laden, `app`-API, foutgrens, vertrouwensvraag |
| Ticker | `core/ticker.ts` | Eén klok voor alle tijdgebaseerde tools |
| Random | `core/random.ts` | Seedbaar voor tests en reproduceerbare demonstraties |
| Audio | `core/audio.ts` | Ontgrendelen na eerste tik, cues, mute |
| Wake lock | `core/wakelock.ts` | Scherm wakker houden tijdens timer en schermen |
| Fullscreen | `core/fullscreen.ts` | Projectieweergave, cursor verbergen |
| Router | `core/router.ts` | Hash-routes, pagina-handoff, scrollherstel |
| Sessie | `core/sessie.svelte.ts` | Reactieve spiegel, toolinstances, undo |
| Commando's | `core/commando.ts` | Cross-tool acties zonder imports |
| Verbinding | `core/verbinding/` | Kamerabstractie (M05) |
| Copy | `core/i18n/nl.ts` | Alle UI-teksten op één plek; andere talen zijn lazy catalogi |

### Foutafhandeling

- Elke tool wordt in een `<svelte:boundary>` gemount. Een renderfout toont een herstelbare kaart met "Opnieuw" en "Terug naar hub"; de rest van de sessie blijft staan.
- Een ontbrekende tool in een pakket is geen crash: de sessie toont een "niet beschikbaar"-kaart en de andere tools blijven werken.
- Een mislukte import toont regelnummers en een knop "Toch openen met standaardwaarden".
- De globale `window.onerror`-handler schrijft naar het sessielog, niet naar de console van de gebruiker.

### Zelftest

`#/zelftest` controleert de **core**:

- of de core zelf geen `fetch` of `XMLHttpRequest` heeft aangeroepen (pakketcode mag dat wel);
- of alle verwachte fonts en thema-assets geladen zijn;
- of opslag werkt en hoe groot de resterende ruimte is;
- of audio kan worden ontgrendeld;
- welke browser- en schermkenmerken afwijken.

Deze pagina is de eerste plek die je op een onbekende laptop opent.

## Prestatiebudgetten

Deze getallen zijn een **gate**, geen wens. Ze mogen alleen met een meting en een ADR worden verhoogd.

| Onderdeel | Budget |
|-----------|--------|
| Shell (HTML + JS + CSS, gzip) | ≤ 100 KB |
| Eerste toolchunk (gzip) | ≤ 30 KB |
| Single-file build met twee thema's | ≤ 2,5 MB |
| Thema-assets per pakket | ≤ 4 MB, max. 1,5 MB per afbeelding |
| Eerste interactie op mid-range telefoon | ≤ 2,5 s |
| Layout shift (CLS) | < 0,1 |

`bun run size` leest `dist/size.json` en faalt boven het budget. De build rapporteert ruwe en gzip-grootte per chunk.

## Scripts en CI

```json
{
  "scripts": {
    "dev": "bun run scripts/dev.ts",
    "gen": "bun run scripts/genereer.ts",
    "build": "bun run scripts/build.ts spa",
    "build:site": "bun run scripts/build.ts site",
    "build:single": "bun run scripts/build.ts single",
    "build:tool": "bun run scripts/build.ts tool",
    "build:tools": "bun run scripts/build.ts tools",
    "test": "bun test tests",
    "test:ui": "playwright test",
    "check": "svelte-check --tsconfig ./tsconfig.json && bun run typecheck && bun run test && bun run build:site && bun run build:single && bun run build:tools && bun run test:ui",
    "typecheck": "tsc --noEmit"
  }
}
```

CI (GitHub Actions) draait op elke push en pull request:

1. Bun installeren met de versie uit `package.json`.
2. `bun install --frozen-lockfile`.
3. `bun run check`.
4. `dist/` (inclusief `pq-widm.html` en `offline/`) als artifact bewaren.
5. De bredere Playwright-matrix toevoegen in M17; de M01-trust/importtest draait al mee in `bun run check`.

Geen deployment in deze milestone; die staat in [M18](./18-hosting.md).

## Pakketcode en vertrouwen

- **De core is voorspelbaar.** Ingebouwde tools renderen pakketwaarden als tekst en blijven werken als een pakket een onbekende tool bevat.
- **Pakketten mogen alles.** `code/main.js` heeft volledige toegang tot de pagina, opslag en het netwerk. Dat is een functie, geen fout.
- **Eén grens: de vertrouwensvraag.** `laadPakketMetVraag()` toont *"Dit pakket bevat code. Vertrouw je het?"* en roept pas daarna de low-level runtime aan. Zonder bevestiging wordt niets uitgevoerd. De app gebruikt deze loader; `laadPakket()` is alleen de geteste onderlaag.
- **Geen sandbox, geen scanner, geen signature.** De app belooft niet dat een pakket veilig is; de gebruiker kiest zijn makers.
- **Geen secrets in de bundel.** De app heeft geen API-keys nodig. Een pakket dat zelf een sleutel gebruikt, doet dat op eigen verantwoordelijkheid.
- **P2P is zichtbaar:** peers zien elkaars IP. Dat staat in de privacy-uitleg en in de join-flow.

## Acceptatiecriteria

- [x] `bun run dev` start en toont de hub zonder consolefouten.
- [x] De demo-tool (`timer`) voldoet aan het contract en verschijnt via `ToolRegistry.listBuiltins()` in de hub.
- [x] `bun run build`, `bun run build:site`, `bun run build:single`, `bun run build:tool timer` en `bun run build:tools` slagen.
- [x] `bun run build:site:minimaal` slaat de drie andere thema's en hun fonts over en gebruikt Klassiek als standaard.
- [x] `dist/pq-widm.html` is een inline HTML-bestand zonder externe script-, CSS- of module-URL's.
- [x] `dist/offline/timer/index.html` is een inline HTML-bestand met `data-start-route="/tool/timer"`.
- [x] De M01-shell bewaart geen sessie over een refresh heen; sessieherstel is als M04-vervolg besloten in ADR-0004.
- [x] De shell werkt op 320 px zonder horizontale scroll (gemeten: `scrollWidth = 320`).
- [x] `bun run check` is groen.
- [x] ADR-0002 (toolcontract en package-runtime) staat in `docs/adr/`.
- [x] ADR-0003 (stack en buildmodi) en ADR-0004 (opslag en sessiegrens) staan in `docs/adr/`.
- [x] `docs/architectuur.md` legt het huidige contract, de package-runtime en de buildmodi uit voor ontwikkelaars.
- [x] De app heeft geen runtime-dependencies; de zip-lezer staat in `src/core/widmpakket.ts` en gebruikt `DecompressionStream`.
- [x] De core-runtime vraagt via `laadPakketMetVraag()` om vertrouwen, kan een eigen tool registreren en stopt netjes bij een fout in de code. De echte `.widm-pakket`-fixture en zip-import staan in `pakketten/de-verdwenen-burgemeester/` en `tests/widmpakket.test.ts`; de volledige parser/validatie staat in M02.
- [x] De echte UI-flow is geautomatiseerd: `e2e/trust-import.spec.ts` test via Playwright dat annuleren geen code start en accepteren de pakkettool registreert en start.

## Risico's

| Risico | Gevolg | Maatregel |
|--------|--------|-----------|
| Svelte + single-file werkt niet vanaf `file://` | Offline belofte breekt | In M01 een minimale single-file build testen, vóór er tools bijkomen |
| Budgetten worden uitgehold | Trage laadtijd op een oude laptop | Gate in CI, geen uitzonderingen zonder meting |
| Toolcontract is te eng | Elke nieuwe tool vraagt een core-wijziging | Twee verschillende demo-tools bouwen (timer en code) voordat het contract bevroren wordt |
| IndexedDB is traag of geblokkeerd | Thema's laden niet | Fallback naar ingebouwde thema's en een duidelijke banner |
| Pakketcode gooit een fout | Een tool of pakket werkt niet | Foutgrens per pakket; de hub blijft werken |
| Framework-lock-in | Moeilijk te vervangen | Logica framework-vrij; Svelte alleen in views |

## Relaties

- [M02 — Pakketformaat](./02-pakketformaat.md): vult de parser en het schema.
- [M03 — Thema's](./03-themas.md): vult de themaservice en de tokens.
- [M04 — App en sessies](./04-app-en-sessies.md): vult de shell, rollen en hub.
- [M17 — Kwaliteit](./17-kwaliteit.md): bouwt de testmatrix en de releasegate.
