# M00 · Fundament en beslissingen

[← Roadmap](../../ROADMAP.md) · [Volgende: architectuur →](./01-architectuur.md)

> **Status:** Te doen · **Fase:** A — Fundament · **Release:** v0.1
> **Afhankelijk van:** niets · **Kan starten:** nu

## Doel

Deze milestone legt de keuzes vast die bijna elke latere beslissing beïnvloeden: wat het systeem wel en niet is, voor wie het bedoeld is, onder welke licentie het vrijkomt en hoe het repository eruitziet. Daarna wordt er niet meer over getwijfeld; een latere wijziging kost een korte notitie en, als ze groot is, een ADR.

Het resultaat is een kort beslissingsdocument (ADR-0001) plus een repository die klaar is om gevuld te worden.

## Wie het systeem gebruikt

| Persoon | Situatie | Wat die nodig heeft |
|---------|----------|---------------------|
| **Tiamo** (spelleider) | Organiseert vaker een molavond, maakt feestpakketten | Snelheid, volledige controle, eigen thema's, geen afhankelijkheid van zijn server |
| **De eerste-keer-organisator** | Heeft één avond, weinig tijd, geen techniek | Een pakket kiezen, bestand openen, klaar; duidelijke uitleg en een testknop |
| **De opdrachtmaker** | Bedenkt eigen opdrachten, codes, verhalen | Een leesbaar tekstbestand, voorbeelden, directe preview; code alleen als hij verder wil |
| **De bouwer** | Wil een tool, thema of vertaling toevoegen | Een klein contract, heldere docs, tests en een lokale dev-server |

Alle vier moeten hetzelfde bestand kunnen openen zonder account of installatie. Dat is de belangrijkste ontwerpbeperking van het hele project.

## Beslissingen

| Onderwerp | Beslissing | Waarom |
|-----------|------------|--------|
| **Werknaam** | `pq-widm`, in de UI **PQ WIDM** | Sluit aan op de mapnaam en de Pandaqi-familie; een publieke merknaam wordt in deze milestone gekozen en in één `BRAND`-constante vastgelegd |
| **Publieke naam** | Default: PQ WIDM. Shortlist: *Molavond*, *De Mol Avond*, *PQ WIDM* | "WIDM" is een merk van AVROTROS/NPO; de definitieve naam moet vrij zijn van de indruk dat dit een officieel product is |
| **Doelgroep** | Nederlandse en Vlaamse feestorganisatoren, 4–20 spelers | Klein genoeg voor een woonkamer, groot genoeg voor een vereniging; grotere groepen zijn een latere uitbreiding |
| **Vorm** | Statische webapp, offline-first, **geen backend** | Iedereen heeft een browser; een server is een kostenpost, storing en privacyrisico |
| **Stack** | TypeScript + Svelte 5 + Bun | Zelfde bewezen basis als PQ Game Buddy; kleine runtime, één taal voor build en tests; detail in [M01](./01-architectuur.md) |
| **Invoer** | Eén tekstbestand per feest (`.widm`) | Leesbaar, deelbaar, diffbaar, te bewerken in Notepad; de kernbelofte uit `docs.md` |
| **Thema's** | `widm` en `trol-ontwaakt` ingebouwd, plus neutraal `basis` | De twee meest gebruikte stijlen zijn direct bruikbaar; `basis` vangt ontbrekende assets en contrastproblemen op |
| **Talen** | UI en documentatie Nederlands; code en bestandsnamen Engels | De doelgroep is Nederlandstalig; meertaligheid is geen v1-scope, maar alle copy staat wel in één bestand |
| **Licentie** | Code MIT; documentatie en voorbeeldpakketten CC BY-SA 4.0 | Zo vrij mogelijk, met naamsvermelding voor tekst en voorbeelden |
| **Releasepunten** | v0.1 fundament, v0.5 eerste avond, v1.0 publiek, v1.1 uitbreiding | Maakt vroeg testen mogelijk zonder de latere kwaliteit te beloven |
| **Hosting** | Cloudflare Pages op een eigen subdomein, plus een losstaand HTML-bestand | Gratis, statisch, eigen domein; het losse bestand is de echte offline-belofte |
| **Business** | De engine is gratis; er is geen betaalde digitale module | Iedereen moet een avond kunnen draaien zonder account of aankoop. De Trol-PDF's zijn los printmateriaal, geen softwareproduct |

### Naam en merk

De map heet `pq-widm`; de kans is groot dat die naam blijft. Toch is een korte merkcheck nodig voordat er een logo, domein of pakketnaam op staat:

1. Kies een publieke naam die geen merk van AVROTROS, NPO, Woestijnvis of een tv-formaat nabootst.
2. Gebruik "Wie is de Mol?" alleen beschrijvend ("voor een Wie is de Mol?-achtige avond"), niet als productnaam of logo.
3. Zet in de README, de site-footer en de documentatie: *"Niet verbonden aan AVROTROS, NPO of het televisieprogramma. Alle namen en beelden zijn van de makers."*
4. Leg de naam vast in `BRAND.name`; schermtitels, manifest, docs en exports lezen die constante, zodat een latere wijziging één commit is.

## Productprincipes

Deze principes zijn de meetlat voor elke latere discussie.

1. **Offline is de standaard.** De app opent zonder netwerk, doet geen verzoekjes en verliest niets als de wifi wegvalt. Online functies zijn een bonus, nooit een voorwaarde.
2. **Eén bestand, één avond.** Een organisator kan alles wat die nodig heeft in één leesbaar tekstbestand bewaren, mailen of op een USB-stick zetten.
3. **De spelleider houdt de regie.** Tools ondersteunen de presentator; ze nemen de avond niet over. Elke automatische actie heeft een handmatige uitweg.
4. **Geen accounts, geen server, geen tracking.** Geen e-mailadres, geen cloudopslag, geen analytics. Wat op het apparaat staat, blijft op het apparaat.
5. **Groot voor de projector, klein voor de telefoon.** Alles moet leesbaar zijn vanaf drie meter én te bedienen met één duim in een donkere kamer.
6. **Faalt zacht, nooit stil.** Een onbekende sleutel, een dode verbinding of een ontbrekend thema levert een uitleg en een werkende rest op — nooit een blanco scherm of dataverlies.
7. **Gratis en deelbaar.** De motor, het formaat, de voorbeelden en de thema's zijn vrij te gebruiken. Een maker mag eigen pakketten delen; de Trol-PDF's blijven los printmateriaal.

## Scope

### v1.0

- Hub met pakketten, sessies en alle kerntools.
- Test, schermen, executie, timer, code en portofoon.
- Draaiboek, pot, scorebord, geluidsbord en noodknop.
- Twee standaardthema's plus een neutrale fallback.
- `.widm`-pakketten, `.widmpakket` met eigen code, thema-import/export, sessie-export/import.
- Offline HTML-bestand, losse offline toolpagina's (`dist/offline/<id>/`), PWA en gehoste versie.
- Documentatie, voorbeeldpakketten en een kwaliteitsgate.

### v1.1

- Hoofdkwartier (camera/audio).
- Rolcheck, molpost, hints en geheime opdrachten.
- Extra thema's, geluiden en pakketten.

### Buiten scope

- Accounts, cloudopslag, betalingen en abonnementen.
- Officiële WIDM-logo's, tunes, beelden of regelteksten.
- Native apps; de PWA is de app.
- Meertaligheid in v1.0.
- Echte beveiliging tegen een technische valsspeler; pakketten mogen code uitvoeren en de spelleider vertrouwt zijn makers. Zie [M17](./17-kwaliteit.md).
- Live videostreaming in v1.0 (wel in v1.1, experimenteel).

## Juridisch en ethisch

Dit is geen juridisch advies, maar een lijst die vóór de eerste publieke release afgevinkt moet worden.

| Risico | Maatregel |
|--------|-----------|
| **Merk "Wie is de Mol?"** | Eigen productnaam, beschrijvende verwijzing, duidelijke disclaimer, geen logo of tune |
| **Programmaformaat** | Spelmechanieken zijn geen auteursrecht; gebruik geen programmateksten, kandidatennamen of officiële beelden |
| **Thema-assets** | De twee thema's worden meegeleverd zoals ze in de repository staan. Noteer de herkomst in `LICENTIES.md`; gebruik bij twijfel een OFL-fallback voor een font |
| **Foto's en texturen** | Eigen werk of werk met toestemming; herkomst vastleggen in `LICENTIES.md` |
| **Camera en opnames (v1.1)** | Zichtbare indicator, expliciete toestemming, alleen lokaal, geen upload, waarschuwing voor minderjarigen en Nederlandse/Belgische privacyregels |
| **Spelersnamen in exports** | Exports bevatten persoonsgegevens; de UI waarschuwt en de docs leggen uit hoe je ze verwijdert |

### De Trol Ontwaakt

"De Trol Ontwaakt" is een bestaand printpakket: PDF's die de organisator zelf print. Het is **geen digitaal pakket** en er is geen import-, koop- of activeringsflow in de app.

De app levert het thema `trol-ontwaakt` met kleuren, typografie en texturen. De PDF's blijven buiten de app. Wie het printpakket heeft, gebruikt de app als hulpmiddel en het thema als styling; er hoeft niets te worden geïmporteerd.

## Repository-inrichting

De bestaande mappen blijven voorlopig staan. Nieuwe code komt in deze structuur; verplaatsen gebeurt in de milestone die het onderdeel echt nodig heeft.

```text
pq-widm/
├─ ROADMAP.md
├─ README.md
├─ LICENTIE.md
├─ LICENTIES.md              # herkomst van fonts, beelden en geluiden
├─ docs/
│  ├─ roadmap/               # deze bestanden
│  ├─ handleiding/           # M16
│  ├─ formaten/              # M02, M03
│  ├─ tools/                 # M16, gegenereerd uit schema's
│  └─ adr/                   # beslissingen met gevolgen
├─ src/
│  ├─ app/                   # shell, routes, hub
│  ├─ core/                  # parser, opslag, ticker, audio, verbindingen
│  └─ tools/                 # één map per tool
├─ themas/
│  ├─ basis/
│  ├─ widm/
│  └─ trol-ontwaakt/
├─ pakketten/
│  ├─ demo/
│  └─ klassiek/
├─ assets/bron/              # originele, niet-geoptimaliseerde bestanden
├─ public/
├─ scripts/
├─ tests/
├─ website-old/              # inspiratie; later archief
├─ widm-theme/               # bronmateriaal; later opgeschoond
└─ trol-ontwaakt-theme/      # bronmateriaal; later opgeschoond
```

### Wat waar hoort

- **`src/core/`** weet niets van individuele tools. Geen imports uit `src/tools/`.
- **`src/tools/<id>/`** bevat alles van één tool: metadata, schema, logica, view, voorbeeld. Tools importeren elkaar niet.
- **`themas/`** bevat tokens, optionele `thema.css`, fonts en beelden; geen JavaScript.
- **`pakketten/`** bevat tekst, voorbeelden, assets en optioneel `code/`; geen geheimen.
- **`assets/bron/`** wordt nooit meegebouwd. Geoptimaliseerde kopieën staan in `public/` of `themas/`.

## Werkafspraken

1. **Werk in kleine stappen.** Een milestone per keer; een idee dat erbuiten valt wordt een backlog-item.
2. **Grote keuzes krijgen een korte notitie.** Formaat, opslag en stack staan na M01 vast; een latere wijziging bespreek je eerst.
3. **Documentatie hoort bij de code.** Een tool zonder referentie en voorbeeld is niet af.
4. **Geen secrets in de repo.** Geen API-keys, geen analytics, geen externe accounts.
5. **De core doet geen netwerkverzoeken.** Pakketcode mag dat wel; de core-selftest bewijst de offline basis. Zie [M17](./17-kwaliteit.md).
6. **Klein en leesbaar blijven.** Houd de eerste lading klein en meet als een tool groeit; de budgetten zijn een richtlijn, geen bureaucratie.
7. **Niemand hoeft te kunnen programmeren om een avond te draaien.** Als een functie alleen via code te bereiken is, is de UX nog niet af.

## Definition of Done

Deze lijst geldt voor **elke** milestone. Een milestone is pas klaar als alle punten aantoonbaar kloppen.

- [ ] `bun run check` is groen: generatie, typecheck, tests, template-lint, site-, single-file- en toolbuild, en groottebudget.
- [ ] De nieuwe functie werkt in de gehoste build **en** in `dist/pq-widm.html` vanaf `file://`. Netwerkgebonden onderdelen (M12) en pakketcode zijn de uitzonderingen: M12 werkt via HTTPS of `localhost`, pakketcode mag na de vertrouwensvraag netwerk gebruiken. Beide krijgen in het losse bestand een expliciete uitleg.
- [ ] De core werkt met het netwerk uit (vliegtuigmodus) en doet geen onverwachte verzoeken. Pakketcode is een bewuste uitzondering: die mag netwerk gebruiken na de vertrouwensvraag.
- [ ] Bruikbaar op 320 px breed, op 200% zoom en op een projector van 1280×720 en 1920×1080.
- [ ] Getest met `basis`, `widm` en `trol-ontwaakt`; geen hardgecodeerde kleuren of fonts.
- [ ] Volledig met toetsenbord te bedienen; focus zichtbaar; schermlezer leest de belangrijkste status.
- [ ] Een koude herstart, een refresh en een gesloten tab verliezen geen ingevulde gegevens.
- [ ] Import → bewerken → export → opnieuw importeren levert hetzelfde resultaat.
- [ ] Minstens één voorbeeldbestand en één documentatiepagina zijn bijgewerkt.
- [ ] Er is een test die de belangrijkste randgevallen afdekt, niet alleen het gelukkige pad.

## Acceptatiecriteria

- [ ] ADR-0001 (naam, scope, licenties, doelgroep) is geschreven en goedgekeurd.
- [ ] De repository heeft een README, een licentiebestand en een `LICENTIES.md` met de herkomst van alle bestaande assets.
- [ ] De definitieve publieke naam of de definitieve werknaam staat in `BRAND.name`.
- [ ] De mapstructuur hierboven is aangemaakt of bewust uitgesteld met een notitie per map.
- [ ] De openstaande `@TODO`'s uit `docs.md` zijn toegewezen aan een milestone (zie hieronder).
- [ ] De ethische en juridische lijst is doorgenomen; open punten staan in deze checklist en worden niet stil vergeten.

### `docs.md` → milestone

| Onderdeel uit `docs.md` | Waar het terechtkomt |
|-------------------------|----------------------|
| Algemene syntax en tekstbestanden | [M02](./02-pakketformaat.md) |
| Tool Test | [M06](./06-test.md) |
| Tool Scherm / schermen | [M07](./07-schermen.md) |
| Tool Timer | [M09](./09-timer.md) |
| Tool Code | [M10](./10-code.md) |
| Tool Hoofdkwartier | [M12](./12-hoofdkwartier.md) |
| Tool Portofoon | [M11](./11-portofoon.md) |
| Opmerkingen over valsspelen | [M05](./05-verbindingen.md) |
| Online functionaliteit en Trystero | [M05](./05-verbindingen.md) |
| Smartphones en zelf hosten | [M18](./18-hosting.md) |
| "Ben ik de mol?", gesprek met de mol, geluid/beeld | [M13](./13-mol-rollen.md) en [M12](./12-hoofdkwartier.md) |
| Losse tools, combinaties en "slideshow"-idee | [M07](./07-schermen.md) en [M14](./14-spelleider.md) |

## Bronmateriaal

- `docs.md` — de oorspronkelijke visie, toolwensen en open vragen. Wordt in [M16](./16-documentatie.md) opgesplitst in echte documentatie.
- `widm-theme/` — donkere green-screen-achtergrond, papiertextuur, Xband Rough, OCR-A Extended en Recursive.
- `trol-ontwaakt-theme/` — HVD Poster, Recursive, grunge- en plague-texturen voor "De Trol Ontwaakt".
- `website-old/` — het Hugo-voorbeeld met de code-invoer (`room-lock.ts`); inspiratie voor [M10](./10-code.md), geen compatibiliteitsdoel.
- [PQ Game Buddy](https://buddy.pandaqi.com) — bewezen voorbeeld van dezelfde maker: één statische app, één offline HTML-bestand, templates en thema's als tekstbestanden. De architectuur in [M01](./01-architectuur.md) leunt bewust op dezelfde principes.

## Risico's

| Risico | Kans | Gevolg | Maatregel |
|--------|------|--------|-----------|
| Scope groeit naar een platform | Hoog | Nooit af, onderhoud valt stil | Releasekolom, non-goals, één milestone per keer |
| Pakketcode doet iets onverwachts | Middel | Frustratie of dataverlies | Duidelijke vertrouwensvraag, foutgrens per pakket, makkelijk verwijderen |
| Fontlicentie staat herdistributie niet toe | Laag | Een font moet worden vervangen | OFL-fallback; de theme-ID en layouts blijven werken |
| Merkclaim door "WIDM" in de naam | Middel | Naamsverandering of klacht | Eigen naam, disclaimer, alleen beschrijvend gebruik |
| Solo-onderhoud | Hoog | Bugs blijven liggen | Kleine modules, gegenereerde docs, tests, geen onnodige dependencies |
| `file://`-beperkingen breken de offline belofte | Middel | Het losse bestand werkt niet | Single-file build early testen; geen externe modules, fonts of images |
| Dataverlies op een feestavond | Laag | Onherstelbare schade aan de avond | Autosave, undo, export, "laatste sessie herstellen" |

## Open beslissingen

| Vraag | Default als niemand beslist |
|-------|----------------------------|
| Publieke naam | PQ WIDM |
| Subdomein | `widm.pandaqi.com`, configureerbaar via één constante |
| Licentie | MIT voor code, CC BY-SA 4.0 voor docs en voorbeeldpakketten |
| Trol-PDF's in de app? | Nee; alleen het thema, de PDF's blijven printmateriaal |
| Minimale schermbreedte | 320 px |
| Aantal spelers | 4–20 in v1.0; meer is een latere uitbreiding |
| Meertaligheid | Niet in v1.0; copy wel centraliseren |

## Relaties

- [M01 — Architectuur en skelet](./01-architectuur.md): zet deze beslissingen om in code.
- [M17 — Kwaliteit](./17-kwaliteit.md): de volledige test- en toegankelijkheidslat.
- [M18 — Hosting](./18-hosting.md): de publicatie en releases; de juridische checklist staat in dit M00-bestand.
- [M19 — Community en lancering](./19-community-en-lancering.md): licenties, bijdragen en onderhoud.
