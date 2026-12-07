# M16 · Documentatie en onboarding

[← Pakketten](./15-pakketten.md) · [Roadmap](./index.md) · [Volgende: kwaliteit →](./17-kwaliteit.md)

> **Status:** Bezig · **Fase:** D — Inhoud en kwaliteit · **Release:** v1.0
> **Afhankelijk van:** [M02](./02-pakketformaat.md), [M15](./15-pakketten.md) · **Kan starten:** na M02

## Doel

Documentatie is geen bijlage. Het verschil tussen een verzameling tools en een
avond die iemand zonder technische kennis kan draaien, zit in de uitleg.

Deze milestone is deels klaar. De basisstructuur, de handleiding, de
toolpagina's, de formaatpagina's en de gegenereerde referentie bestaan al. Wat
resteert is de afwerking: screenshots, een printbare cheatsheet, een echte
linkcheck, voorbeeldcontrole en het opruimen van `docs.md`.

Na M16 kan een eerste-keer-organisator de site openen, een pakket kiezen en een
avond draaien met alleen de snelstart. Een maker kan een eigen pakket schrijven
met de formaatpagina en de voorbeelden. Een ontwikkelaar kan een tool toevoegen
met de architectuurpagina.

## Wat er al staat

| Onderdeel | Waar | Stand |
|-----------|------|-------|
| Startpunt en snelstart | `docs/index.md`, `docs/handleiding/snelstart.md` | Klaar |
| Handleiding | `docs/handleiding/` met editor, importeren, pakket maken, thema's, test en timer | Klaar voor de gebouwde tools |
| Toolpagina's | `docs/tools/` met code, portofoon, schermen, executie en timer | Klaar voor de gebouwde tools |
| Gegenereerde referentie | `docs/tools/referentie.md` uit de schema's | Klaar, wordt bij elke docs-build vernieuwd |
| Formaten | `docs/formaten/` met `.widm`, thema, sessie, resultaat en rol | Klaar |
| Verbindingen | `docs/verbindingen.md` | Klaar |
| Architectuur en i18n | `docs/architectuur.md`, `docs/i18n.md` | Klaar |
| ADR's | `docs/adr/0001` tot en met `0005` | Klaar |
| Veelgestelde vragen | `docs/handleiding/veelgestelde-vragen.md` | Klaar, groeit mee |
| VitePress | `docs/.vitepress/config.ts` met navigatie en zoeken | Klaar |
| Docs-tests | `tests/portofoon-docs.test.ts` en de code-docs-test | Klaar voor de tools die ze dekken |

De oude aanname dat alle documentatie nog geschreven moest worden, klopt niet
meer. De pagina's zijn meegegroeid met M00 tot en met M11.

## Wat er nog moet

1. **Screenshots.** Uit de echte app, met alt-tekst en bijschrift, zonder namen
   van echte spelers.
2. **Printbare cheatsheet.** Eén A4 met de blokken, de basisregel, lijsten,
   tekstblokken, de belangrijkste sneltoetsen en een QR naar de docs.
3. **Noodoplossingen.** Een aparte pagina met de tien meest voorkomende
   problemen. De FAQ bevat al een deel, maar niet als symptoom-tabel.
4. **`docs.md` opruimen.** De visie naar `docs/visie.md`, de gebruikersuitleg
   naar de handleiding en `docs.md` terugbrengen tot een korte verwijzing.
5. **Linkcheck.** De docs-build faalt op een dode relatieve link of een
   ontbrekend anker.
6. **Voorbeeldcontrole.** Elk codeblok met een volledig pakket wordt geparseerd
   en gelint.
7. **Schemadekking.** Elke tool met een schema heeft een manualpagina en een
   voorbeeld. Dit groeit mee met elke nieuwe tool.
8. **Handleiding voor pakketcode en thema's.** De API, een eigen tool, een eigen
   scherm en de waarschuwing dat eigen CSS de contrastgarantie doorbreekt.
9. **Hostingpagina.** Cloudflare Pages, een eigen subdomein en wat je niet
   hoort te hosten. Deze pagina volgt in M18.
10. **Versie en changelog.** De docs noemen de app-versie en de formaatversie.
    De changelog is gebruikersgericht, niet een lijst commits.

## Drie lezers, drie routes

| Lezer | Wil | Start |
|-------|-----|-------|
| Speler of organisator | Vanavond spelen | `docs/handleiding/snelstart.md` |
| Maker | Een eigen avond of pakket | `docs/handleiding/pakket-maken.md` |
| Bouwer | Een tool, thema of vertaling toevoegen | `docs/architectuur.md` |

De homepage kiest niet één route. Drie duidelijke kaarten zijn genoeg. Geen
enkele route begint met "kloon de repository".

## Kwaliteit van de docs

- **Linkcheck.** Elke relatieve link en elk anker bestaat.
- **Voorbeeldcheck.** Een volledig voorbeeld wordt echt geparseerd.
- **Schemadekking.** Een tool zonder referentie of voorbeeld laat de build
  falen.
- **Taal.** Nederlands, "je", korte zinnen, geen jargon zonder uitleg.
- **Toegankelijkheid.** Koppen in volgorde, alt-teksten, contrast, geen
  PDF-only inhoud.
- **Zoeken.** Een client-side index over koppen en sleutels, zonder server.

## Acceptatiecriteria

- [x] De snelstart brengt een nieuwe gebruiker in vijf stappen naar een
  draaiende demo.
- [x] Elke gebouwde tool heeft een gegenereerde referentie en een manualpagina
  met een voorbeeld.
- [x] De formaatpagina dekt de blokken, sleutels en fouten.
- [x] De FAQ beantwoordt licentie, privacy, offline en "is dit officieel WIDM?".
- [ ] `docs.md` is opgesplitst en de stub linkt naar de nieuwe startpagina.
- [ ] De noodoplossingentabel dekt de tien meest voorkomende problemen.
- [ ] De cheatsheet is A4, zwart-wit en bevat een werkende QR.
- [ ] De linkcheck, voorbeeldcheck en schemadekking zijn groen in CI.
- [ ] Screenshots komen uit de echte app en hebben alt-tekst.
- [ ] De docs zijn volledig met het toetsenbord en op 320 pixels te lezen.
- [ ] Er is een changelog die de gebruikersversie en formaatversie noemt.

## Risico's

| Risico | Gevolg | Maatregel |
|--------|--------|-----------|
| Docs lopen achter op de code | Verkeerde instructies | Genereren uit schema's en docs in de Definition of Done |
| Te veel tekst | Niemand leest het | Drie routes, snelstart, cheatsheet |
| Dode links | Frustratie | Linkcheck in CI |
| Voorbeelden zijn ongeldig | Importfouten | Codeblokken echt parsen |
| Screenshots verouderen | Verwarring | Alleen echte app, bijwerken per release |
| Taal te technisch | Doelgroep haakt af | "je", korte zinnen, woordenlijst |

## Relaties

- [M02 — Pakketformaat](./02-pakketformaat.md): de bron voor de formaatpagina.
- [M15 — Pakketten](./15-pakketten.md): de leesmij en voorbeelden.
- [M17 — Kwaliteit](./17-kwaliteit.md): link-, voorbeeld- en
  toegankelijkheidschecks.
- [M19 — Community](./19-community-en-lancering.md): bijdragen aan de docs.
