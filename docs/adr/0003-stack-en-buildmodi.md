# ADR-0003 · Stack, routes en buildmodi

- **Status:** Geaccepteerd
- **Datum:** 2026-12-06
- **Bewijs:** M01 (shell, routes en builds)
- **Gerelateerd:** [ADR-0002](./0002-toolcontract-en-package-runtime.md)

## Context

De app moet één statische, offline-first codebase blijven die zowel in de
browser als vanaf `file://` werkt. De shell heeft nu echte routes, een hub en
een zichtbare timer. Zonder vaste keuzes voor runtime, router en builduitvoer
ontstaan er later verschillende waarheden voor de SPA, de site en de offline
bestanden.

De eisen die dit besluit sturen:

- TypeScript strict en framework-vrije corelogica;
- Svelte alleen in de view-laag;
- geen server, account of netwerk in de core;
- één bron voor routes;
- zowel losse pagina's als één downloadbaar HTML-bestand;
- een submap op een domein moet werken.

## Beslissingen

### 1. Svelte 5, Vite en Bun

- De viewlaag is **Svelte 5** met runes. Svelte compileert weg en houdt de
  single-file build klein.
- **Vite** is de dev-server en bundelaar; **Bun** is de package manager,
  testrunner en scriptruntime.
- TypeScript staat op `strict`, `noUncheckedIndexedAccess` en
  `verbatimModuleSyntax`. De core blijft framework-vrij en wordt met
  `bun test` getest.
- De enige runtime-dependency is **`fflate`** voor het uitlezen van
  `.widmpakket`-zips. Die wordt bewust niet vervangen door een eigen zip-parser:
  zipvalidatie is randgevalgevoelig en `fflate` is klein en synchroon.

### 2. Hash-routes in de app, echte pagina's op de site

- De SPA en de single-file build gebruiken hash-routes, bijvoorbeeld
  `#/tool/timer`.
- De site-build maakt per statische route een `index.html` aan. De pagina zet
  `data-route` op `<body>`; de app leest die bij het starten en normaliseert
  daarna naar de hash-route.
- De rootpagina krijgt `data-route="/"`. Daardoor opent ook een deploy in een
  submap, zoals `/pq-widm/`, als hub.
- Pakketdetails en pakket-tools zijn hash-only. Ze bestaan pas nadat een
  pakket is geïmporteerd en horen niet in de statische sitemap.

### 3. Vier builduitvoer

| Modus | Commando | Uitvoer |
|-------|----------|---------|
| SPA | `build` | `dist/index.html` en `dist/pq-widm.html` |
| Site | `build:site` | SPA plus een pagina per statische route en `sitemap.xml` |
| Single | `build:single` | Alleen `dist/pq-widm.html`, alles inline |
| Losse tool | `build:tool <id>` | `dist/offline/<id>/index.html` |

`build:tools` bouwt alle losse tools. De site- en single-file build gebruiken
dezelfde Vite-client als de SPA; de single-file build vervangt de externe
scripts, styles en modulepreloads door inline inhoud. Er is geen tweede
applicatie of tweede routetabel.

## Gevolgen

- De app heeft één router en één viewlaag; buildscripts hergebruiken die.
- De single-file build kan geen dynamische imports of externe assets gebruiken.
  Nieuwe assets moeten via de bestaande inline-stap mee.
- De site-build moet na iedere nieuwe statische route opnieuw draaien; een
  ontbrekende pagina laat de build falen.
- Een submap werkt alleen als de site de rootpagina met `data-route="/"` serveert
  en de relatieve assetpaden behouden blijven.
- `fflate` is een bewuste, kleine runtime-uitzondering; een tweede
  zipimplementatie is niet toegestaan zonder nieuwe ADR.

## Niet gekozen

- **SvelteKit**: brengt een server- en adaptermodel mee dat deze statische app
  niet nodig heeft.
- **Alleen hash-routes op de site**: eenvoudiger, maar geeft minder deelbare
  URL's en een slechtere statische hostingervaring.
- **Een eigen zip-parser**: te veel randgevallen voor de kleine winst.
- **Twee aparte apps voor SPA en offline**: dubbele routes en dubbele bugs.
