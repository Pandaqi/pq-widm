# Kwaliteit en release

Je wilt een nieuwe versie van PQ WIDM uitbrengen. Deze pagina is je checklist.
De kortste route is één commando:

```bash
bun run check
```

Is die groen, dan blijven alleen de handmatige controles over. Die staan in
[M25](/roadmap/25-menselijke-acceptatie), samen met de rest van de releasegate. Ze
vragen echte apparaten, papier of een schermlezer en kunnen niet door een
browser worden nagebootst.

## Wat de poort controleert

`bun run check` draait achter elkaar:

| Stap | Wat het bewijst |
|------|-----------------|
| `thema:controleer` | Elk ingebouwd thema heeft geldige tokens en genoeg contrast |
| `contrast` | De kleuren van alle thema's halen de contrastgrens |
| `svelte-check` | De schermen, componenten en teksten kloppen |
| `tsc --noEmit` | De TypeScript-typen kloppen |
| `bun test` | De unit- en integratietests |
| `lint:pakketten` | Elk voorbeeldpakket komt door de linter |
| vier builds | Site minimaal, single-file, losse tools en de volledige site bouwen |
| `size` | De shell, de toolchunks en het losse bestand passen binnen het plafond |
| `docs:build` | Elke docs-pagina, link, anker en elk voorbeeld klopt |
| `test:ui` | Alle browserflows in Chrome |
| `test:docs` | De documentsite op 320 pixels, met toetsenbord en print |

Na een kleine wijziging is `bun run check:fast` genoeg. Dat draait
`svelte-check`, `tsc --noEmit` en de unit-tests. Gebruik de volledige poort na
een milestone of na een wijziging die builds, documentatie en browserflows raakt.

## Dezelfde poort in CI

De workflow `.github/workflows/kwaliteit.yml` draait `bun run check` bij elke
push naar `main` en bij elke pull request. De workflow installeert eerst Bun en
de Playwright-browser. Een rode workflow blokkeert de merge.

De documentatieworkflow `.github/workflows/docs.yml` publiceert alleen de
documentsite. Dat is publiceren, geen kwaliteitskeuring. De keuring staat in de
kwaliteitsworkflow.

## De testpiramide

| Laag | Wat | Waar | Snelheid |
|------|-----|------|----------|
| Unit | Parser, coercie, normalisatie, score, timer, pot, thema's | `bun test` | Seconden |
| Integratie | Sessie, import/export, opslag, thema toepassen, BroadcastChannel, pakketcode | `bun test` | Seconden |
| E2E | Demo-avond in delen, twee contexten, offline, thema, importfout, codepakket, print, herstel | Playwright | Minuten |
| Handmatig | Projector, echte telefoons, slechte wifi, donkere kamer, print op papier | Deze checklist | Per release |

Unit-tests zijn de basis. E2E bewijst de samenhang. De handmatige lijst vangt wat
geen browser kan nabootsen.

## Testmatrix per tool

Elke v1.0-tool heeft een test voor het gelukkige pad, een lege of ontbrekende
waarde, een ongeldige waarde, een herlaad of hervatting, en een voorbeeld dat
door de linter komt. Deze tabel wijst de plek aan.

| Tool | Unit en integratie | Browserflow |
|------|--------------------|-------------|
| Test | `tests/test-kern.test.ts`, `tests/sessie-cyclus.test.ts` | `e2e/m06-test.spec.ts`, `e2e/m17-herstel.spec.ts` |
| Schermen | `tests/schermen-definitie.test.ts`, `tests/schermen-show.test.ts` | `e2e/m07-schermen.spec.ts` |
| Thema en import | `tests/thema-motor.test.ts`, `tests/importer-formaten.test.ts` | `e2e/m17-thema.spec.ts`, `e2e/m17-import.spec.ts` |
| Executie | `tests/executie-kern.test.ts`, `tests/executie-sessie.test.ts` | `e2e/m08-executie.spec.ts` |
| Timer | `tests/timer-kern.test.ts`, `tests/timer-sessie.test.ts`, `tests/timer.test.ts` | `e2e/m09-timer.spec.ts` |
| Code | `tests/code-kern.test.ts`, `tests/code-sessie.test.ts`, `tests/code-scherm.test.ts`, `tests/code-timer.test.ts` | `e2e/m10-code.spec.ts` |
| Portofoon | `tests/portofoon-kern.test.ts`, `tests/portofoon-sessie.test.ts` | `e2e/m11-portofoon.spec.ts` |
| Mol en geheimen | `tests/mol-kern.test.ts`, `tests/mol-sessie.test.ts` | `e2e/m13-mol.spec.ts`, `e2e/m13-paneel.spec.ts` |
| Spelleider | `tests/spelleider-kern.test.ts`, `tests/spelleider-sessie.test.ts`, `tests/spelleider-toolplan.test.ts`, `tests/spelleider-executie-start.test.ts` | `e2e/m14-spelleider.spec.ts`, `e2e/m17-demo-avond.spec.ts` |
| Herinneringen | `tests/herinneringen.test.ts` | `e2e/m11-portofoon.spec.ts` |
| Pakketten en pakketcode | `tests/package-runtime.test.ts`, `tests/code-override.test.ts`, `tests/widmpakket.test.ts`, `tests/pakketten-testloop.test.ts`, `tests/pakketten-print.test.ts`, `tests/pakketten-beelden.test.ts` | `e2e/m15-pakketten.spec.ts`, `e2e/trust-import.spec.ts`, `e2e/code-override.spec.ts` |
| Offline en PWA | `tests/editor-opslag.test.ts`, `tests/opslag-lagen.test.ts` | `e2e/pwa.spec.ts`, `e2e/los-bestand.spec.ts`, `e2e/m17-opslag.spec.ts` |
| Toegankelijkheid | `tests/thema-motor.test.ts` (contrast) | `e2e/m17-toegankelijkheid.spec.ts` |
| Print | `tests/pakketten-print.test.ts`, `tests/mol-kern.test.ts` | `e2e/m17-print.spec.ts`, `e2e/m04-app.spec.ts` |

Het hoofdkwartier is M12 en experimenteel. Het krijgt zijn eigen tests bij zijn
eigen release. De twee netwerk- en schermlezercontroles op echte apparaten staan
in [M25](/roadmap/25-menselijke-acceptatie).

## Toegankelijkheid

Het doel is WCAG 2.2 AA voor de shell en de kernflows. Dat is een kwaliteitsdoel,
geen juridische poort. Ernstige blokkades worden altijd gefixt.

### Automatisch

`e2e/m17-toegankelijkheid.spec.ts` draait axe-core op de hub, de instellingen, de
lobby, het testpaneel, de timer, de code, de executie en de vertrouwensvraag. Een
kritieke of ernstige overtreding laat de test zakken.

Daarnaast controleert de browserflow:

- de skip-link zet de focus in de inhoud
- na een routewissel gaat de focus naar de `h1`
- een dialoog houdt de focus vast en sluit met Escape
- op 320 pixels is er geen horizontale overloop
- `prefers-reduced-motion` zet beweging vrijwel stil
- primaire knoppen zijn minstens 48 pixels hoog, compacte bediening op het spelleiders- en projectiescherm minstens 44 pixels

### Handmatig

Deze punten vragen een mens en staan in de releasegate:

- één schermlezerrun per release met NVDA op Windows en VoiceOver op iOS of macOS
- de projector op 1280 bij 720 en 1920 bij 1080, leesbaar vanaf drie meter
- de donkere kamer en het contrast op een echte beamer
- browserzoom op 200 procent zonder horizontale scroll

### Afwijkingen

- Pakketcode en `thema.css` zijn eigendom van de maker. De app controleert die
  niet automatisch.
- De schermlezerrun is nog niet gedaan. Hij staat als handmatige regel in de
  releasegate en als laatste acceptatie in M25.
- De fysieke projectortest is nog niet gedaan. Hij staat als handmatige regel in
  de releasegate.

## Offline, opslag en herstel

De app werkt zonder netwerk. Deze controles bewaken dat:

| Situatie | Gedrag | Bewijs |
|----------|--------|--------|
| Los bestand vanaf `file://` | De app opent zonder server en zonder netwerk | `e2e/los-bestand.spec.ts` |
| Service worker | Eerste bezoek, offline herladen, update | `e2e/pwa.spec.ts` |
| `localStorage` geblokkeerd | De app valt terug op `sessionStorage` en toont een banner | `tests/opslag-lagen.test.ts`, `e2e/m17-opslag.spec.ts` |
| Alle opslag geblokkeerd | De app werkt in het geheugen en toont een banner | `tests/opslag-lagen.test.ts` |
| Opslag vol | Een blijvende melding met exportadvies, de oude sessie blijft staan | `tests/opslag-lagen.test.ts`, `e2e/m17-opslag.spec.ts` |
| Herlaad midden in de test | Antwoorden en voortgang blijven, de host ziet de stand | `e2e/m17-herstel.spec.ts` |
| Timer en slapende tab | De klok haalt de tijd in en stopt één keer | `tests/timer-kern.test.ts`, `tests/kwaliteit-chaos.test.ts` |
| Twee hosts tegelijk | De tweede avond start, de eerste pauzeert | `tests/kwaliteit-chaos.test.ts` |

De opslagketen staat in `src/app/opslag-lagen.ts`. De app probeert eerst
`localStorage`, dan `sessionStorage` en daarna een Map in het geheugen. Een
schrijffout tijdens het spelen valt niet stil terug. De oude waarde blijft staan
en de app toont een blijvende waarschuwing. De sessiebalk heeft een exportknop.
De waarschuwing in de speler vraagt je de pagina open te laten tot je klaar bent.

## Print

De printstand gebruikt altijd het papierpalet, ook als het scherm donker staat.
De sitechrome verdwijnt, koppen blijven bij hun tekst en tabelrijen breken niet
middenin. `e2e/m17-print.spec.ts` controleert A4, het papierpalet, de verborgen
chrome en 320 pixels.

De controle op papier staat in [M25](/roadmap/25-menselijke-acceptatie). Daar staan
draaiboek, codekaarten, hintkaarten, testvel, QR-poster, toner, pagina-einden en
printen vanuit drie browsers bij elkaar.

## Prestaties

De gate meet na de sitebuild. `bun run size` is dezelfde controle zonder de rest.

| Meting | Streefdoel | Plafond | Gemeten bij M17 |
|--------|-----------|---------|-----------------|
| Shell (gzip) | 100 kB | 200 kB | 182,2 kB |
| Toolchunk (gzip) | 30 kB | 30 kB | 1,9 kB |
| Single-file | 2,5 MB | 2,5 MB | 2,1 MB |

De shell is sinds M01 gegroeid tot boven het streefdoel van 100 kB. Dat doel is
niet gehaald. De gate gebruikt daarom een plafond van 200 kB en waarschuwt bij
het streefdoel. Zo blijft de groei zichtbaar zonder de release onmogelijk te
maken. Het verlagen naar 100 kB is een wens voor v1.1. Zie
[M18](/roadmap/18-hosting).

Deze metingen vragen nog een echte meting. Ze staan in
[M25](/roadmap/25-menselijke-acceptatie): eerste interactie op een mid-range
telefoon met 4G, CLS, frame-drop bij de timer, het parsen van 2.000 regels en
twintig deelnemers zonder geheugenexplosie.

## Chaosmatrix

Elk scenario heeft een verwacht gedrag en een bewijs. Wat een echt apparaat
nodig heeft, staat als handmatige regel in de releasegate.

| Scenario | Verwacht gedrag | Bewijs |
|----------|-----------------|--------|
| Spelleider herlaadt midden in de test | De antwoorden en de stand blijven, het testpaneel komt terug | `e2e/m17-herstel.spec.ts` |
| Speler verliest wifi en komt terug | Antwoorden blijven op de telefoon, inleveren kan later als bestand | `e2e/m06-test.spec.ts`, `e2e/m17-herstel.spec.ts` |
| Tab gaat slapen tijdens de timer | De klok haalt de tijd in en stopt bij nul | `tests/timer-kern.test.ts` |
| De klok van het systeem verspringt | Geen negatieve tijd en nooit meer dan de totale duur | `tests/kwaliteit-chaos.test.ts` |
| Twee tabs hosten dezelfde sessie | De nieuwe avond start, de oude pauzeert | `tests/kwaliteit-chaos.test.ts` |
| Een tool gooit een fout | Alleen dat pakket stopt, de hub blijft werken | `tests/package-runtime.test.ts` |
| Een pakket mist een tool, thema of beeld | Een unavailable-kaart, de rest werkt | `tests/widmpakket.test.ts`, `tests/pakketten-testloop.test.ts` |
| Pakketcode gooit een fout | De foutgrens vangt hem, de app blijft staan | `tests/package-runtime.test.ts`, `e2e/code-override.spec.ts` |
| Opslag is vol of geblokkeerd | Een blijvende melding met exportadvies, geen crash | `tests/opslag-lagen.test.ts`, `e2e/m17-opslag.spec.ts` |
| Twintig deelnemers joinen tegelijk | Alle twintig staan in de wachtrij zonder fout | `tests/kwaliteit-chaos.test.ts` |
| Te groot, te snel of onbekend bericht | Het bericht wordt genegeerd of afgeremd | `tests/verbinding-protocol.test.ts`, `tests/kwaliteit-chaos.test.ts` |

## Browser- en apparaatmatrix

Deze matrix wordt bij elke release minstens één keer met echte apparaten
doorlopen. De afvinklijst staat in [M25](/roadmap/25-menselijke-acceptatie).

| Categorie | Minimaal | Afgevinkt |
|-----------|----------|-----------|
| Desktop | Chrome en Edge, laatste twee versies | M25 |
| Desktop | Firefox, laatste twee versies | M25 |
| Desktop | Safari, laatste twee versies | M25 |
| Mobiel | iOS Safari 16 en nieuwer | M25 |
| Mobiel | Android Chrome, laatste twee versies | M25 |
| Schermen | 320×568, 390×844, 768×1024, 1280×720, 1920×1080 | M25 |
| Projector | 1280×720 en 1920×1080, leesbaar vanaf drie meter | M25 |
| Input | Muis, toetsenbord, touch en schermlezer | M25 |
| Netwerk | Wifi, 4G, vliegtuigmodus, client-isolatie en traag 3G | M25 |
| Opslag | Normaal, geblokkeerd, vol en privémodus | M25 |

Niet ondersteund: Internet Explorer, browsers zonder ES2022 en oude Android
WebViews. De app toont een nette melding in plaats van een witte pagina.

## Releasegate

Een release mag pas als alle punten hieronder zijn afgevinkt. De automatische
checks staan hier en zijn bij het afronden van M24 groen geworden. Alle
handmatige controles staan in [M25](/roadmap/25-menselijke-acceptatie) en worden
daar afgevinkt.

- [x] `bun run check` is groen.
- [x] De demo-avond en de twee-contextentest zijn groen.
- [x] De codepakket-test is groen: waarschuwing, annuleren, laden en foutgrens.
- [x] De docs-linkcheck en de voorbeeldcontrole zijn groen.
- [x] De changelog en de versie kloppen.
- [x] De release-workflow bouwt de drie artefacten en de checksum.

Het starten van de workflow, het npm-token, de Cloudflare-koppeling en de
rollback staan in [M25](/roadmap/25-menselijke-acceptatie).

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
e2e/m17-toegankelijkheid.spec.ts
e2e/m17-opslag.spec.ts
e2e/m17-print.spec.ts
e2e/m17-demo-avond.spec.ts
e2e/m17-thema.spec.ts
e2e/m17-import.spec.ts
e2e/m17-herstel.spec.ts
.github/workflows/kwaliteit.yml
```

Een nieuwe test toevoegen:

1. Zet de unit- of integratietest in `tests/` met de naam van het onderdeel.
2. Zet de browserflow in `e2e/` met de naam van de milestone.
3. Voeg de test toe aan de testmatrix hierboven.
4. Draai `bun run check:fast` en daarna de gerichte browserflow.

De groottegate draait alleen na een build. `bun run size` zonder build geeft een
nette melding. De gemeten waarden staan in de uitvoer, ook als de gate groen is.

Een nieuwe afhankelijkheid of een grotere bundel moet zich terugverdienen. Past
de build niet meer binnen het plafond, verlaag dan eerst de bundel of leg uit
waarom het plafond moet stijgen. Het streefdoel blijft staan.
