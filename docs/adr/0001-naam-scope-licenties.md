# ADR-0001 · Naam, scope, licenties en repositorystructuur

- **Status:** Geaccepteerd
- **Datum:** 2026-12-06
- **Bewijs:** M00
- **Vervangt:** de open naamkeuze in `docs.md`

## Context

Het project begon als een persoonlijke tool voor een Wie is de Mol?-achtige
avond. De roadmap maakt er nu een gratis, offline feestsysteem van dat door
anderen gebruikt en uitgebreid mag worden. Daarvoor moeten naam, doelgroep,
scope, licenties en repository-inrichting één keer definitief worden vastgelegd.
Zonder die besluiten krijgt elke latere milestone een andere aanname.

## Beslissingen

### 1. Naam

De definitieve naam voor v1.0 is **PQ WIDM**.

- Mapnaam en package: `pq-widm`.
- UI, documentatie en exports lezen `BRAND.name` uit `src/brand.ts`.
- Het publieke subdomein is `widm.pandaqi.com`; het is configureerbaar via
  `BRAND.domain`.
- "PQ" verwijst naar de Pandaqi-familie. "WIDM" wordt alleen beschrijvend
  gebruikt; de app doet niet alsof ze officieel is.

De disclaimer staat in `BRAND.disclaimer`, de README en de site-footer:

> PQ WIDM is niet verbonden aan AVROTROS, NPO, Woestijnvis of het
> televisieprogramma. Alle namen, logo's en beelden van derden zijn eigendom
> van hun rechthebbenden.

Een latere merkwijziging is toegestaan, maar kost een ADR en één wijziging in
`BRAND`; ze is geen reden om nu een tweede naam of alias in te voeren.

### 2. Doelgroep en vorm

- Nederlandstalige en Vlaamse feestorganisatoren, 4–20 spelers.
- Eén avond per bestand, zonder account, server of tracking.
- Statische webapp, offline-first; de gehoste versie is een bonus.
- Nederlands in de UI en documentatie; Engels in code en bestandsnamen.

### 3. Scope

**v1.0:** hub, test, schermen, executie, timer, code, portofoon, draaiboek,
pot, scorebord, geluidsbord, noodknop, drie thema's, `.widm`-pakketten,
`.widm-pakket` met code, thema-import/export, sessie-export/import, losse
offline tools, PWA en documentatie.

**v1.1:** hoofdkwartier (camera/audio), rolcheck, molpost, hints, geheime
opdrachten, extra thema's en pakketten.

**Buiten scope:** accounts, cloudopslag, betalingen, abonnementen, officiële
WIDM-assets, native apps, meertaligheid in v1.0 en live videostreaming in v1.0.

Pakketcode is een bewuste uitzondering op de offline-regel: na de
vertrouwensvraag mag een pakket netwerk gebruiken. De core doet dat niet.

### 4. Licenties

| Onderdeel | Licentie |
|-----------|----------|
| Code, scripts en engine | MIT |
| Documentatie en roadmap | CC BY-SA 4.0 |
| Ingebouwde voorbeeldpakketten | CC BY-SA 4.0 |
| Ingebouwde thema's: code | MIT |
| Trol-PDF's | Alle rechten voorbehouden; niet in de repository |
| Communitypakketten | CC BY-SA 4.0, tenzij het pakket anders vermeldt |

De volledige tekst staat in `LICENSE`; de herkomst van fonts, beelden en
geluiden staat in `LICENTIES.md`.

### 5. Repositorystructuur

```text
pq-widm/
├─ ROADMAP.md
├─ README.md
├─ LICENSE
├─ LICENTIES.md
├─ docs/
│  ├─ roadmap/
│  ├─ adr/
│  ├─ handleiding/
│  ├─ formaten/
│  └─ tools/
├─ src/
│  ├─ app/                   # shell en routes; latere milestone
│  ├─ core/                  # contract, registry, runtime, parser
│  ├─ tools/<id>/            # één map per ingebouwde tool
│  └─ brand.ts
├─ themas/{basis,widm,trol-ontwaakt}/
├─ pakketten/{demo,klassiek}/
├─ assets/bron/
├─ public/
├─ scripts/
├─ tests/
├─ widm-theme/               # bronmateriaal
├─ trol-ontwaakt-theme/      # bronmateriaal
└─ website-old/              # inspiratie; geen compatibiliteitsdoel
```

Harde regels:

1. `src/core/` importeert nooit uit `src/tools/` of `src/app/`.
2. Een tool importeert geen andere tool.
3. `core/` blijft framework-vrij; Svelte komt alleen in de view-laag.
4. `assets/bron/` wordt nooit meegebouwd.
5. `themas/` bevat geen JavaScript; code hoort in een `.widm-pakket`.

### 6. Definition of Done

De volledige, geldende lijst staat in
[M00 — Definition of Done](../roadmap/00-fundament.md#definition-of-done).
Kort samengevat: `bun run check` is groen, de functie werkt in de gehoste
build én vanaf `file://`, de core doet geen netwerk, 320 px en toetsenbord
werken, de drie thema's zijn getest, import/export is rond, en er is een test
voor de belangrijke randgevallen.

## Gevolgen

- De naam staat in één constante; documentatie en UI hoeven hem niet te
  herhalen.
- Nieuwe code komt in de afgesproken structuur; bestaande bronmappen blijven
  voorlopig staan.
- De M00-acceptatie is afgerond met een expliciete **asset-releasegate**: de
  drie fonts en vier beelden met onbevestigde herkomst worden niet
  gepubliceerd tot M18/M19 ze heeft gecontroleerd. De open punten zijn bewust
  zichtbaar, niet stil geaccepteerd.
- De Svelte-shell, hub, routes, timer, trustdialoog, zip-import en buildmodi
  staan in M01. De volledige `.widm`-parser/validatie is M02; sessie- en
  thema-adapters volgen in M03/M04.

## Niet gekozen

- **Molavond / De Mol Avond** als publieke naam: bruikbaar, maar de repository,
  package en bestaande documentatie gebruiken al PQ WIDM.
- **Een alias voor WIDM**: dat maakt exports en documentatie onnodig
  dubbelzinnig.
- **Een copyleft-licentie voor de engine**: MIT houdt pakketten en tools
  eenvoudig deelbaar; documentatie en voorbeelden blijven CC BY-SA.
