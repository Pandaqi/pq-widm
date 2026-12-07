# M19 · Community en lancering

[← Hosting](./18-hosting.md) · [Roadmap](./index.md)

> **Status:** Te doen · **Fase:** F — Uitgave · **Release:** v1.0
> **Afhankelijk van:** [M18](./18-hosting.md) · **Kan starten:** na M18

## Doel

Het systeem overhandigen aan de mensen voor wie het bedoeld is: organisatoren die een avond willen draaien, makers die een pakket willen bouwen, en ontwikkelaars die een tool of thema willen toevoegen. Deze milestone regelt de licenties, een korte bijdragepagina, de launch en het onderhoud daarna.

Geen zware governance: dit is een gratis feestsysteem. Duidelijke afspraken en een werkende demo zijn belangrijker dan een stapel procesdocumenten.

## Licenties

| Onderdeel | Licentie | Reden |
|-----------|----------|-------|
| Code (engine, tools, scripts) | **MIT** | Maximaal hergebruik, minimale juridische wrijving |
| Documentatie | **CC BY-SA 4.0** | Delen en verbeteren met naamsvermelding |
| Demo- en klassieke pakketten | **CC BY-SA 4.0** | Vrij te spelen, aan te passen en te delen |
| Ingebouwde thema's: code | MIT | Past bij de engine |
| Ingebouwde thema's: fonts/beelden | Zoals in de repository | Herkomst in `LICENTIES.md`; OFL of eigen werk |
| Trol-PDF's | **Alle rechten voorbehouden** | Printmateriaal; blijft buiten de repo. Het thema staat wel in de app |
| Communitypakketten | CC BY-SA 4.0, tenzij anders vermeld | Duidelijk en compatibel |

Verplicht:

- `LICENSE` (MIT) in de root.
- `LICENTIES.md` met de herkomst van elk font, beeld en geluid.
- Een korte licentieheader in de README.
- De app toont "Over dit project" met de licenties en een link naar de bron.

## Merk en disclaimer

De README, site-footer en documentatie bevatten:

> *PQ WIDM is een gratis, open source hulpmiddel voor het organiseren van een Wie is de Mol?-achtige avond. Het is niet verbonden aan AVROTROS, NPO, Woestijnvis of het televisieprogramma. Alle namen, logo's en beelden van derden zijn eigendom van hun rechthebbenden.*

Verder:

- Geen officieel logo, geen tune, geen programmabeeld.
- "Klassiek" als publieke themanaam, niet "WIDM".
- "De Trol Ontwaakt" is printmateriaal van de maker; de app levert alleen het thema.
- Bij een klacht over een asset: verwijderen en vervangen, geen discussie.

## Bijdragen

Houd het laagdrempelig:

- Bugs en ideeën via GitHub-issues; een issue-template is handig, geen verplichting.
- Pull requests zijn welkom; een kleine fix mag direct, een grote tool of pakketcode bespreek je eerst.
- Nieuwe tools, pakketten en thema's krijgen dezelfde demo- en documentatiecheck als de meegeleverde voorbeelden.
- Geen verplichte contributor-overeenkomst, geen zware reviewcommissie.
- Wees vriendelijk en concreet; haal ongewenste inhoud weg zonder discussie.

### Wat een bijdrage minimaal nodig heeft

| Bijdrage | Nodig |
|----------|-------|
| Bugfix | Korte uitleg en, als het kan, een test |
| Nieuwe tool | Contract, schema, view, voorbeeld en docs |
| Nieuw pakket | Eigen tekst, bron/link, licentie en een testloop |
| Nieuw thema | Tokens, assets met herkomst, preview |
| Documentatie | Duidelijke taal en een kloppende link |

## Lancering

### Vóór de lancering

- [ ] Drie echte organisatoren hebben een avond gedraaid (niet alleen het team).
- [ ] De demo is in < 2 minuten gestart en werkt op een telefoon; de speelduur is ±75 minuten.
- [ ] De snelstart is getest door iemand zonder technische achtergrond.
- [ ] De top 5 van hun problemen is opgelost of gedocumenteerd.
- [ ] De site, het losse bestand en de README zijn actueel.
- [ ] De licenties en disclaimers staan erop.
- [ ] De herkomst van alle gebruikte fonts en beelden is bevestigd; onbevestigde assets staan niet in de build.
- [ ] De demo en de drie meegeleverde pakketten zijn getest.

### Lancering

- Landingpagina met één zin, een demo, drie pakketten en een downloadknop.
- README met dezelfde belofte en een korte GIF/screenshot.
- Perskit: logo, 3 screenshots, 1 alinea, link, licentie.
- Aankondiging op de eigen site/blog en nieuwsbrief.
- Delen in Nederlandstalige feest-/bordspelcommunities waar dat mag.
- Geen betaalde advertenties in de eerste ronde.
- Reageren op de eerste 20 reacties serieus; dat is de beste buglijst.

### Na de lancering

- Eerste week: daily triage.
- Eerste maand: wekelijks.
- Daarna: maandelijks onderhoud, duidelijke bugs direct.

## Na v1.0

De laatste twee acceptatiepunten uit [M11](./11-portofoon.md) staan in
[M24](./24-laatste-acceptatie.md). Dat zijn de netwerktest met twee echte
telefoons en de schermlezercontrole. Ze volgen pas als de library uitkomt.

| Idee | Waarom | Wanneer |
|------|--------|---------|
| Lokale hotspot-server | Feestlocaties zonder internet | v1.1/v2 |
| Vertalingen (EN/DE) | Grotere doelgroep | v1.1 |
| Meer pakketten/thema's | Herbruikbaarheid | doorlopend |
| Audio/video-bijlagen in de portofoon | Rijkere opdrachten | v1.1 |
| Printbare uitbreiding | Meer analoge opdrachten | v1.1 |
| Toegankelijkheidsaudit door extern bureau | Buiten de eigen bubbel | voor v1.1 |

Niet op de lijst: accounts, cloudopslag, betalingen in de app, een native app, AI die verhalen schrijft. Die passen niet bij de principes of zijn een apart product.

## Onderhoud

- Afhankelijkheden elk kwartaal bijwerken.
- Duidelijke bugs direct fixen, ook buiten de cadans.
- Back-ups van de repository en releases (GitHub + lokaal).
- De roadmap elk kwartaal herzien; afgeronde milestones archiveren.

## Acceptatiecriteria

- [ ] `LICENSE`, `LICENTIES.md` en de disclaimer staan in de repo en op de site.
- [ ] Er is een korte bijdragepagina met de minimale eisen per bijdrage.
- [ ] Drie organisatoren hebben een testavond gedraaid; de bevindingen zijn verwerkt.
- [ ] De snelstart is getest door een niet-technische gebruiker.
- [ ] De site, README en downloads zijn actueel en gelijk.
- [ ] De eerste release is aangekondigd en de eerste week is getriageerd.
- [ ] De roadmap is bijgewerkt met wat er na v1.0 komt.

## Risico's

| Risico | Gevolg | Maatregel |
|--------|--------|-----------|
| Geen duidelijke licentie | Niemand durft te gebruiken/bijdragen | MIT + CC BY-SA vanaf de eerste commit |
| Merkclaim | Klacht of naamsverandering | Eigen naam, disclaimer, geen officiële assets |
| Te veel bijdragen, te weinig tijd | Burn-out | Kleine scope, good-first-issues, tweede maintainer |
| Trol-PDF's belanden per ongeluk in de repo | Rechtenprobleem | Alleen thema-assets committen; PDF's buiten de repo houden |
| Lancering zonder echte testers | Verkeerde aannames | Drie organisatoren vóór publiek |
| Analytics-drang | Privacybelofte breekt | Geen tracking; kwalitatieve feedback |

## Relaties

- [M00 — Fundament](./00-fundament.md): licentie- en merkenbeleid.
- [M15 — Pakketten](./15-pakketten.md): pakketten, thema's en Trol-printmateriaal.
- [M16 — Documentatie](./16-documentatie.md): de gebruikersdocs.
- [M18 — Hosting](./18-hosting.md): de live site en releases.
- [M24 — Laatste acceptatie](./24-laatste-acceptatie.md): de netwerk- en
  schermlezercontrole na de release.
