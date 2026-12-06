# M16 · Documentatie en onboarding

[← Pakketten](./15-pakketten.md) · [Roadmap](./index.md) · [Volgende: kwaliteit →](./17-kwaliteit.md)

> **Status:** Te doen · **Fase:** D — Inhoud en kwaliteit · **Release:** v1.0
> **Afhankelijk van:** [M02](./02-pakketformaat.md), [M15](./15-pakketten.md) · **Kan starten:** na M02

## Doel

Documentatie is geen bijlage; het is het verschil tussen "een verzameling tools" en "iets dat een feest organiseert". Deze milestone werkt de visie uit `docs.md` uit tot echte documentatie, schrijft een snelstart die werkt zonder technische kennis, genereert de toolreferentie uit de schema's en zorgt dat elke foutboodschap een antwoord heeft. Voor makers komt er een aparte handleiding voor pakketcode.

Na M16 kan een eerste-keer-organisator de site openen, een pakket kiezen en een avond draaien zonder iets anders te lezen dan de snelstart. Een maker kan een eigen pakket schrijven met de formaatpagina en de voorbeelden. Een ontwikkelaar kan een tool toevoegen met de architectuurpagina.

## Drie lezers, drie routes

| Lezer | Wil | Start |
|-------|-----|-------|
| **Speler/organisator** | Vanavond spelen | `docs/snelstart.md` |
| **Maker** | Eigen opdrachten en pakketten | `docs/handleiding/pakket-schrijven.md` |
| **Bouwer** | Een tool, thema of vertaling toevoegen | `docs/architectuur.md` |

De homepage van de docs kiest niet één route, maar toont drie duidelijke kaarten. Geen enkele route begint met "kloon de repository".

## Structuur

```text
docs/
├─ README.md                     # startpunt, drie routes
├─ snelstart.md                  # 5 minuten naar een draaiende demo
├─ visie.md                      # het waarom, uit docs.md
├─ handleiding/
│  ├─ avond-voorbereiden.md
│  ├─ pakket-schrijven.md
│  ├─ pakketcode.md
│  ├─ thema-maken.md
│  ├─ hosten.md
│  ├─ noodoplossingen.md
│  └─ faq.md
├─ tools/
│  ├─ test.md                    # gegenereerd uit schema + handmatige uitleg
│  ├─ timer.md
│  ├─ schermen.md
│  ├─ executie.md
│  ├─ code.md
│  ├─ portofoon.md
│  ├─ hoofdkwartier.md
│  ├─ mol.md
│  └─ spelleider.md
├─ formaten/
│  ├─ widm.md
│  ├─ thema.md
│  ├─ pakketcode.md
│  └─ sessie.md
├─ architectuur.md
├─ verbindingen.md
├─ pakketten.md
├─ release.md
├─ adr/
│  ├─ 0001-naam-en-scope.md
│  ├─ 0002-stack.md
│  ├─ 0003-buildmodi.md
│  └─ 0004-opslag.md
├─ cheatsheet.md                 # printbare A4
└─ roadmap/                      # deze bestanden
```

`docs.md` in de root blijft bestaan als korte verwijzing naar `docs/README.md`; de inhoud verhuist naar `docs/visie.md` en de handleiding. Er is geen oude documentatie om te onderhouden; `docs.md` is de bronvisie.

## Snelstart

De snelstart is maximaal één scherm en vijf stappen:

1. **Download** de zip of open de gehoste link.
2. **Open** `pq-widm.html` (of de gehoste link) in een browser.
3. **Kies** "Probeer de demo".
4. **Vul** je spelersnamen in en wijs een mol aan.
5. **Start** de avond; de demo leidt je door de eerste opdracht.

Daarna: "Wil je je eigen avond? Lees de handleiding **Een pakket schrijven** (`docs/handleiding/pakket-schrijven.md`)."

Geen installatie, geen account, geen terminal. Als de gebruiker een eigen `.widm-pakket` heeft: "Sleep het in het venster; bevat het code, dan vraagt de app eerst of je het vertrouwt."

## Handleidingen

### Avond voorbereiden

- Een pakket kiezen of maken.
- Spelers en mol invoeren.
- Thema kiezen en testen op de projector.
- De lobby openen, QR printen, telefoons testen.
- Een backup maken (sessie exporteren).
- Een noodplan: geen wifi, geen stroom, geen geluid.

### Pakket schrijven

- De grammar in gewone taal, met een volledig voorbeeld.
- Van simpel naar gevorderd: één timer → één code → een test → een hele avond.
- Veelvoorkomende fouten en de bijbehorende foutmelding.
- "Kopieer dit fragment" voor elke tool.
- Een checklist vóór de avond.
- Doorverwijzing naar `docs/formaten/widm.md` voor de volledige referentie.
- Een aparte pagina `docs/handleiding/pakketcode.md` met de `app`-API, voorbeelden van een eigen tool, een eigen scherm en `thema.css`.
- De vertrouwensvraag letterlijk uitleggen: waarom die verschijnt en wat "Laad pakket" betekent.

### Thema maken

- De tokens en wat ze doen.
- Een thema baseren op een bestaand thema.
- Fonts en afbeeldingen toevoegen.
- Contrast meten.
- Exporteren als `.widm-thema`.
- Optionele `thema.css` voor volledige controle, met de waarschuwing dat contrastgaranties dan vervallen.
- Licenties en toestemming.

### Hosten

- Cloudflare Pages in stappen (M18).
- Eigen subdomein.
- Wat je niet moet hosten (andermans pakketten of assets zonder toestemming).
- Offline versus online: wanneer je welke versie gebruikt.

### Noodoplossingen

Een tabel met symptoom → oorzaak → oplossing:

| Symptoom | Waarschijnlijke oorzaak | Oplossing |
|----------|-------------------------|-----------|
| Zwart scherm op de projector | Popup geblokkeerd of verkeerde tab | "Open projectiescherm" opnieuw; nieuwe tab |
| Geen geluid | Audio nog niet ontgrendeld | Eerst in de lobby klikken; "Geluid testen" |
| Spelers kunnen niet joinen | Verkeerde wifi of client-isolatie | Zelfde netwerk; hotspot; bestandsfallback |
| Timer stopt in slaapstand | Browser bevriest de tab | Wakelock, scherm open, externe klok |
| "Opslag vol" | Te veel thema's of sessies | Exporteren en oude sessies verwijderen |
| Font ziet er anders uit | Thema-font niet geïnstalleerd/geïmporteerd | Themabestand opnieuw importeren; fallback |
| Importfout regel 12 | Verkeerde sleutel of ontbrekende `=>` | Lees de hint; vergelijk met het voorbeeld |
| QR scant niet | Te klein/te veel contrast | Groter printen; link typen |
| Mobiel toetsenbord bedekt de knop | Viewport/zoom | Scrollen; 200% zoom; andere browser |
| Bestand opent niet vanaf `file://` | Externe module of font | Gebruik de single-file build |

### FAQ

- Is het gratis? Ja, de engine en de meegeleverde pakketten. De Trol-PDF's zijn los printmateriaal.
- Heb ik internet nodig? Nee, behalve voor live multi-device; zelfs dan is er een fallback.
- Is dit officieel Wie is de Mol? Nee; fan-made, niet verbonden aan AVROTROS/NPO.
- Kan ik het op mijn telefoon gebruiken? Ja, als gehoste PWA of via de browser.
- Kan ik mijn eigen thema maken? Ja, met een `.widm-thema`, inclusief optionele `thema.css`.
- Kan ik code aan een pakket toevoegen? Ja, met `code/main.js` in een `.widm-pakket`; de app vraagt eerst of je het vertrouwt.
- Kan ik een pakket verkopen? Ja, als je de rechten hebt; de engine is MIT en de Trol-PDF's blijven apart.
- Waar wordt mijn data opgeslagen? In je browser; niets gaat naar een server.
- Kan ik het op een usb-stick zetten? Ja, met de single-file build.
- Wat als mijn laptop crasht? De sessie staat lokaal; exporteer vooraf een backup.

## Toolreferentie

De referentie wordt **gegenereerd** uit de schema's van M02, met per tool:

- een korte beschrijving en een voorbeeld;
- een tabel met alle sleutels, types en defaults;
- de recordvormen (`Vraag`, `Scherm`, `Slot`, …);
- minimaal één volledig voorbeeld;
- een "doet het niet?"-sectie;
- links naar verwante tools.

Handmatige uitleg staat in een apart bestand naast de gegenereerde tabel, zodat de generator nooit iemands tekst overschrijft. De build faalt als een tool geen referentie of voorbeeld heeft.

## Screenshots en voorbeelden

- Screenshots komen uit de echte demo, niet uit een mockup.
- Elke afbeelding heeft een alt-tekst en een bijschrift.
- Geen persoonlijke namen of echte spelersgegevens in screenshots.
- Een korte GIF of video is optioneel; de tekst moet zonder beeld werken.
- Bestandsnamen zijn beschrijvend (`test-vraag-mobiel.webp`), niet `image1.png`.

## Printbare cheatsheet

Eén A4 met:

- de vijf blokken (`# Pakket`, `# Speler`, `# Mol`, `# Opdracht`, `# Tool`);
- de basisregel `Sleutel => Waarde`;
- lijsten met `|`, tekstblokken met `>`;
- de belangrijkste sneltoetsen;
- een QR naar de online docs;
- "als iets niet werkt: lees de regel en de hint".

De cheatsheet wordt met dezelfde printstijl als het draaiboek gemaakt en in zwart-wit getest.

## Kwaliteit van de docs

- **Linkcheck:** elke relatieve link en elk anker bestaat; de build faalt op een dode link.
- **Voorbeeldcheck:** elk codeblok met `# Pakket` wordt geparseerd en gelint.
- **Schemadekking:** elke tool heeft een referentiepagina en een voorbeeld.
- **Versiecheck:** de docs noemen de app-versie en de formaatversie.
- **Taal:** Nederlands, "je", korte zinnen, geen jargon zonder uitleg.
- **Toegankelijkheid:** koppen hiërarchisch, alt-teksten, contrast, geen PDF-only inhoud.
- **Zoeken:** eenvoudige client-side zoekindex over koppen en sleutels; geen server.

## `docs.md` opruimen

`docs.md` bevat veel waardevols en veel `@TODO`. De omzetting:

1. De visie en het waarom → `docs/visie.md`.
2. De gebruikersuitleg → `docs/handleiding/`.
3. De toolkeys → de schema's en `docs/tools/`.
4. De open vragen → de relevante milestone of een backlog-item.
5. De aannames die niet meer passen (bijv. "elke tool is een losse pagina") → herschrijven naar de huidige architectuur.
6. `docs.md` wordt een stub met "De documentatie is verhuisd naar docs/README.md".

Geen enkele `@TODO` verdwijnt zonder eigenaar. Wat niet in v1.0 past, staat in M19 of de backlog.

## Overgenomen uit M02

- [ ] **Schema-gegenereerde toolreferentie.** Acceptatie: elke tool verwijst naar zijn schema in `src/core/widm/schemas.ts`; type, default, verplichting en een voorbeeld staan in de referentie; de dekkingstest faalt bij een veld zonder documentatie.

## Acceptatiecriteria

- [ ] De snelstart brengt een nieuwe gebruiker in vijf stappen naar een draaiende demo.
- [ ] `docs.md` is opgesplitst; de stub linkt naar de nieuwe startpagina.
- [ ] Elke tool heeft een gegenereerde referentie en een voorbeeld.
- [ ] De formaatpagina dekt alle blokken, sleutels en fouten.
- [ ] De noodoplossingentabel dekt de tien meest voorkomende problemen.
- [ ] De FAQ beantwoordt licentie, privacy, offline en "is dit officieel WIDM?".
- [ ] De cheatsheet is A4, zwart-wit en bevat een werkende QR.
- [ ] De linkcheck, voorbeeldcheck en schemadekking zijn groen in CI.
- [ ] Screenshots komen uit de echte app en hebben alt-tekst.
- [ ] De docs zijn volledig met het toetsenbord en op 320 px te lezen.
- [ ] Er is een changelog die de gebruikersversie en formaatversie noemt.

## Risico's

| Risico | Gevolg | Maatregel |
|--------|--------|-----------|
| Docs lopen achter op de code | Verkeerde instructies | Genereren uit schema's; docs in de Definition of Done |
| Te veel tekst | Niemand leest het | Drie routes, snelstart, cheatsheet |
| Dode links | Frustratie | Linkcheck in CI |
| Voorbeelden zijn ongeldig | Importfouten | Codeblokken linten |
| Screenshots verouderen | Verwarring | Alleen echte demo; bijwerken per release |
| Taal te technisch | Doelgroep haakt af | "je", korte zinnen, woordenlijst |

## Open beslissingen

| Vraag | Default |
|-------|---------|
| Docsgenerator | Eigen script uit schema's |
| Zoeken | Client-side index |
| Meertalige docs | Nee in v1.0 |
| Video | Optioneel, niet vereist |
| `docs.md` | Stub + archief in git |

## Relaties

- [M02 — Pakketformaat](./02-pakketformaat.md): de bron voor de formatpagina.
- [M15 — Pakketten](./15-pakketten.md): de leesmij en voorbeelden.
- [M17 — Kwaliteit](./17-kwaliteit.md): link-, voorbeeld- en toegankelijkheidschecks.
- [M19 — Community](./19-community-en-lancering.md): bijdragen aan docs.
