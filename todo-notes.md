# Notities bij de todo-lijst

`todo.md` is niet aangepast. Hieronder staat wat er per punt is gedaan.

## Kleine dingen

- [x] Fatsoenlijke favicon en logo
  - Nieuwe vingerafdruk met klokwijzer in `public/icon.svg` en `public/logo.svg`.
  - `public/icon-192.png` en `public/icon-512.png` opnieuw getekend met `scripts/maak-pwa-iconen.ts`.
  - De iconen worden ook opnieuw aan de pagina gekoppeld via `pagina.ts`.
- [x] Standaardtaal Nederlands bij de eerste start
  - `STANDAARD_INSTELLINGEN.taal` staat op `nl`.
  - Alleen bij de expliciete keuze `systeem` volgt de app de apparaattaal.
- [x] Drie voorbeeldpakketten als stappenplan
  - Stap 1 is het lege startpakket, stap 2 de klassieke molavond, stap 3 de demo.
  - Badges, uitleg per stap en sortering in `Galerij.svelte`.
  - Elke stap heeft een eigen icoon.
- [x] Quick Access in de instellingen in plaats van Timer in de header
  - `quickAccess` in de app-instellingen, maximaal acht hulpmiddelen.
  - Snelkoppelingen verschijnen in de header en zijn te kiezen bij Instellingen.
- [x] Inputvelden: checkbox naast de instelling, tekstvlakken vullen de ruimte
  - `VeldInvoer.svelte`: checkbox naast het label, grotere tekstvlakken, meer ruimte.
  - Tekstvlakken zijn resizable en vullen de beschikbare breedte.
- [x] Beveiliging tegen herladen en sluiten tijdens spel
  - `verlaten.ts` waarschuwt bij een actieve sessie.
  - De waarschuwing is gekoppeld in `App.svelte`.
- [x] Panelen standaard inklapbaar
  - `panelen.ts` geeft elk paneel met een `.paneel-kop` een inklapknop.
  - De keuze blijft per browser bewaard.
  - Elke paneeluitleg verhuist naar een vraagknop naast de kop.
- [x] Timer groter en met precisiebesturing
  - Grote klok in `TimerView.svelte` en een grotere compacte klok in `TimerWeergave.svelte`.
  - Tijd typen als `uu:mm:ss`, stappen van 10 seconden en 1 minuut, scrollen om te wijzigen.
  - Omschakelen tussen aftellen en oplopen.

## Syntax

- [x] Tekst direct op dezelfde regel na `=>`
- [x] `\n` en ` | ` als regeleinde
- [x] `Intro =>` met inspringende regels werkt
- [x] Docs voorbeeld klopt
  - `docs/handleiding/cheatsheet.md`, `docs/handleiding/pakket-maken.md` en `docs/formaten/widm.md` bijgewerkt.
- [x] Woord "record" vervangen door eigenschap of attribuut
  - In de handleidingen en de gegenereerde referentie staat nu "eigenschap".
  - De diagnoses heten nu `EIGENSCHAPSSOORT_NODIG` en `GEEN_EIGENSCHAPSSOORT`.
  - `records` in een codevoorbeeld en `MediaRecorder` blijven staan: dat zijn echte API-namen.

## Uitleg

- [x] Tooltipsysteem met een vraagknop
  - `Tooltip.svelte` voor invoervelden.
  - `panelen.ts` zet elke paneel- en paginauitleg in een tooltip.
  - Sluiten met Escape, met een klik buiten de tooltip, of met de knop zelf.
- [x] Bestaande uitleg naar tooltips
  - Paneelintroteksten en `.tool-intro`-teksten staan niet meer als lap tekst op de pagina.
- [x] Uitleg bij alle onderdelen
  - Elk schemafeld krijgt uitleg via `VeldInvoer`.
  - Elk paneel en elke toolpagina heeft een vraagknop bij de kop.
- [x] Link naar de documentatie per uitleg
  - Elke tooltip linkt naar de eigen pagina in de documentatie, niet naar de homepage.
- [x] Icoon per hulpmiddel en per belangrijk onderdeel
  - Elke tool met een eigen map heeft daar zijn `icoon.ts`.
  - De vaste onderdelen Test en Schermen staan in `tool-iconen.ts`.
  - `ToolIcoon.svelte` rendert die vormen. `Icoon.svelte` houdt de algemene ui-iconen.
  - Iconen op de hub, in de header, bij de modus, bij de drie stappen en bij snelkoppelingen.
- [x] Hulpknop linkt naar de docs
  - De hulpknop in de header gaat naar `BRAND.docs`.

## Hulpmiddelen

- [x] Home toont alleen bruikbare hulpmiddelen
  - Standaard staat alleen Timer er, plus de hulpmiddelen uit een geladen pakket.
- [x] Knop om alle hulpmiddelen te tonen
  - "Alle hulpmiddelen" op de hub.
- [x] Tool openen zonder pakket geeft direct instelmogelijkheid
  - De toolpagina opent met een conceptpakket en een paneel om het pakket te bewaren.
- [x] Conceptpakket starten vanuit een tool
  - `maakConcept` in `App.svelte`, `startTekst` en `voegToolToe` in `src/core/pakketten/start.ts`.
- [x] Duidelijk of je in een pakket of sessie zit
  - Moduschip in de header en een banner op de toolpagina met de status.

## Conceptflow en panelen

- [x] Browserproef: een tool zonder pakket opent een concept, bewaren downloadt het bestand en het concept staat daarna op de hub.
- [x] Het concept blijft na een herlaad staan en een tweede tool maakt geen dubbel concept.
- [x] Paneelsleutels zijn uniek per pagina en per paneel.
- [x] De decorator meet alleen nieuwe panelen, niet bij elke DOM-update.
- [x] De inklapstand van een paneel blijft na een herlaad bij dat ene paneel.

## Controle

- [x] `bun test tests/*.test.ts`: 1122 pass, 0 fail.
- [x] `svelte-check`: 0 errors, 0 warnings.
- [x] `./node_modules/.bin/tsc --noEmit`: exit 0.
- [x] `bun run build`: geslaagd.
- [x] `bun run docs:build`: geslaagd.
- [x] `bun run test:ui -- m04-app.spec.ts m09-timer.spec.ts m25-taal.spec.ts`: 24 pass.
- [x] `bun run test:ui -- m04-app.spec.ts m09-timer.spec.ts m26-concept.spec.ts m27-panelen.spec.ts`: 19 pass.
- [x] Layout op 320 pixels bekeken: geen overloop, ook met een open tooltip.
- [x] `tests/e2e/m25-taal.spec.ts` verwacht nu `nl` in plaats van `systeem`, omdat Nederlands de nieuwe standaard is.

`bun run check:fast` blijft op deze machine stuklopen op de tsc-stap van Bun
(`could not create process`). De losse `tsc --noEmit` geeft exit 0. Dat is een
omgevingsprobleem, geen codefout.

## Hiërarchie, uitleg en direct instellen

- [x] De pakketkop is gegroepeerd.
  - Titel, bestandsnaam en beschrijving staan dicht bij elkaar.
  - Bijgewerkt en de chips vormen een tweede groep.
- [x] Spelers zijn kaarten met een avatar, een grotere naam en een grid.
  - Op 320 pixels staat er één speler per rij.
- [x] De instelling `uitlegOpen` staat standaard uit.
  - De checkbox staat bij Weergave.
  - Alleen een paginauitleg opent automatisch als de instelling aan staat.
- [x] `[hidden]` wint nu van elke display-regel.
  - De tooltip start daardoor echt dicht.
- [x] De vraagknop staat in de titel en groeit mee met de titel.
  - De kop houdt een eigen aria-label.
  - Dat label werkt bij na een taalwissel.
- [x] Een tooltip sluit bij een tweede klik, een klik buiten en Escape.
- [x] De testloop gebruikt een `$effect`-listener in plaats van `<svelte:window>`.
- [x] Documentatielinks komen uit `docs-links.ts`.
  - Per hulpmiddel, per route en per paneelkop.
- [x] `Instellen` op de toolpagina opent `VormEditor` met alleen dat hulpmiddel.
  - De live weergave eronder verandert meteen.
  - `CodeView` leest gewijzigde waarden nu opnieuw.
  - Conceptaanpassingen gaan via `wijzigConcept` in `App.svelte`.

## Controle na deze ronde

- [x] `svelte-check`: 0 errors, 0 warnings.
- [x] `./node_modules/.bin/tsc --noEmit`: exit 0.
- [x] `bun test tests/*.test.ts`: 1127 pass, 0 fail.
- [x] `bun run test:ui`: 106 pass, 6 skipped, 0 fail.
- [x] Editor, pakketdetail en instelpaneel bekeken op 1280 en 320 pixels.

## Veldtooltips, docsankers, iconen en inklappen

- [x] Browserproef voor tooltips bij invulvelden.
  - `tests/e2e/m31-veld-tooltips.spec.ts` test openen, een tweede klik, buiten klikken en Escape.
  - De docs-link van het veld gaat naar `#een-reeks`.
- [x] Docslinks per veld.
  - `docsVoorVeld` en `docsVoorPakketVeld` staan in `docs-links.ts`.
  - Code- en timervelden hebben een precieze sectie.
  - Een test controleert elk veldanker tegen een bestaande kop.
- [x] Tooliconen staan bij de tool.
  - `src/tools/<id>/icoon.ts` bevat alleen kleine svg-vormdata.
  - `ToolIcoon.svelte` rendert de vormen.
  - `Icoon.svelte` houdt alleen de algemene ui-iconen.
- [x] Meer iconen in de ui.
  - Header, menuknop, menu-items, editor-tabs, hoofdknoppen en de koppen van Controle en Voorbeeld.
- [x] Het instelpaneel op de toolpagina staat standaard dicht.
  - De kop met toolicoon, titel en uitleg blijft zichtbaar.
  - `Uitklappen` opent het formulier. `Klaar` sluit het weer.
  - `Instellen` in de banner opent hetzelfde paneel.
- [x] De rechterkolom van de editor is een inklapbaar paneel.
  - De globale paneeldecorator regelt de knop en bewaart de stand.
- [x] Layout op 1280 en 320 bekeken.
  - Geen horizontale overloop.
  - De header is 43 pixels hoog op een breed scherm en 59 pixels hoog op een smal scherm.
- [x] `bun test tests/*.test.ts`: 1134 pass, 0 fail.
- [x] `svelte-check`: 0 errors, 0 warnings.
- [x] `./node_modules/.bin/tsc --noEmit`: exit 0.
- [x] `bun run build`: geslaagd.
- [x] `bunx playwright test -c tests/playwright.config.ts`: 109 pass, 6 skipped, 0 fail.
- [x] Opnames: `.preview/ronde-tool-dicht.png`, `.preview/ronde-tool-open.png`, `.preview/ronde-tool-320.png`, `.preview/ronde-editor.png`, `.preview/ronde-editor-320.png`, `.preview/ronde-hub.png`, `.preview/ronde-hub-320.png`.

## Inklapbare hub- en vormsecties

- [x] De hub-secties Galerij, Hulpmiddelen en Pakketten zijn inklapbaar.
  - Galerij en Hulpmiddelen beginnen dicht. Pakketten blijft open.
  - `Alle hulpmiddelen` verdwijnt als het paneel dicht is.
- [x] De vorm-secties Pakket, Spelers en Opdrachten zijn inklapbaar.
  - Pakket blijft open. Spelers en Opdrachten beginnen dicht.
  - De toevoegknop verdwijnt als die sectie dicht is.
- [x] Een paneel kan met `data-paneel-standaard="dicht"` dicht beginnen.
  - Een klik opent het paneel en die keuze blijft na een herlaad bewaard.
- [x] `tests/e2e/m34-inklapbare-secties.spec.ts` dekt de standen en het bewaren.
- [x] Bestaande browserflows openen de galerij nu eerst.
- [x] `svelte-check`: 0 errors, 0 warnings.
- [x] `./node_modules/.bin/tsc --noEmit`: exit 0.
- [x] `bun test tests/*.test.ts`: 1134 pass, 0 fail.
- [x] `m15`, `m17`, `m25` en `m34`: 22 pass.
- [x] Volledige browserreeks zonder `code-override.spec.ts`: 110 pass, 6 skipped, 0 fail.
- [x] Hub en vormstand bekeken op 1280 en 320 pixels. Geen horizontale overloop.
- [x] `code-override.spec.ts` opent eerst het paneel Hulpmiddelen.
  - De test zocht `Open code` terwijl dat paneel standaard dicht staat.
  - De test slaagt weer zonder de flow zelf aan te passen.

## Docs, iconen en banner

- [x] De docs gebruiken de nieuwe tooliconen.
  - `ToolIconen.vue` leest dezelfde `icoon.ts`-vormen als de app.
  - De home toont een korte rij met acht hulpmiddelen.
- [x] Het docs-logo is de nieuwe vingerafdruk.
- [x] De docs hebben een nieuwe banner in Trol Ontwaakt-kleuren.
  - `docs/public/banner-widm.svg` met de bestaande vingerafdruk-foto.
  - De banner staat op de home en in de perskit.
- [x] De docs-accentkleur is mosgroen in plaats van het standaard blauw.
- [x] De vijf docs-screenshots zijn opnieuw gemaakt met de huidige app.
- [x] `docs.spec.ts` controleert de banner en de acht iconen op 320 pixels.
- [x] `bun run docs:build`: geslaagd.
- [x] `tests/e2e/code-override.spec.ts`: 1 pass.
- [x] Docs-home bekeken op 1280 en 320 pixels. Geen overloop.
