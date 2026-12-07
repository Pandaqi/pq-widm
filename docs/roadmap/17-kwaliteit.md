# M17 · Kwaliteit, toegankelijkheid en tests

[← Documentatie](./16-documentatie.md) · [Roadmap](./index.md) · [Volgende: spelsystemen →](./20-spelsystemen-en-geld.md)

> **Status:** Te doen · **Fase:** D — Inhoud en kwaliteit · **Release:** v1.0
> **Afhankelijk van:** de v1.0-tools (M06–M11 en M13–M14). M12 is optioneel en experimenteel · **Kan starten:** na M04, groeit mee

## Doel

Bewijzen dat het systeem een echte feestavond aankan. Niet met een gevoel, maar met een praktische gate: tests, een browser- en apparaatmatrix, toegankelijkheidschecks, offline- en hersteltests, prestaties en een korte handmatige releasechecklist.

Deze milestone is geen eenmalige sprint. De gate wordt vanaf M01 opgebouwd en groeit mee met elke tool. Aan het eind is `bun run check` dezelfde poort die CI gebruikt, en is er een korte handmatige lijst die een mens één keer per release doorloopt.

## De kwaliteitspiramide

| Laag | Wat | Waar | Snelheid |
|------|-----|------|----------|
| Unit | Parser, coercie, normalisatie, score, timer, pot, thema's | `bun test` | Seconden |
| Integratie | Sessie, import/export, opslag, thema toepassen, BroadcastChannel, pakketcode | `bun test` + jsdom | Seconden |
| E2E | Demo-avond, test met twee contexten, offline, thema, codepakket, print | Playwright | Minuten |
| Handmatig | Projector, echte telefoons, slechte wifi, donkere kamer, print | Checklist | Per release |

Unit-tests zijn de basis; E2E bewijst de samenhang; de handmatige lijst vangt wat geen browser kan nabootsen.

## Unit-tests

| Onderdeel | Bewijst |
|-----------|---------|
| Parser | Grammar, records, blokken, limieten, fouten met regelnummers |
| Round-trip | Parse → serialiseer → parse is gelijk |
| Coercie | Duur, getal, ja/nee, kleur, lijst, tekstblok |
| Normalisatie | Spaties, case, accenten, leestekens, getallen |
| Testscore | Goed/fout, straf, joker, tijd, tie-break, molregel |
| Timer | Pauze, fasen, verlengen, timestamp-catch-up, 0 |
| Pot | Toevoegen, aftrekken, grens, correctie, historie |
| Rollen (v1.1) | Codevalidatie, sessiebinding, hold-to-reveal-status |
| Thema | Tokens, contrast, validatie, fallback, `thema.css` |
| Pakketcode | `app`-API uit M01, `addTool`, `override`, `css`, foutgrens |
| Serialisatie | Canonieke volgorde, onbekende sleutels bewaren |

Elke v1.0-tool heeft minimaal:

- een test voor het gelukkige pad;
- een test voor een lege/ontbrekende waarde;
- een test voor een ongeldige waarde;
- een test voor een herlaad/hervatting;
- een voorbeeld dat door de linter komt.

## Integratietests

- Een sessie maken, opslaan, herladen en hervatten.
- Een pakket importeren, starten, exporteren en opnieuw importeren.
- Een thema importeren, toepassen, wisselen en verwijderen.
- Een sessie exporteren en op een "ander apparaat" (tweede context) openen.
- Een `.widm-resultaat` importeren: alleen het eigen resultaat van één speler, samengevoegd zonder de host-sessie te overschrijven.
- Opslag die weigert: fallback naar sessionStorage/geheugen met banner.
- Quota overschreden: duidelijke melding, geen dataverlies.
- BroadcastChannel: twee tabs, scherm volgt presentator.
- Onbekende tool in een pakket: unavailable-kaart, rest werkt.
- Een `.widm-pakket` met `code/main.js`: vertrouwensvraag, annuleren, laden, eigen tool, foutgrens.

## Pakketcode en vertrouwen

Dit is een praktische trusttest; hij controleert of de belofte uit [M02](./02-pakketformaat.md) klopt.

| Test | Bewijst |
|------|---------|
| Waarschuwing verschijnt | Een codepakket vraagt **"Dit pakket bevat code. Vertrouw je het?"** vóór uitvoering |
| Annuleren | Er wordt geen code uitgevoerd en het pakket wordt niet actief |
| Laden | `code/main.js` draait en `app.addTool` voegt een tool toe |
| Overschrijven | `app.override('timer', …)` vervangt de timerweergave |
| Foutgrens | Een `throw` in pakketcode stopt alleen dat pakket; de hub blijft werken |
| Twee-fasenload | Een eigen `### <id>` werkt alleen als de code de tool vóór de parse registreert |
| Schema-configuratie | `### mijn-tool` met `Tekst => …` komt aan als `ctx.waarden.Tekst` |
| Verwijderen | Na verwijderen is de code weg en de app terug bij de basis |
| Thema-CSS | `thema.css` wordt na de tokens toegepast |
| Editor-preview | De voorbeeldknop vraagt om vertrouwen voordat code draait |
| Netwerk | Een pakket dat `fetch` doet, werkt alleen met netwerk; de core blijft offline |

Er is geen test die een pakket met opzet tegenhoudt. Dat is bewust: de app sandboxt niet en belooft dat ook niet. De vertrouwensvraag is de grens. Wel testen we dat een fout in een pakket nooit de hele app sloopt.

## E2E-scenario's

Met Playwright, in Chromium, Firefox en WebKit waar mogelijk:

1. **Demo-avond** — hub → demo → spelers → start → timer → code → test → executie → afronden.
2. **Test met twee contexten** — host en speler; antwoorden, voortgang, reveal.
3. **Offline** — service worker actief, netwerk uit, app herlaadt en werkt.
4. **Single-file** — `file://` openen, demo starten, geen netwerkverzoeken in de core.
5. **Thema** — wisselen tussen `basis`, `widm`, `trol-ontwaakt`; reload; persistentie.
6. **Importfout** — kapot pakket, fout met regelnummer, "toch starten".
7. **Codepakket** — importeren, waarschuwing, annuleren, opnieuw laden, eigen tool openen.
8. **Print** — `page.emulateMedia({ media: 'print' })`, controleer dat chrome verdwijnt.
9. **Toetsenbord** — demo volledig zonder muis.
10. **Herstel** — page reload midden in een test; antwoorden blijven.
11. **Noodknop** — zwart scherm, pauze, herstel.

### Netwerkassertie

De core-run controleert dat de app zelf geen onverwachte `fetch`/`XMLHttpRequest` doet. Pakketcode mag netwerk gebruiken; een test met een codepakket sluit die assertie dus uit en controleert in plaats daarvan dat de waarschuwing vóór het verzoek verscheen.

## Toegankelijkheid

Doel: **WCAG 2.2 AA** voor de shell en de kernflows. Dit is een kwaliteitsdoel, geen juridische poort; ernstige blokkades worden altijd gefixt.

| Check | Eis |
|-------|-----|
| Contrast | Tekst 4,5:1; grote tekst/randen 3:1; gemeten per thema |
| Toetsenbord | Alle functies bereikbaar; focus zichtbaar; geen trap |
| Focusbeheer | Na routewissel naar de `h1`; modal vasthoudend |
| Doelgrootte | Minimaal 48×48 px voor primaire acties |
| Beweging | `prefers-reduced-motion`; geen flits boven 3 Hz |
| Semantiek | Landmarks, koppen, `fieldset`/`legend`, echte knoppen |
| Screenreader | NVDA (Windows), VoiceOver (iOS/macOS) handmatig |
| Fouten | Live region, focus naar de fout, tekst + icoon |
| Zoom | 200% zonder horizontale scroll; 320 px |
| Alternatieven | Alt-tekst, ondertitels bij gesproken tekst, kleur niet als enige cue |

Geautomatiseerd: `axe-core` op de hub, lobby, test, timer, code, executie en instellingen. Geen "critical" of "serious" overtreding. Handmatig: één screenreader-run per release, met een vaste checklist. Pakketcode en `thema.css` zijn eigendom van de maker; de app controleert die niet automatisch.

## Browser- en apparaatmatrix

| Categorie | Minimaal |
|-----------|----------|
| Desktop | Chrome/Edge laatste 2, Firefox laatste 2, Safari laatste 2 |
| Mobiel | iOS Safari 16+, Android Chrome laatste 2 |
| Schermen | 320×568, 390×844, 768×1024, 1280×720, 1920×1080 |
| Projector | 1280×720 en 1920×1080, vanaf 3 meter leesbaar |
| Input | Muis, toetsenbord, touch, screenreader |
| Netwerk | Wifi, 4G, vliegtuigmodus, client-isolatie, traag 3G |
| Opslag | Normaal, geblokkeerd, vol, privémodus |

Niet ondersteund: Internet Explorer, browsers zonder ES2022, oude Android WebViews. De app toont een nette "browser te oud"-melding in plaats van een witte pagina.

## Offline- en bestandstests

- [ ] `dist/pq-widm.html` vanaf `file://` in Chrome, Firefox en Safari.
- [ ] Minstens één `dist/offline/<id>/index.html` vanaf `file://`, zonder hub of server.
- [ ] Zelfde bestand vanaf een USB-stick op een schone laptop.
- [ ] Service worker: eerste bezoek, offline herladen, update, oude cache opruimen.
- [ ] `localStorage` geblokkeerd → sessionStorage → geheugen, met banner.
- [ ] Quota vol → exportadvies, geen crash.
- [ ] De core-selftest meldt geen netwerkverzoeken.
- [ ] Thema-assets uit IndexedDB werken offline.
- [ ] Een tweede venster (BroadcastChannel) werkt zonder netwerk.
- [ ] Een codepakket zonder netwerk werkt; een pakket met `fetch` toont een eerlijke fout.

## Prestaties

| Meting | Budget |
|--------|--------|
| Shell (gzip) | ≤ 100 KB |
| Toolchunk (gzip) | ≤ 30 KB |
| Single-file | ≤ 2,5 MB |
| Eerste interactie (mid-range telefoon, 4G) | ≤ 2,5 s |
| CLS | < 0,1 |
| Timerweergave | Geen frame-drop boven 4 Hz tick |
| Import 2 MB pakket | < 100 ms parsen |
| 20 peers | Speelbaar, geen geheugenexplosie |

Meten met de browserprofiler en een echte mid-range telefoon, niet alleen op een snelle laptop. De build rapporteert grootte; `bun run size` is de gate. Pakketcode valt buiten het shellbudget; een groot pakket waarschuwt bij import.

## Privacy

- Geen analytics, geen accounts, geen serveropslag.
- De host bewaart de sessie; spelers bewaren alleen wat ze nodig hebben.
- WebRTC is versleuteld, maar peers zien elkaars IP; dat staat in de uitleg.
- Een codepakket kan meer zien dan de core. De vertrouwensvraag zegt dat expliciet.
- Camera en microfoon werken via een beveiligde context (`https` of `localhost`) (v1.1).

## Betrouwbaarheid en chaos

- Spelleider reloadt midden in een test.
- Speler verliest wifi en komt terug.
- Tab gaat slapen tijdens een timer.
- Klok van het systeem verspringt.
- Twee tabs proberen dezelfde sessie te hosten.
- Een tool gooit een fout; de rest blijft werken.
- Een pakket mist een tool/thema/afbeelding.
- Pakketcode gooit een fout; de hub blijft werken.
- Opslag is vol of geblokkeerd.
- 20 peers joinen tegelijk.
- Een te groot, te snel of onbekend bericht komt binnen.

Elk scenario heeft een verwacht gedrag en een test of een handmatige checklistregel.

## Print

- A4, zwart-wit, 11pt body.
- Draaiboek, codekaarten, hintkaarten, testvel, QR-poster.
- QR scanbaar na printen (test met twee telefoons).
- Geen donkere vlakken die toner vreten.
- Pagina-einden vóór grote blokken; tabellen herhalen koppen.
- Print vanuit Chrome, Firefox en Safari.

## Bugclassificatie

| Ernst | Definitie | Release |
|-------|-----------|---------|
| **Blocker** | Dataverlies, avond onmogelijk | Nooit releasen |
| **Kritiek** | Kernflow kapot, maar workaround | Fix vóór release |
| **Normaal** | Vervelend, geen dataverlies | Volgende minor |
| **Klein** | Cosmetisch/edge case | Backlog |

Een bugfix krijgt een regressietest. Een test die alleen het gelukkige pad dekt, is geen regressietest.

## Releasegate

Een release mag pas als:

- [ ] `bun run check` groen is.
- [ ] De E2E-demo en de twee-contextentest groen zijn.
- [ ] De handmatige projectortest is gedaan.
- [ ] De offline- en `file://`-test is gedaan.
- [ ] De toegankelijkheidscheck (axe + één screenreader) is gedaan.
- [ ] De codepakket-test (waarschuwing, annuleren, laden, foutgrens) groen is.
- [ ] De printcheck is gedaan.
- [ ] De docs-linkcheck en voorbeeldcheck groen zijn.
- [ ] De changelog en versie kloppen.
- [ ] De single-file build op een schone machine is getest.
- [ ] Er is een backup/rollback van de vorige release.

## Acceptatiecriteria

- [ ] De quality gate is gedocumenteerd en draait in CI.
- [ ] Elke v1.0-tool heeft unit-, integratie- en minimaal één E2E-pad. M12 krijgt die in zijn eigen release.
- [ ] De demo-avond is volledig geautomatiseerd.
- [ ] De browser- en apparaatmatrix is minstens één keer handmatig doorlopen.
- [ ] WCAG AA is gehaald voor de kernflows; afwijkingen zijn gedocumenteerd.
- [ ] Offline, `file://`, geblokkeerde opslag en quota zijn getest.
- [ ] De vertrouwensvraag, het annuleren, het laden en de foutgrens van pakketcode zijn getest.
- [ ] De chaos-scenario's hebben een verwacht gedrag en een test.
- [ ] Print is op A4 en in zwart-wit gecontroleerd.
- [ ] De releasegate staat in `docs/release.md` en wordt bij elke release afgevinkt.

## Risico's

| Risico | Gevolg | Maatregel |
|--------|--------|-----------|
| Tests dekken alleen het gelukkige pad | Bugs op de avond | Randgevallen verplicht per tool |
| E2E is traag/flaky | Gate wordt genegeerd | Kleine set, stabiele selectors, retries alleen voor netwerk |
| Toegankelijkheid blijft "later" | Onbruikbaar voor een deel | Axe in CI + handmatige check per release |
| Alleen op een snelle laptop getest | Traag op een oude telefoon | Budgetten en echte apparaattest |
| Print vergeten | Spelleider heeft geen backup | Print in de Definition of Done |
| Pakketcode maakt iets stuk | Frustratie of dataverlies | Duidelijke waarschuwing, foutgrens, makkelijk verwijderen |

## Open beslissingen

| Vraag | Default |
|-------|---------|
| E2E-browsers | Chromium + WebKit; Firefox handmatig |
| Axe-drempel | Geen critical/serious |
| Screenreader | NVDA + VoiceOver |
| Performancebudget | Zoals in M01 |
| Releasecadans | Per milestone, daarna per minor |

## Relaties

- [M24 — Laatste acceptatie](./24-laatste-acceptatie.md): de netwerk- en
  schermlezercontrole op echte apparaten, als laatste stap na de release.
- [M01 — Architectuur](./01-architectuur.md): de gate, de budgetten en de package-runtime.
- [M02 — Pakketformaat](./02-pakketformaat.md): de bestandsvorm en de vertrouwensvraag; de code-API staat in [M01](./01-architectuur.md#pakketcode).
- [M06 — Test](./06-test.md) t/m [M11 — Portofoon](./11-portofoon.md), [M13 — Mol en rollen](./13-mol-rollen.md) en [M14 — Spelleider](./14-spelleider.md): de te testen v1.0-flows. M12 krijgt zijn tests bij zijn eigen release.
- [M16 — Documentatie](./16-documentatie.md): link- en voorbeeldchecks.
- [M18 — Hosting](./18-hosting.md): CI en deployment.
