# M16 · Documentatie en onboarding

[← Pakketten](./15-pakketten.md) · [Roadmap](./index.md) · [Volgende: kwaliteit →](./17-kwaliteit.md)

> **Status:** Klaar · **Fase:** D — Inhoud en kwaliteit · **Release:** v1.0
> **Afhankelijk van:** [M02](./02-pakketformaat.md), [M15](./15-pakketten.md) · **Kan starten:** na M02

## Doel

Documentatie is geen bijlage. Het verschil tussen een verzameling tools en een
avond die iemand zonder technische kennis kan draaien, zit in de uitleg.

Na M16 kan een eerste-keer-organisator de site openen, een pakket kiezen en een
avond draaien met alleen de snelstart. Een maker kan een eigen pakket schrijven
met de formaatpagina en de voorbeelden. Een ontwikkelaar kan een tool toevoegen
met de architectuurpagina.

## Wat er nu staat

| Onderdeel | Waar | Stand |
|-----------|------|-------|
| Startpunt en snelstart | `docs/index.md`, `docs/handleiding/snelstart.md` | Klaar |
| Handleiding | `docs/handleiding/` met editor, importeren, pakket maken, thema's, test en timer | Klaar voor de gebouwde tools |
| Toolpagina's | `docs/tools/` met code, portofoon, schermen, executie, timer, hoofdkwartier, mol en spelleider | Klaar |
| Gegenereerde referentie | `docs/tools/referentie.md` uit de schema's | Klaar, wordt bij elke docs-build vernieuwd |
| Formaten | `docs/formaten/` met `.widm`, thema, sessie, resultaat en rol | Klaar |
| Verbindingen | `docs/verbindingen.md` | Klaar |
| Architectuur en i18n | `docs/architectuur.md`, `docs/i18n.md` | Klaar |
| ADR's | `docs/adr/0001` tot en met `0005` | Klaar |
| Veelgestelde vragen | `docs/handleiding/veelgestelde-vragen.md` | Klaar |
| Printbare cheatsheet | `docs/handleiding/cheatsheet.md` | Klaar |
| Noodoplossingen | `docs/handleiding/noodoplossingen.md` | Klaar |
| Screenshots | `docs/public/screenshots/` uit de echte app | Klaar |
| Visie | `docs/visie.md`, met `docs.md` als korte verwijzing | Klaar |
| Changelog | `docs/changelog.md` met app-versie en formaatversie | Klaar |
| Eigen code en thema's | `docs/handleiding/eigen-code.md` | Klaar |
| VitePress | `docs/.vitepress/config.ts` met navigatie, zoeken en printstijl | Klaar |
| Docs-controle | `scripts/controleer-docs.ts` en `tests/docs-controle.test.ts` | Klaar |

## De drie lezers, drie routes

| Lezer | Wil | Start |
|-------|-----|-------|
| Speler of organisator | Vanavond spelen | `docs/handleiding/snelstart.md` |
| Maker | Een eigen avond of pakket | `docs/handleiding/pakket-maken.md` |
| Bouwer | Een tool, thema of vertaling toevoegen | `docs/architectuur.md` |

De homepage kiest niet één route. Drie duidelijke kaarten zijn genoeg. Geen
enkele route begint met "kloon de repository".

## Wat de build controleert

`bun run docs:build` draait eerst `docs:referentie`, dan `docs:qr` en daarna
`docs:controleer`. De controle faalt op:

- een relatieve link naar een bestand dat niet bestaat;
- een anker dat niet in de doelpagina staat;
- een volledig pakket in een codeblok dat niet parseert;
- een toolvoorbeeld dat geen geldig pakket oplevert;
- een tool zonder manualpagina, zonder voorbeeld of zonder een van zijn
  sleutels op de pagina;
- een verouderde `docs/tools/referentie.md`.

De cheatsheet heeft een eigen printcontrole. `bun run test:docs` opent de
documentatie op 320 pixels, test het toetsenbord en maakt een PDF van de
cheatsheet om te controleren dat hij op één A4 past. De QR-code wordt uit
dezelfde url gemaakt als waarnaar de pagina verwijst.

## Acceptatiecriteria

- [x] De snelstart brengt een nieuwe gebruiker in vijf stappen naar een
  draaiende demo.
- [x] Elke gebouwde tool heeft een gegenereerde referentie en een manualpagina
  met een voorbeeld.
- [x] De formaatpagina dekt de blokken, sleutels en fouten.
- [x] De FAQ beantwoordt licentie, privacy, offline en "is dit officieel WIDM?".
- [x] `docs.md` is opgesplitst en de stub linkt naar de nieuwe startpagina.
- [x] De noodoplossingentabel dekt de tien meest voorkomende problemen.
- [x] De cheatsheet is A4, zwart-wit en bevat een werkende QR.
- [x] De linkcheck, voorbeeldcheck en schemadekking zijn groen in CI.
- [x] Screenshots komen uit de echte app en hebben alt-tekst.
- [x] De docs zijn volledig met het toetsenbord en op 320 pixels te lezen.
- [x] Er is een changelog die de gebruikersversie en formaatversie noemt.

## Bewijs

```bash
bun run docs:build
bun run test:docs
bun run test:focus tests/docs-controle.test.ts
bun run docs:screenshots
```

De laatste opdracht maakt de screenshots opnieuw uit de echte app. Dat is een
bewuste handmatige stap, zodat een gewone testrun de bestanden niet steeds
herschrijft. De screenshots gebruiken de vaste proefnamen Tiamo, Noor en Bram.

## Risico's

| Risico | Gevolg | Maatregel |
|--------|--------|-----------|
| Docs lopen achter op de code | Verkeerde instructies | Genereren uit schema's en docs in de Definition of Done |
| Te veel tekst | Niemand leest het | Drie routes, snelstart, cheatsheet |
| Dode links | Frustratie | Linkcheck in de build |
| Voorbeelden zijn ongeldig | Importfouten | Codeblokken echt parsen |
| Screenshots verouderen | Verwarring | Alleen echte app, bijwerken per release |
| Taal te technisch | Doelgroep haakt af | "je", korte zinnen, woordenlijst |

## Relaties

- [M02 — Pakketformaat](./02-pakketformaat.md): de bron voor de formaatpagina.
- [M15 — Pakketten](./15-pakketten.md): de leesmij en voorbeelden.
- [M17 — Kwaliteit](./17-kwaliteit.md): link-, voorbeeld- en
  toegankelijkheidschecks.
- [M18 — Hosting](./18-hosting.md): de hostingpagina volgt daar.
- [M19 — Community](./19-community-en-lancering.md): bijdragen aan de docs.
