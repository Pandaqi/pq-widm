# M19 · Community en lancering

[← Hosting](./18-hosting.md) · [Roadmap](./index.md) · [Volgende: laatste acceptatie →](./24-laatste-acceptatie.md)

> **Status:** Klaar · **Fase:** F — Uitgave · **Release:** v1.0
> **Afhankelijk van:** [M18](./18-hosting.md)

## Doel

Het systeem overhandigen aan de mensen voor wie het bedoeld is: organisatoren die
een avond willen draaien, makers die een pakket willen bouwen, en ontwikkelaars
die een tool of thema willen toevoegen. Deze milestone regelt de licenties, een
korte bijdragepagina, de launch en het onderhoud daarna.

De tekst, de licenties en de bijdrageafspraken zijn klaar. De drie testavonden,
het bevestigen van de open fontlicenties en de echte aankondiging staan in
[M25](./25-menselijke-acceptatie.md).

## Licenties

| Onderdeel | Licentie | Reden |
|-----------|----------|-------|
| Code (engine, tools, scripts) | **MIT** | Maximaal hergebruik, minimale juridische wrijving |
| Documentatie | **CC BY-SA 4.0** | Delen en verbeteren met naamsvermelding |
| Demo- en klassieke pakketten | **CC BY-SA 4.0** | Vrij te spelen, aan te passen en te delen |
| Ingebouwde thema's: code | MIT | Past bij de engine |
| Ingebouwde thema's: fonts en beelden | Zoals in de repository | Herkomst in `LICENTIES.md` |
| Trol-PDF's | Alle rechten voorbehouden | Printmateriaal, blijft buiten de repo |
| Communitypakketten | CC BY-SA 4.0, tenzij anders vermeld | Duidelijk en compatibel |

Wat er ligt:

- `LICENSE` met MIT.
- `LICENTIES.md` met de herkomst van elk font, beeld en geluid, een statuslijst
  bovenaan en een actie per open bestand.
- `scripts/controleer-licenties.ts` controleert dat elk themabestand in
  `LICENTIES.md` staat. Het commando is `bun run licenties:controleer`.
- De app toont **Over dit project** in de instellingen, met de licenties, de
  disclaimer en links naar de bron.
- De README heeft een licentieheader en de disclaimer.

De drie open fontlicenties en de vingerafdruk-textuur moet de auteur bevestigen.
Dat staat als afvinklijst in [M25](./25-menselijke-acceptatie.md).

## Merk en disclaimer

De README, de site, de documentatie en **Over dit project** bevatten:

> *PQ WIDM is een gratis, open source hulpmiddel voor het organiseren van een
> Wie is de Mol?-achtige avond. Het is niet verbonden aan AVROTROS, NPO,
> Woestijnvis of het televisieprogramma. Alle namen, logo's en beelden van
> derden zijn eigendom van hun rechthebbenden.*

Verder:

- Geen officieel logo, geen tune en geen programmabeeld.
- "Klassiek" is de publieke themanaam, niet "WIDM".
- "De Trol Ontwaakt" is printmateriaal van de maker. De app levert alleen het
  thema.
- Bij een klacht over een asset: verwijderen en vervangen.

## Bijdragen

De pagina [Bijdragen](/bijdragen) legt uit hoe iemand meedoet, zonder zware
governance:

- Bugs en ideeën via GitHub-issues.
- Een kleine fix mag direct, een grote tool of pakketcode bespreek je eerst.
- Nieuwe tools, pakketten en thema's krijgen dezelfde demo- en
  documentatiecheck als de meegeleverde voorbeelden.
- Geen contributor-overeenkomst en geen reviewcommissie.
- Wees vriendelijk en concreet.

### Wat een bijdrage minimaal nodig heeft

| Bijdrage | Nodig |
|----------|-------|
| Bugfix | Korte uitleg en, als het kan, een test |
| Nieuwe tool | Contract, schema, view, voorbeeld en docs |
| Nieuw pakket | Eigen tekst, bron of link, licentie en een testloop |
| Nieuw thema | Tokens, assets met herkomst en een preview |
| Documentatie | Duidelijke taal en een kloppende link |

Er zijn issue-templates voor een bug en een idee, en een pull-request-template
met de echte checks. Alles staat in `.github/`.

## Lancering

De voorbereiding is klaar:

- [x] De site, het losse bestand en de README zijn actueel.
- [x] De licenties en de disclaimers staan erop.
- [x] De [perskit](/perskit) staat klaar met een alinea, de feiten en vijf
  screenshots.
- [x] De demo en de drie meegeleverde pakketten zijn getest in de browserflows.
- [x] De roadmap is bijgewerkt met wat er na v1.0 komt.

Deze punten vragen om echte mensen: drie organisatoren die een avond draaien,
een demo van ongeveer 75 minuten, de snelstart door iemand zonder technische
achtergrond, de top vijf van hun problemen, de bevestiging van alle
fontlicenties en de aankondiging. Ze staan als afvinklijst in
[M25](./25-menselijke-acceptatie.md).

### Na de lancering

- Eerste week: dagelijkse triage.
- Eerste maand: wekelijks.
- Daarna: maandelijks onderhoud, duidelijke bugs direct.

## Na v1.0

| Idee | Waarom | Wanneer |
|------|--------|---------|
| Lokale hotspot-server | Feestlocaties zonder internet | v1.1/v2 |
| Vertalingen (EN/DE) | Grotere doelgroep | v1.1 |
| Meer pakketten en thema's | Herbruikbaarheid | doorlopend |
| Audio en video in de portofoon | Rijkere opdrachten | v1.1 |
| Printbare uitbreiding | Meer analoge opdrachten | v1.1 |
| Kleinere shell onder 100 kB | Snellere eerste start | v1.1 |
| Toegankelijkheidsaudit door een extern bureau | Buiten de eigen bubbel | voor v1.1 |

Niet op de lijst: accounts, cloudopslag, betalingen in de app, een native app en
AI die verhalen schrijft. Die passen niet bij de principes of zijn een apart
product.

## Onderhoud

- Afhankelijkheden elk kwartaal bijwerken.
- Duidelijke bugs direct fixen.
- Back-ups van de repository en de releases.
- De roadmap elk kwartaal herzien en afgeronde milestones archiveren.

## Bewijs

- `bun run licenties:controleer`: alle tien themabestanden staan in
  `LICENTIES.md`.
- `bun run docs:controleer`: alle links en voorbeelden in orde.
- `bunx svelte-check`: geen fouten.
- De app toont de licenties via `OverProject.svelte`.
- De eerste echte avond, de aankondiging en de licentiebevestiging staan in
  [M25](./25-menselijke-acceptatie.md).

## Acceptatiecriteria

- [x] `LICENSE`, `LICENTIES.md` en de disclaimer staan in de repo en op de site.
- [x] Er is een korte bijdragepagina met de minimale eisen per bijdrage.
- [x] Er zijn issue- en pull-request-templates.
- [x] De app toont **Over dit project** met de licenties en de bron.
- [x] De perskit staat klaar.
- [x] De roadmap is bijgewerkt met wat er na v1.0 komt.

De drie testavonden, de snelstart door een niet-technische gebruiker en de
aankondiging staan in [M25](./25-menselijke-acceptatie.md).

## Risico's

| Risico | Gevolg | Maatregel |
|--------|--------|-----------|
| Geen duidelijke licentie | Niemand durft te gebruiken of bij te dragen | MIT en CC BY-SA vanaf de eerste commit |
| Merkclaim | Klacht of naamsverandering | Eigen naam, disclaimer, geen officiële assets |
| Te veel bijdragen, te weinig tijd | Burn-out | Kleine scope en good-first-issues |
| Trol-PDF's in de repo | Rechtenprobleem | Alleen thema-assets committen |
| Lancering zonder echte testers | Verkeerde aannames | Drie organisatoren in M25 |
| Analytics-drang | De privacybelofte breekt | Geen tracking, kwalitatieve feedback |

## Relaties

- [M00 — Fundament](./00-fundament.md): licentie- en merkenbeleid.
- [M15 — Pakketten](./15-pakketten.md): pakketten, thema's en Trol-printmateriaal.
- [M16 — Documentatie](./16-documentatie.md): de gebruikersdocs.
- [M18 — Hosting](./18-hosting.md): de live site en releases.
- [M25 — Menselijke acceptatie](./25-menselijke-acceptatie.md): de testavonden,
  de licentiebevestiging en de aankondiging.
