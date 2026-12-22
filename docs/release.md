# Kwaliteit en release

Je wilt een nieuwe versie van PQ WIDM uitbrengen. Deze pagina is je checklist.

## De kortste route

```bash
bun run check
```

Is die groen, dan kun je releasen. De workflow **Release** doet de rest.

Na een kleine wijziging is `bun run check:fast` genoeg. Dat draait
`svelte-check`, `tsc --noEmit` en de unit-tests. Gebruik de volledige poort voor
een release of een wijziging die builds, documentatie en browserflows raakt.

## Wat de poort controleert

`bun run check` draait achter elkaar:

| Stap | Wat het bewijst |
|------|-----------------|
| `thema:controleer` | Elk thema heeft geldige tokens en genoeg contrast |
| `contrast` | De kleuren van alle thema's halen de grens |
| `svelte-check` | De schermen, componenten en teksten kloppen |
| `tsc --noEmit` | De TypeScript-typen kloppen |
| `bun test` | De unit- en integratietests |
| `lint:pakketten` | Elk voorbeeldpakket komt door de linter |
| vier builds | Site minimaal, single-file, losse tools en de volledige site |
| `size` | De shell, de toolchunks en het losse bestand passen binnen het plafond |
| `docs:build` | Elke pagina, link, anker en elk voorbeeld klopt |
| `test:ui` | Alle browserflows in Chrome |
| `test:docs` | De documentsite op 320 pixels, met toetsenbord en print |

De site publiceert automatisch wanneer de repository bijwerkt. Daar is geen
publicatieworkflow voor nodig. De volledige poort (`bun run check`) draai je
lokaal voor een release.

## Testen

| Laag | Wat het dekt | Waar |
|------|--------------|------|
| Unit | Parser, waarden, serialisatie, timer, pot, thema, sessiecyclus | `tests/*.test.ts` |
| Integratie | Import, opslag, verbinding, pakketcode, print | `tests/*.test.ts` |
| Browser | De echte flows, offline, thema, import, codepakket, print | `tests/e2e/*.spec.ts` |
| Handmatig | Projector, telefoons, slechte wifi, papier, schermlezer | Deze pagina |

Elke tool heeft een test voor het gelukkige pad, een lege of ongeldige waarde,
een herlaad of hervatting, en een voorbeeld dat door de linter komt. Nieuwe
tests horen in `tests/` of `tests/e2e/`.

## Toegankelijkheid

Het doel is WCAG 2.2 AA voor de shell en de kernflows. Dat is een kwaliteitsdoel
en geen juridische poort.

`tests/e2e/m17-toegankelijkheid.spec.ts` draait axe-core op de hub, de
instellingen, de lobby, het testpaneel, de timer, de code, de executie en de
vertrouwensvraag. De browserflow controleert ook:

- de skip-link zet de focus in de inhoud
- na een routewissel gaat de focus naar de `h1`
- een dialoog houdt de focus vast en sluit met Escape
- op 320 pixels is er geen horizontale overloop
- `prefers-reduced-motion` zet beweging vrijwel stil
- primaire knoppen zijn minstens 48 pixels hoog

Deze punten vragen nog een mens en staan bij de handmatige controle:

- één schermlezerrun per release met NVDA en VoiceOver
- de projector op 1280 bij 720 en 1920 bij 1080, leesbaar vanaf drie meter
- de donkere kamer en het contrast op een echte beamer
- browserzoom op 200 procent zonder horizontale scroll

Pakketcode en `thema.css` zijn eigendom van de maker. De app controleert die
niet automatisch.

## Offline, opslag en herstel

De app werkt zonder netwerk. Deze controles bewaken dat:

| Situatie | Gedrag | Bewijs |
|----------|--------|--------|
| Los bestand vanaf `file://` | De app opent zonder server en zonder netwerk | `tests/e2e/los-bestand.spec.ts` |
| Service worker | Eerste bezoek, offline herladen, update | `tests/e2e/pwa.spec.ts` |
| `localStorage` geblokkeerd | Terugval op `sessionStorage` en een banner | `tests/opslag-lagen.test.ts`, `tests/e2e/m17-opslag.spec.ts` |
| Alle opslag geblokkeerd | Werken in het geheugen en een banner | `tests/opslag-lagen.test.ts` |
| Opslag vol | Een blijvende melding met exportadvies | `tests/opslag-lagen.test.ts` |
| Herlaad midden in de test | Antwoorden en voortgang blijven | `tests/e2e/m17-herstel.spec.ts` |
| Timer en slapende tab | De klok haalt de tijd in en stopt één keer | `tests/timer-kern.test.ts` |
| Twee hosts tegelijk | De tweede avond start, de eerste pauzeert | `tests/kwaliteit-chaos.test.ts` |

## Print

De printstand gebruikt altijd het papierpalet, ook als het scherm donker staat.
De sitechrome verdwijnt, koppen blijven bij hun tekst en tabelrijen breken niet
middenin. `tests/e2e/m17-print.spec.ts` controleert A4, het papierpalet, de
verborgen chrome en 320 pixels.

## Prestaties

De gate meet na de sitebuild. `bun run size` is dezelfde controle zonder de
rest.

| Meting | Streefdoel | Plafond |
|--------|-----------|---------|
| Shell (gzip) | 100 kB | 250 kB |
| Toolchunk (gzip) | 30 kB | 30 kB |
| Single-file | 2,5 MB | 3,5 MB |

De shell zit boven het streefdoel. De gate waarschuwt daarvoor en stopt pas bij
het plafond. Een nieuwe afhankelijkheid of een grotere bundel moet zich
terugverdienen.

## Release

Je start een release met de hand. De site publiceert automatisch bij een update
van de repository. De release-workflow doet de versie, npm en de GitHub
Release.

1. Zet de wijziging in `CHANGELOG.md`, in dezelfde commit als de code.
2. Draai `bun run check` en zorg dat die groen is.
3. Open de repository op GitHub en kies **Actions**.
4. Kies links de workflow **Release**.
5. Klik op **Run workflow**, kies de branch `main` en kies `patch`, `minor` of
   `major`.
6. Wacht tot de run klaar is.

De workflow doet daarna dit:

1. Bumpt de versie in `package.json`. Staat die versie al op npm, dan gaat het
   nummer één stap omhoog. Is de versie nieuw, dan blijft hij staan. Zo is de
   eerste release de versie die in het bestand staat.
2. Bouwt de site en de losse tools. De sitebuild maakt ook `dist/index.html`,
   `dist/pq-widm.html` en de publieke bestanden. Er is geen tweede build nodig.
3. Maakt de releasebestanden in `dist/` en stopt als een bestand leeg is.
4. Commit de nieuwe versie als `Release vX.Y.Z`, zet de tag `vX.Y.Z` en pusht
   beide.
5. Publiceert naar npm als `@pandaqi/pq-widm`.
6. Maakt een GitHub Release met `pq-widm.html`, `pq-widm.zip`,
   `pq-widm-tools.zip` en `SHA256SUMS.txt`.
7. Start de workflow **Documentatie**, zodat de docs meegaan. De site
   publiceert automatisch bij de repo-update. De push van de versie start de
   docs niet zelf, want GitHub Actions start geen workflow voor een push met
   het eigen token.

Er is geen dry run meer. Wil je alleen de bestanden, draai dan lokaal
`bun run build:site`, `bun run build:tools` en `bun run release:artifacts`.

## Bugclassificatie

| Ernst | Definitie | Release |
|-------|-----------|---------|
| **Blocker** | Dataverlies of de avond kan niet doorgaan | Nooit releasen |
| **Kritiek** | De kernflow is kapot, er is een workaround | Fix vóór de release |
| **Normaal** | Vervelend, geen dataverlies | Volgende minor |
| **Klein** | Cosmetisch of een randgeval | Backlog |

Een bugfix krijgt een regressietest. Een test die alleen het gelukkige pad dekt,
is geen regressietest.

## Voor ontwikkelaars

Deze bestanden horen bij de poort:

```text
scripts/grootte.ts                 # de prestatiegate
src/core/kwaliteit/grootte.ts      # budgetten, plafonds en de pure keuring
src/app/opslag-lagen.ts            # lokaal, tabblad, geheugen
tests/opslag-lagen.test.ts
tests/kwaliteit-grootte.test.ts
tests/kwaliteit-chaos.test.ts
tests/e2e/m17-toegankelijkheid.spec.ts
tests/e2e/m17-opslag.spec.ts
tests/e2e/m17-print.spec.ts
tests/e2e/m17-demo-avond.spec.ts
tests/e2e/m17-thema.spec.ts
tests/e2e/m17-import.spec.ts
tests/e2e/m17-herstel.spec.ts
```

Een nieuwe test toevoegen:

1. Zet de unit- of integratietest in `tests/` met de naam van het onderdeel.
2. Zet de browserflow in `tests/e2e/`.
3. Draai `bun run check:fast` en daarna de gerichte browserflow.

De groottegate draait alleen na een build. `bun run size` zonder build geeft een
nette melding. De gemeten waarden staan in de uitvoer, ook als de gate groen is.
