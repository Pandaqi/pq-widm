# M02 · Pakketformaat en parser

[← Architectuur](./01-architectuur.md) · [Roadmap](./index.md) · [Volgende: thema's →](./03-themas.md)

> **Status:** Klaar · **Fase:** A — Fundament · **Release:** v0.1
> **Afhankelijk van:** [M01](./01-architectuur.md) · **Kan starten:** na M01
> **Deze milestone:** de grammar, parser, validatie, diagnostiek, serialisatie,
> de teksteditor, import/export, de gestreepte extensies en de tests.
>
> **Scope:** M02 is de **tekstvorm**. De vorm- en code-editor, de wizard,
> drag-and-drop en de vier andere bestandsformaten zijn geen open eind van
> deze milestone. Ze staan als zelfstandige taken met eigen acceptatiecriteria
> in [M15](./15-pakketten.md), [M03](./03-themas.md), [M04](./04-app-en-sessies.md),
> [M06](./06-test.md), [M13](./13-mol-rollen.md) en [M16](./16-documentatie.md).
> De overdracht staat in [Overgedragen taken](#overgedragen-taken).

## Doel

Het `.widm`-formaat is het hart van het systeem. Eén leesbaar tekstbestand
beschrijft een hele avond: spelers, de mol, de opdrachten, de tools en de test.
De organisator opent het in de app, of bewerkt het in Notepad. De parser maakt
er een gevalideerd pakket van en vertelt in gewone Nederlandse zinnen wat er
ontbreekt of waarschijnlijk een typfout is.

Daarnaast is er het `.widm-pakket`: een zip die naast het tekstbestand ook een
thema, beelden en **eigen code** mag bevatten. Die code mag alles aanpassen:
een eigen tool, een eigen scherm, een eigen stijl, een eigen geluid of een
volledig eigen flow. De app waarschuwt één keer bij het laden en voert de code
daarna met volledige toegang uit.

Deze milestone levert de grammar, de parser, de diagnostiek, het schema, de
teksteditor, import/export, de bestandsvorm voor pakketcode en de tests. De
code-API zelf staat in [M01](./01-architectuur.md#pakketcode); M02 levert de
twee-fasenload en de vertrouwensvraag.

## Ontwerpuitgangspunten

1. **Leesbaar zonder uitleg.** Een kop is een naam; een instelling is
   `Sleutel => Waarde`. Geen JSON, geen YAML-indentatie.
2. **Nederlands, tenzij het niet kan.** Sleutels zijn Nederlands (`Vraag`,
   `Mol`, `Pogingen`). De parser is case-insensitive en negeert spaties in
   sleutels.
3. **Eén bestand voor één avond.** Alles wat niet in het tekstbestand staat, is
   een ingebouwde standaard of een los thema.
4. **Nooit stil falen.** Elke fout heeft een regelnummer, een uitleg en een
   voorstel. Een onbekende tool of sleutel mag nooit de hele avond breken.
5. **Geen verleden.** Dit systeem bestaat nog niet. `docs.md` is de bronvisie,
   geen ouder bestandsformaat. Er zijn dus geen aliassen, migraties of
   verkochte pakketten om te ondersteunen. We bouwen versie 1 schoon.
6. **Pakketten mogen code uitvoeren.** Een `.widm` is data. Een
   `.widm-pakket` mag `code/main.js` bevatten en daarmee de app volledig
   aanpassen. De enige grens is de vraag: *"Dit pakket bevat code. Vertrouw je
   het?"*

## De grammar in één oogopslag

De volledige referentie staat in [docs/formaten/widm.md](../formaten/widm.md).
De kern:

```text
# Pakket
Naam => De Verdwenen Burgemeester
Duur => 75m

# Spelers
## Tiamo
Kleur => groen

## Noor

# Mol
## Noor

# Opdrachten
## Het gemeentehuis
Pot => 500

### Timer
Duur => 20m

### Code
#### Slot: hek
Code => 4711
```

- **`#`** is een sectie: `Pakket`, `Spelers`, `Mol`, `Opdrachten`.
- **`##`** is een element: een speler, de mol of een opdracht.
- **`###`** is een tool binnen de opdracht; `### Timer: hoofdklok` geeft een
  eigen instantienaam.
- **`####`** is een record; bij meerdere recordsoorten schrijf je
  `#### Soort: naam`.
- Een kop bevat **nooit** een `=>`. Een `# Speler => Tiamo` is een fout met
  een concreet voorbeeld van de bedoelde vorm.
- Een sleutel is altijd `Sleutel => Waarde`.

Deze keuze staat in [ADR-0005](../adr/0005-widm-syntax-en-extensies.md).

### Gestreepte extensies

Canoniek zijn `.widm`, `.widm-pakket`, `.widm-thema`, `.widm-sessie`,
`.widm-resultaat` en `.widm-rol`. De oude aaneengeschreven namen
(`.widmpakket`, `.widmthema`, …) en `.zip` blijven importeerbaar. De app
schrijft altijd de gestreepte naam. Zie
[ADR-0005](../adr/0005-widm-syntax-en-extensies.md) voor de afweging.

## Wat er nu staat

```text
src/core/widm/
├─ types.ts          # WidmPakket, WidmOpdracht, WidmTool, WidmRecord, diagnose
├─ normaliseer.ts    # case, spaties, id's, type/naam splitsen, suggesties
├─ schemas.ts        # velden van pakket, speler, opdracht en alle acht tools
├─ waarde.ts         # coercie: tekst, blok, lijst, getal, duur, kleur, ja/nee
├─ parser.ts         # koppen, subkoppen, records, validatie, limieten
├─ serialiseer.ts    # canonieke export en round-trip
├─ voorbeeld.ts      # het volledige referentiepakket
├─ delen.ts          # base64url-deellink
└─ index.ts          # publieke API
src/core/bestandsnamen.ts  # canonieke extensies, aliassen, importacceptatie
src/app/Editor.svelte      # teksteditor met live diagnostiek en voorbeeld
src/app/pakket-import.ts   # van GeladenPakket naar parseropties
```

### Parser

- Leest koppen op vier niveaus, subkoppen en records.
- Ondersteunt `>`-tekstblokken, lijsten met `|` en `\|`, Nederlandse
  kommagetallen, duurvormen (`500ms`, `90s`, `20m`, `1u30m`, `2:30`,
  `1:02:03`), kleuren, ja/nee en keuzes.
- Lost toolnamen op tegen de ingebouwde schema's en de schema's van geladen
  pakkettools.
- Bewaart onbekende sleutels en onbekende secties, zodat een nieuwer bestand
  niet stukgaat.
- Controleert de mol, `Volgorde`-verwijzingen, `Correct`-antwoorden,
  verplichte velden, `AantalSpelers`, de datum en de formaatversie.
- Geeft nooit een exception: elke fout wordt een diagnose met regelnummer,
  code, uitleg, hint en voorbeeld.
- Limieten: 2 MB, 2.000 regels, 500 records, 200 opdrachten.

De diagnosecodes staan in [docs/formaten/widm.md](../formaten/widm.md#sectie-pakket)
en in de tests.

### Serialisatie

`serialiseerWidm()` schrijft een canoniek bestand met vaste blokken, leesbare
duurteksten en behoud van onbekende sleutels en secties. De round-trip is
waarden-gelijk:

```text
parse(serialiseer(parse(tekst))) === parse(tekst)
```

Commentaar, lege regels en de volgorde van sleutels normaliseren; waarden,
records en verwijzingen niet.

### Editor

De teksteditor in `src/app/Editor.svelte`:

- opent met het concept uit `localStorage`, een gedeelde link of het
  referentievoorbeeld;
- parseert bij elke toetsaanslag en toont fouten, waarschuwingen en tips;
- springt naar de regel van een diagnose;
- toont een samenvatting (spelers, opdrachten, tools, records);
- biedt "voorbeeld", "download .widm" en "deel als link";
- waarschuwt boven 12 KB dat een link te groot is en een bestand nodig is;
- bewaart het concept lokaal, zonder upload.

De **vorm-editor** (formulieren per tool) en de **code-editor** (`code/` in een
zip) zijn naar [M15](./15-pakketten.md) verplaatst. Zij bouwen op dezelfde
parser en schema's; M02 levert de tekststand die de bron van waarheid is.

### Import en export

| Situatie | Gedrag |
|----------|--------|
| Eén `.widm` | Lezen, valideren, samenvatten, openen in de pakketweergave |
| `.widm-pakket` zonder code | Zip lezen, `pakket.widm` parsen, geen trustvraag |
| `.widm-pakket` met code | Zip lezen, trustvraag, code registreren, daarna parsen |
| Oude extensie | Als alias accepteren en de canonieke naam gebruiken |
| `.widm-thema`, `.widm-sessie`, `.widm-resultaat`, `.widm-rol` | Herkennen en verwijzen naar de milestone die het formaat invult |
| Onbekende extensie | Als tekst proberen, met een waarschuwing |
| Toekomstige versie | Waarschuwen, toch proberen, onbekende delen bewaren |

Elke import eindigt in dezelfde flow: kiezen → lezen → samenvatten →
diagnostiek → openen of bewerken. De hub toont daarna een kaart met spelers,
opdrachten, tools en het aantal meldingen.

## Wat naar een latere milestone gaat

| Onderdeel | Waar | Waarom |
|-----------|------|--------|
| Vorm-editor (formulieren per tool) | [M15](./15-pakketten.md) | Bouwt op de schema's en de pakket-editor; geen aparte parser nodig |
| Code-editor en preview van `code/` | [M15](./15-pakketten.md) | De runtime en trustflow staan; de editor is een eigen UI |
| Drag-and-drop en plakken als importkanalen | [M15](./15-pakketten.md) | Zelfde importflow, andere invoer; hoort bij de pakket-editor |
| Wizard voor een nieuwe opdracht of tool | [M15](./15-pakketten.md) | Genereert een geldig `.widm`; de parser en validator staan |
| Wijzigingslijst bij normalisatie | [M15](./15-pakketten.md) | De editor moet tonen wat canoniek exporteert vervalt |
| Schema-referentie in de editor | [M15](./15-pakketten.md) | De schema's zijn de bron; de UI volgt in de pakket-editor |
| `.widm-thema` importeren en previewen | [M03](./03-themas.md) | Vereist de themamotor en IndexedDB-assets |
| `.widm-sessie` importeren/exporteren | [M04](./04-app-en-sessies.md) | Vereist het sessiemodel en herstel na refresh |
| `.widm-resultaat` importeren | [M06](./06-test.md) | Vereist de testresultaten en het samenvoegen op de host |
| `.widm-rol` openen | [M13](./13-mol-rollen.md) | Vereist de rolcheck en de privécode |
| JSON-export/import voor externe koppelingen | [M06](./06-test.md) / [M13](./13-mol-rollen.md) | De tekstvorm is de bron; JSON is een export voor koppelingen |
| Schema-gegenereerde toolreferentie | [M16](./16-documentatie.md) | De schema's staan; de generator en docs volgen |

Deze onderdelen zijn geen open einde van M02: de bestandsnamen, de
importherkenning en de gedeelde types staan er al, zodat elke latere milestone
bij dezelfde ingang begint.

## Tests

| Test | Bewijst |
|------|---------|
| `tests/widm-parser.test.ts` (29) | Koppen, subkoppen, records, waarden, fouten, limieten en round-trip |
| `tests/widm-roundtrip.test.ts` (13) | Golden file, round-trip, onbekende tools, canonieke export, 10.000 fuzz-fragmenten, 2 MB-limiet en 2.000 regels < 100 ms |
| `tests/widm-delen.test.ts` (3) | Deellink codeert UTF-8, weigert te grote tekst en ongeldige base64 |
| `tests/bestandsnamen.test.ts` (6) | Gestreepte extensies, aliassen, importacceptatie en exportnaam |
| `tests/widmpakket.test.ts` (6) | Echte zip, datapakket, kapotte zip, trustflow en starten met `.widm`-waarden |
| `tests/routes.test.ts` | Editor-route met en zonder deel-link |
| `tests/golden/demo.widm` | De golden file is gelijk aan het referentievoorbeeld |

`bun run lint:pakketten` parseert elk meegeleverd `.widm` en `.widm-pakket`,
controleert op fouten en vergelijkt de round-trip. Het script zit in
`bun run check`.

## Acceptatiecriteria (gehaald)

- [x] De grammar staat in `docs/formaten/widm.md`, met alle secties, sleutels,
  waarden, foutcodes en voorbeelden.
- [x] Het referentievoorbeeld parseert zonder fouten en serialiseert
  round-trip-gelijk.
- [x] Een kop met `=>` geeft `HEADER_MET_PIJL` met een concreet voorbeeld.
- [x] `# Spelers` + `## naam` vervangt `# Speler => naam`; hetzelfde geldt voor
  de mol en de opdrachten.
- [x] Een onbekende tool of sleutel levert een waarschuwing, geen crash.
- [x] De teksteditor kan een pakket openen, bewerken, valideren, delen en
  exporteren.
- [x] Een import toont een samenvatting en de eerste fout met regelnummer.
- [x] De canonieke extensies hebben een streepje; de oude namen importeren als
  alias en de export schrijft de canonieke naam.
- [x] Een `.widm-pakket` met `code/main.js` toont de vertrouwensvraag;
  annuleren voert niets uit; laden voert de code uit.
- [x] Pakketcode kan een eigen tool registreren en een ingebouwde tool
  overschrijven.
- [x] Een kapot codepakket toont een blijvende foutkaart met "Opnieuw proberen" en laat de hub werken.
- [x] Een share-link van 12 KB werkt; daarboven verschijnt de bestandsfallback.
- [x] De parser is linear en heeft de limieten uit deze milestone.
- [x] De schema's zijn de enige bron voor validatie, serialisatie en de
  timerwaarden.
- [x] `bun run lint:pakketten` keurt alle meegeleverde pakketten en
  voorbeelden.

## Overgedragen taken

Deze taken stonden in de oorspronkelijke M02-opdracht. Ze zijn hier
overgedragen aan een latere milestone en daar als zelfstandige, uitvoerbare
taak opgenomen. M02 heeft geen open taken meer; de tekstvorm is de afgeronde
scope.

| Taak | Eigenaar | Uitvoerbare afronding |
|------|----------|-----------------------|
| Vorm-editor met formulieren per tool | [M15](./15-pakketten.md#overgenomen-uit-m02) | Alle schema-velden hebben een label, fout en helpregel; een vormwijziging schrijft geldige `.widm` |
| Code-editor en preview van `code/` | [M15](./15-pakketten.md#overgenomen-uit-m02) | Code openen, bewerken, toevoegen en verwijderen; voorbeeld vraagt dezelfde trustvraag; exporteren zonder handmatig zippen |
| Drag-and-drop en plakken | [M15](./15-pakketten.md#overgenomen-uit-m02) | Zelfde trust- en foutflow als de bestandskiezer; geen tweede importpad met eigen regels |
| Wizard voor een nieuwe opdracht of tool | [M15](./15-pakketten.md#overgenomen-uit-m02) | Genereert een geldig `.widm`, toont een controleoverzicht en kan downloaden/starten |
| Wijzigingslijst bij normalisatie | [M15](./15-pakketten.md#overgenomen-uit-m02) | Toont concreet welke commentaar, lege regels en volgorde vervallen; annuleren kan |
| Schema-referentie in de editor | [M15](./15-pakketten.md#overgenomen-uit-m02) | Gegenereerd uit dezelfde schema's als parser en serializer |
| `.widm-thema` importeren en previewen | [M03](./03-themas.md#overgenomen-uit-m02) | Zip met `thema.txt`, assets en optionele `thema.css`; preview vóór activeren; fout met regelnummer |
| `.widm-sessie` importeren/exporteren | [M04](./04-app-en-sessies.md#overgenomen-uit-m02) | Sessie met spelers, mol, thema en pakketverwijzingen; round-trip-gelijk; overschrijft nooit een lopende hostsessie |
| `.widm-resultaat` importeren | [M06](./06-test.md#overgenomen-uit-m02) | Resultaat samenvoegen op de host; dubbele inzendingen en onbekende spelers hebben een regel |
| `.widm-rol` openen | [M13](./13-mol-rollen.md#overgenomen-uit-m02) | Persoonlijke rolcheck zonder alle rollen op het spelersapparaat |
| JSON-export/import voor externe koppelingen | [M06](./06-test.md#overgenomen-uit-m02) / [M13](./13-mol-rollen.md#overgenomen-uit-m02) | JSON is een export van de tekstvorm; schema en round-trip zijn getest |
| Schema-gegenereerde toolreferentie | [M16](./16-documentatie.md#overgenomen-uit-m02) | Elke tool verwijst naar zijn schema; type, default en voorbeeld staan in de referentie |

## Risico's

| Risico | Gevolg | Maatregel |
|--------|--------|-----------|
| Grammar wordt te machtig | Gebruikers begrijpen het niet meer | Vier kopniveaus, één pijlvorm, geen nesting; het punt blijft "simpel" |
| `#` is verwarrend met commentaar | Verkeerd geparseerde bestanden | `//` is commentaar; `#` is altijd een kop; editor legt het uit |
| Stille normalisatie | Gebruiker verliest commentaar of volgorde | Wijzigingslijst tonen; tekststand is de baas |
| Schema's lopen uiteen | UI, docs en parser zeggen iets anders | Eén schema per tool, gegenereerde docs en tests |
| Pakketcode doet iets onverwachts | Gebruiker schrikt of raakt data kwijt | Duidelijke vertrouwensvraag, foutkaart, makkelijk verwijderen |
| Grote bestanden | Browser hangt | Ruime limieten en een lineaire parser |
| Code-pakket is niet offline | Verwachtingen kloppen niet | De core is offline; een pakket dat netwerk gebruikt, zegt dat in zijn leesmij |

## Open beslissingen

| Vraag | Default |
|-------|---------|
| Commentaar bewaren bij export? | Nee; canoniek exporteren, editor waarschuwt |
| Kaal getal bij duur | Minuten |
| Scheidingsteken voor lijsten | pipe-teken, met backslash-escape |
| Maximale bestandsgrootte | 2 MB |
| Share-linklimiet | 12 KB |
| Code-entry | `code/main.js`, gewoon script |
| Meerdere pakketten tegelijk open? | Nee; één actieve sessie per tab |
| Gestreepte of aaneengeschreven extensie? | Gestreept is canoniek; aaneengeschreven is een importalias |

## Relaties

- [M01 — Architectuur](./01-architectuur.md): de package-runtime en het
  toolcontract.
- [M03 — Thema's](./03-themas.md): het `.widm-thema`-formaat deelt de parser.
- [M06 — Test](./06-test.md) en volgende tools vullen hun schema's in.
- [M15 — Pakketten](./15-pakketten.md): de vorm- en code-editor, de galerij en
  het codevoorbeeld.
- [M16 — Documentatie](./16-documentatie.md): genereert de toolreferentie en de
  codehandleiding.
- [M17 — Kwaliteit](./17-kwaliteit.md): fuzz-, round-trip- en
  codepakket-tests.
- [ADR-0005](../adr/0005-widm-syntax-en-extensies.md): de kopsyntax en de
  extensies.
