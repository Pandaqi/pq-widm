# ADR-0003 · Stack, routes en buildmodi

- **Status:** Geaccepteerd
- **Datum:** 2026-12-06
- **Bewijs:** M01 (shell, routes en builds)
- **Gerelateerd:** [ADR-0002](./0002-toolcontract-en-package-runtime.md)

## Context

De app moet één statische codebase blijven die zowel in de browser als vanaf
`file://` werkt. De shell heeft routes, een hub en een zichtbare timer. Zonder
vaste keuzes voor runtime, router en builduitvoer ontstaan er later verschillende
waarheden voor de SPA, de site en de offline bestanden.

De eisen die dit besluit sturen:

- TypeScript strict en framework-vrije corelogica;
- Svelte alleen in de viewlaag;
- geen server, account of netwerk in de core;
- één bron voor routes;
- zowel losse pagina's als één downloadbaar HTML-bestand;
- een submap op een domein moet werken;
- de documentatie moet los van de app te bouwen zijn.

## Beslissingen

### 1. Svelte 5 en Bun

- De viewlaag is **Svelte 5** met runes. Svelte compileert weg en houdt de
  single-file build klein.
- **Bun** doet alles wat de app nodig heeft: package manager, dev-server,
  bundelaar en testrunner. `scripts/dev.ts` gebruikt `Bun.serve` met HMR;
  `scripts/build.ts` gebruikt `Bun.build`.
- De Svelte-compiler zit in `scripts/svelte-compile.ts`. De plugin compileert
  met `generate: "client"`, `css: "injected"`, `runes: true` en de dev-vlag
  van de build. `bunfig.toml` laadt dezelfde plugin voor de dev-server.
- In de productiebuild vervangt `svelteProductie` de Svelte-bron `DEV` door
  `false`. Bun vouwt een geïmporteerde constante niet weg; zonder deze stap
  blijven de dev-controles in de bundel.
- TypeScript staat op `strict`, `noUncheckedIndexedAccess` en
  `verbatimModuleSyntax`. De core blijft framework-vrij en wordt met
  `bun test` getest.
- Er zijn **geen runtime-dependencies**. De zip-lezer in
  `src/core/widmpakket.ts` leest stored en deflate zelf. Deflate gaat via
  `DecompressionStream("deflate-raw")`; daarom is `leesWidmpakket()` async.
  De lezer weigert ZIP64, versleuteling en onveilige paden.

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

### 3. Buildmodi

| Modus | Commando | Uitvoer |
|-------|----------|---------|
| SPA | `build` | `dist/index.html`, `app.js`, `app.css` en `dist/pq-widm.html` |
| Site | `build:site` | SPA plus een pagina per statische route en `sitemap.xml` |
| Single | `build:single` | Alleen `dist/pq-widm.html`, alles inline |
| Losse tool | `build:tool <id>` | `dist/offline/<id>/index.html` |
| Alle tools | `build:tools` | Alle tools met een offline variant |

De SPA- en site-build gebruiken `Bun.build` met splitting. De single-file
build gebruikt dezelfde Svelte-bron zonder splitting en vervangt daarna de
externe stylesheet en het script door inline inhoud. De build faalt als de
offline pagina nog naar `app.js` verwijst.

Er is geen tweede applicatie en geen tweede routetabel. De site-pagina's komen
uit `src/app/routes.ts`; de app leest dezelfde routes.

### 4. Documentatie

De documentatie gebruikt **VitePress**. Dat is een aparte dev-dependency met
een eigen config in `docs/.vitepress/config.ts` en een eigen buildcommando.
De appbuild staat daar los van.

De docs-build staat in `bun run check`, net als de app-builds. GitHub Actions
publiceert `docs/.vitepress/dist` naar GitHub Pages.

## Gevolgen

- De app heeft één router en één viewlaag; de buildscripts hergebruiken die.
- De Svelte-plugin is eigen code. Bij een grote Svelte-update moet hij samen
  met de compiler worden gecontroleerd.
- De single-file build kan geen dynamische imports of externe assets gebruiken.
  Nieuwe assets moeten via de bestaande inline-stap mee.
- De site-build moet na iedere nieuwe statische route opnieuw draaien; een
  ontbrekende pagina laat de build falen.
- Een submap werkt alleen als de site de rootpagina met `data-route="/"` serveert
  en de relatieve assetpaden behouden blijven.
- De zip-lezer is eigen code. Nieuwe zipvarianten vragen een test en,
  belangrijker, een bewuste keuze over wat de app wel en niet leest.
- VitePress is een developmentdependency voor de docs. Hij verandert de
  appbundel niet.

## Niet gekozen

- **Een aparte app-bundelaar**: Bun kan de dev-server en de build zelf doen.
  Een tweede configuratie en een extra dependency lossen hier niets op.
- **Een zip-library**: de lezer is klein genoeg en de functionele eis is
  beperkt: stored en deflate. Een dependency erbij is dan niet nodig.
- **SvelteKit**: brengt een server- en adaptermodel mee dat deze statische app
  niet nodig heeft.
- **Alleen hash-routes op de site**: eenvoudiger, maar geeft minder deelbare
  URL's en een slechtere statische hostingervaring.
- **Twee aparte apps voor SPA en offline**: dubbele routes en dubbele bugs.
