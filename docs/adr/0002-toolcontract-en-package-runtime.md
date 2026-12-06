# ADR-0002 · Toolcontract en package-runtime

- **Status:** Geaccepteerd
- **Datum:** 2026-12-06
- **Bewijs:** M01 (deel: toolcontract en package-runtime)

## Context

Elke ingebouwde tool en elk codepakket moet dezelfde levensduur hebben:
registreren, waarden uit `.widm` ontvangen, starten, state exporteren, hervatten,
samenvatten, commando's aanbieden en netjes stoppen. Pakketten zijn
onbetrouwbaar in de zin dat de maker zelf code schrijft; de app kiest één
bewuste grens: de vertrouwensvraag. Daarna krijgt de code volledige toegang.

Deze ADR legt het contract en de runtime vast. De Svelte-shell, de
`.widm-pakket`-zip en de buildmodi zijn in M01 gebouwd. De volledige
`.widm`-parser/validatie is M02; de shell leest voorlopig alleen de minimale
metadata en waarden die de hub en de demo nodig hebben.

## Beslissingen

### 1. Eén ToolInstance-levensduur

Ingebouwde tools implementeren:

```ts
interface ToolModule {
  meta: ToolMeta;
  schema: ToolSchema;
  create(ctx: ToolContext, waarden: Record<string, unknown>): ToolInstance;
}
```

`ToolInstance` heeft `state()`, `load()`, `summary()` en optioneel `commands`.
`load()` mag nooit throwen; de core en de pakketadapter vangen fouten als
extra grens af.

Een pakket-tool is een dunne adapter met dezelfde methoden, plus `start()` en
`stop()`. De runtime vertaalt hem naar `GestartePakketTool`, zodat de app en de
registry niet met twee verschillende levensduren werken.

### 2. Twee-fasenload

1. De zip wordt gelezen; alleen `pakket.widm` en `code/main.js` gaan verder.
2. De app toont **"Dit pakket bevat code. Vertrouw je het?"**.
3. Zonder bevestiging wordt `new Function` nooit aangeroepen.
4. Met bevestiging draait `main.js` in registratiemodus. `app.sessie` is dan
   `null`; `addTool`, `addScreen`, `override`, `css`, `load`, `on` en
   `removeTool`/`removeScreen`/`restore` zijn beschikbaar.
5. Na de code wordt de registratie-app vergrendeld. Een late `addTool` is een
   fout, geen stille wijziging van een lopende avond.
6. De parser kan nu de schema's van de pakket-tools gebruiken.
7. Bij start krijgt elke tool `ctx.waarden` uit het `.widm`-bestand en de
   actieve sessie.

### 3. Vertrouwen is de enige grens

- `laadPakket` weigert zonder `trusted: true` met `PakketTrustError`.
- De exacte vraag staat in `VERTROUWENSVRAAG` en `vraagVertrouwen()`.
- Er is geen sandbox, scanner, signature of CSP. `new Function('app', code)`
  heeft dezelfde toegang als de pagina.
- Een fout tijdens de registratie gooit het hele pakket weg; de registry
  verandert pas na een geslaagde registratie.
- De codehash is een korte FNV-1a-vingerafdruk voor de sessie, geen
  beveiligingsbewijs.

### 4. Registry en eigendom

- `ToolRegistry` is de enige bron van ingebouwde en geladen tools.
- Tool-id's zijn globaal uniek: een pakket mag geen ingebouwde tool of tool van
  een ander pakket overschrijven.
- Een override mag alleen naar een ingebouwde tool wijzen. De core houdt
  state, ticker en commando's; de override is een view-wrapper met
  `ctx.tool` als bridge.
- `GeladenPakket` is eigenaar van al zijn registraties. `removePackage()` stopt
  actieve tools, schermen en overrides en verwijdert daarna het pakket.
- Het toevoegen van een pakket is atomisch: bij een id-conflict of een
  ongeldige override wordt het pakket gestopt en blijft de registry leeg.

### 5. Bestanden

| Bestand | Verantwoordelijkheid |
|---------|----------------------|
| `src/core/types.ts` | Het publieke contract |
| `src/core/package-runtime.ts` | Actieve lifecycle, start/stop, rollback |
| `src/core/registratie-app.ts` | Tijdelijke app tijdens code-registratie |
| `src/core/trust.ts` | Trustvraag, trustfout en codehash |
| `src/core/ids.ts` | Type-veilige id-validatie |
| `src/core/fouten.ts` | Fout naar leesbare tekst |
| `src/core/tool-registry.ts` | Ingebouwde tools, pakketten, schema's, bridges |
| `src/tools/timer/` | Ingebouwde demo-tool die het contract bewijst |
| `tests/` | Contract-, runtime- en rollbacktests |

## Gevolgen

- De app kan later makkelijk een reactieve spiegel van de registry maken.
- Pakketten kunnen echt alles doen wat de pagina kan; dat is een functie en
  geen bug. De gebruiker kiest zijn makers.
- Een pakket verwijderen is één operatie en laat geen schermen of overrides
  achter.
- De zip-parser, editor en UI-trustdialoog moeten dezelfde `VERTROUWENSVRAAG`
  gebruiken; ze horen de tekst niet te dupliceren.

## Stand van M01

- De Svelte-shell, routes, hub, zichtbare timer en modale trustdialoog staan.
- `.widm-pakket`-zips worden gelezen; `code/main.js` gaat door de trustloader.
- `build`, `build:site`, `build:single`, `build:tool` en `build:tools` staan.
- De volledige `.widm`-parser/validatie staat in M02. Het schrijven van
  zips, theme-tokens en sessiepersistentie volgen in M15/M03/M04 en hebben
  eigen acceptatietests.
