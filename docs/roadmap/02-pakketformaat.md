# M02 · Pakketformaat en parser

[← Architectuur](./01-architectuur.md) · [Roadmap](./index.md) · [Volgende: thema's →](./03-themas.md)

> **Status:** Klaar · **Fase:** A — Fundament · **Release:** v0.1
> **Afhankelijk van:** [M01](./01-architectuur.md) · **Kan starten:** na M01
> **Deze milestone:** de grammar, parser, validatie, diagnostiek, serialisatie,
> de tekst-, vorm-, code- en naslagstand van de editor, import/export, de
> wizard, de gestreepte extensies, de toolreferentie en de tests. Ook de vijf
> uitwisselingsformaten (`.widm-thema`, `.widm-sessie`, `.widm-resultaat`,
> `.widm-rol` en de JSON-export van resultaten) hebben hier hun model, parser,
> schrijver en controles.
>
> **Klaar voor M03:** de gedeelde formaatlaag staat. M03 begint met de
> themamotor bovenop het themamodel; M04 bouwt de sessielevenscyclus, M06 het
> samenvoegen en de test-UI, M13 de rolcheck. De bestandsformaten zelf zijn
> klaar en getest.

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
vier editorstanden, import/export, de wizard, de bestandsvorm voor pakketcode
en de tests. De code-API zelf staat in
[M01](./01-architectuur.md#pakketcode); M02 levert de twee-fasenload en de
vertrouwensvraag.

Daarnaast staan hier de vijf uitwisselingsformaten: het thema, de sessie, het
resultaat, de rol en de JSON-export van een resultaat. Elk formaat heeft een
getypt model, een parser met Nederlandse diagnostiek, een canonieke schrijver
en een round-trip-test. De functies die het model gebruiken — themamotor,
sessielevenscyclus, test en rolcheck — horen bij hun eigen milestone.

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
   geen ouder bestandsformaat. We bouwen versie 1 schoon.
6. **Eén schema, vier gebruiken.** Dezelfde schema's sturen de parser, de
   serializer, de vormstand en de referentie. Een veld kan niet op vier
   plekken anders staan.
7. **Pakketten mogen code uitvoeren.** Een `.widm` is data. Een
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
├─ vorm.ts           # vormmodel, normalisatieverschillen en referentie
├─ voorbeeld.ts      # het volledige referentiepakket
├─ delen.ts          # base64url-deellink
└─ index.ts          # publieke API
src/core/formaten/
├─ document.ts       # gedeelde lezer voor secties en records
├─ thema.ts          # tokens, thema.txt en de .widm-thema-zip
├─ sessie.ts         # het .widm-sessie-model en de JSON-vorm
├─ resultaat.ts      # tekstvorm, JSON-export, schema en samenvoegen
├─ rol.ts            # persoonlijk rolbestand, JSON-export en controle
└─ index.ts          # publieke API
src/core/zip-schrijven.ts       # zip zonder compressie
src/core/widmpakket-schrijven.ts # pakketmap maken
src/core/widmpakket.ts          # zip lezen, ook voor thema's
src/core/bestandsnamen.ts       # canonieke extensies, aliassen, importacceptatie
src/app/Editor.svelte           # vier standen: tekst, vorm, code, naslag
src/app/VormEditor.svelte       # schema-gestuurde formulieren
src/app/VeldInvoer.svelte       # één veld per schematype
src/app/CodeEditor.svelte       # pakketbestanden, preview en zip-export
src/app/SchemaNaslag.svelte     # gegenereerde toolreferentie
src/app/NormalisatieDialog.svelte # wijzigingslijst vóór download
src/app/Wizard.svelte           # vijf stappen naar een geldig pakket
src/app/pakket-import.ts        # van GeladenPakket naar parseropties
src/app/importer.ts             # alle bestandstypen lezen en samenvatten
scripts/genereer-toolreferentie.ts # docs/tools/referentie.md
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

De editor in `src/app/Editor.svelte` heeft vier standen. De tekst blijft de
bron van waarheid; elke andere stand schrijft terug naar dezelfde tekst.

- **Tekst.** De volledige `.widm` met live diagnostiek, regelsprong,
  samenvatting, voorbeeld, download en deellink.
- **Vorm.** Formulieren voor het pakket, de spelers, de mol, de opdrachten,
  alle tools en alle records. Elk schema-veld heeft een label, een fout en een
  helpregel. Toevoegen en verwijderen kan per speler, opdracht, tool en
  record.
- **Code.** De bestanden van een `.widm-pakket` openen, bewerken, toevoegen en
  verwijderen. `code/main.js` kan met dezelfde vertrouwensvraag worden
  uitgeprobeerd. Exporteren schrijft opnieuw een zip, zonder handmatig zippen.
- **Naslag.** Per tool de sleutels, types, verplichting, standaardwaarden,
  recordvormen en een werkend voorbeeld.

De vormstand houdt je wijzigingen vast tot je ze bevestigt. Vóór een download
of het verlaten van de vormstand toont de editor concreet welke commentaar,
lege regels en schrijfwijzen veranderen. Je kunt annuleren en de tekst eerst
zelf aanpassen. Zo verdwijnt er niets stil.

### Wizard

`src/app/Wizard.svelte` maakt in vijf stappen een geldig pakket: naam en duur,
spelers, opdrachten met tools, thema en een controleoverzicht. Het resultaat
gaat door dezelfde parser en kan worden gedownload of direct worden geopend.
De wizard maakt een werkend skelet, geen volledig verhaal; daarna neemt de
editor het over.

### Import en export

| Situatie | Gedrag |
|----------|--------|
| Eén `.widm` | Lezen, valideren, samenvatten, openen in de pakketweergave |
| `.widm-pakket` zonder code | Zip lezen, `pakket.widm` parsen, geen trustvraag |
| `.widm-pakket` met code | Zip lezen, trustvraag, code registreren, daarna parsen |
| Sleep of plak op de hub | Zelfde flow als de bestandskiezer |
| Oude extensie | Als alias accepteren en de canonieke naam gebruiken |
| `.widm-thema` | Zip lezen, thema valideren en samenvatten; activeren is M03 |
| `.widm-sessie` | JSON lezen, sessie valideren en samenvatten; hervatten is M04 |
| `.widm-resultaat` | Tekst of JSON lezen, valideren en samenvatten; samenvoegen op de host is M06 |
| `.widm-rol` | Tekst of JSON lezen en op sessie en verloop controleren; de rolcheck is M13 |
| Onbekende extensie | Als tekst proberen, met een waarschuwing |
| Toekomstige versie | Waarschuwen, toch proberen, onbekende delen bewaren |
| Download uit de codestand | Zip met `pakket.widm`, `code/main.js` en de extra bestanden |

Elke import eindigt in dezelfde flow: kiezen of slepen → lezen → samenvatten →
diagnostiek → openen of bewerken. De hub toont daarna een kaart met spelers,
opdrachten, tools en het aantal meldingen.

## De vijf uitwisselingsformaten

Deze bestanden zijn in M02 **volledig gebouwd**: model, parser, schrijver,
round-trip en Nederlandse diagnostiek. De import leest ze, controleert ze en
vat ze samen. Wat daarna met het model gebeurt, hoort bij de eigenaar.

| Formaat | Vorm | Eigenaar van het gebruik | Wat M02 levert |
|---------|------|--------------------------|----------------|
| `.widm-thema` | Zip met `thema.txt`, optioneel `thema.css`, fonts en beelden | [M03](./03-themas.md#het-themaformaat) | 31 tokens met defaults, validatie, zip lezen/schrijven, importpreview |
| `.widm-sessie` | JSON | [M04](./04-app-en-sessies.md#het-sessieformaat) | Pakkettekst, spelers, mol, thema, resultaten, log, round-trip |
| `.widm-resultaat` | Tekst, met JSON als export | [M06](./06-test.md#de-resultaatbestanden) | Antwoorden, score, tijd, samenvoegen met expliciete regels |
| `.widm-rol` | Tekst, met JSON als export | [M13](./13-mol-rollen.md#de-rolbestanden) | Persoonlijke rol, verloop, codecontrole zonder naam te lekken |
| JSON-export van resultaten | JSON | [M06](./06-test.md#de-resultaatbestanden) | Gepubliceerd schema, onbekende versie waarschuwt maar blijft leesbaar |

De tekstvorm blijft de bron voor een resultaat en een rol; JSON is een export
daarvan. Een sessie is juist één JSON-bestand, omdat hij bedoeld is om
machinaal te hervatten. Thema-assets en pakketcode zitten nooit in een sessie.

M02 is hiermee klaar. M03 begint bij de themamotor, M04 bij de
sessielevenscyclus, M06 bij de test en M13 bij de rolcheck. Elk begint bij
dezelfde ingang, dezelfde canonieke naam en hetzelfde geteste model.

## Tests

| Test | Bewijst |
|------|---------|
| `tests/widm-parser.test.ts` (31) | Koppen, subkoppen, records, waarden, fouten, limieten en round-trip |
| `tests/widm-roundtrip.test.ts` (13) | Golden file, round-trip, onbekende tools, canonieke export, 10.000 fuzz-fragmenten, 2 MB-limiet en 2.000 regels < 100 ms |
| `tests/widm-delen.test.ts` (3) | Deellink codeert UTF-8, weigert te grote tekst en ongeldige base64 |
| `tests/bestandsnamen.test.ts` (6) | Gestreepte extensies, aliassen, importacceptatie en exportnaam |
| `tests/widmpakket.test.ts` (6) | Echte zip, datapakket, kapotte zip, trustflow en starten met `.widm`-waarden |
| `tests/vorm.test.ts` (7) | Vormmodel, standaardwaarden, formulierwaarden, normalisatielijst en de schema-referentie |
| `tests/zip-schrijven.test.ts` (4) | Zip schrijven, bytes behouden, leeg pakket en onveilige paden |
| `tests/routes.test.ts` (10) | Editor- en wizardroute met en zonder deel-link |
| `tests/formaten-thema.test.ts` (7) | Tokens, defaults, thema.txt, zip, css, licentie en fouten |
| `tests/formaten-sessie.test.ts` (5) | Sessie-JSON, status, mol, versie en round-trip |
| `tests/formaten-resultaat.test.ts` (9) | Tekstvorm, JSON, schema, versie en samenvoegen |
| `tests/formaten-rol.test.ts` (6) | Rolbestand, verloop, codecontrole en JSON zonder geheimen |
| `tests/importer-formaten.test.ts` (5) | De vier bestandstypen door de echte importflow |
| `tests/editor-opslag.test.ts` (3) | Onbevestigde vormwijzigingen bewaren en teruglezen |
| `e2e/vorm-bewaren.spec.ts` (1) | Vormwijziging overleeft een routewissel en annuleren laat haar staan |
| `tests/golden/demo.widm` | De golden file is gelijk aan het referentievoorbeeld |

`bun run lint:pakketten` parseert elk meegeleverd `.widm` en `.widm-pakket`,
controleert op fouten en vergelijkt de round-trip. Het script zit in
`bun run check`. `bun run docs:referentie` schrijft
`docs/tools/referentie.md`; de dekkingstest faalt als een schemaveld of
voorbeeld ontbreekt.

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
- [x] Een kapot codepakket toont een blijvende foutkaart met "Opnieuw proberen"
  en laat de hub werken.
- [x] Een share-link van 12 KB werkt; daarboven verschijnt de bestandsfallback.
- [x] De parser is linear en heeft de limieten uit deze milestone.
- [x] De schema's zijn de enige bron voor validatie, serialisatie, de vormstand,
  de naslag en de toolreferentie.
- [x] `bun run lint:pakketten` keurt alle meegeleverde pakketten en
  voorbeelden.
- [x] De vormstand heeft voor elk schema-veld een label, fout en helpregel; een
  vormwijziging schrijft geldige `.widm`.
- [x] De codestand kan `code/main.js` openen, bewerken, toevoegen, verwijderen
  en het pakket opnieuw exporteren; een fout geeft een blijvende foutkaart.
- [x] Drag-and-drop en plakken gebruiken dezelfde importflow als de
  bestandskiezer.
- [x] De wizard maakt een geldig `.widm`, toont een controleoverzicht en kan
  downloaden of openen.
- [x] Vóór download of het verlaten van de vormstand toont de editor concreet
  welke commentaar, lege regels en schrijfwijzen veranderen; annuleren kan.
- [x] De naslagstand en `docs/tools/referentie.md` komen uit dezelfde schema's;
  de dekkingstest faalt bij een veld zonder documentatie.
- [x] Een `.widm-thema` met `thema.txt`, assets en optionele `thema.css`
  parseert, valideert en schrijft round-trip; onbekende tokens waarschuwen.
- [x] Een `.widm-sessie` met pakkettekst, spelers, mol, thema, resultaten en
  log schrijft en leest round-trip; een onbekende versie waarschuwt.
- [x] Een `.widm-resultaat` bestaat als tekst en als JSON; het JSON-schema is
  gepubliceerd en een onbekende versie blijft leesbaar.
- [x] Een resultaat voegt alleen toe aan de juiste sessie en speler; een
  dubbele inzending wordt nooit stil overschreven.
- [x] Een `.widm-rol` opent één persoonlijke rol, controleert sessie, verloop
  en code, en noemt bij een fout nooit de juiste naam of rol.
- [x] De JSON-export van een rol laat codes en geheimen standaard weg.
- [x] Elke import van de vijf formaten toont een samenvatting of de eerste
  fout met regelnummer.
- [x] Onbevestigde vormwijzigingen overleven het verlaten van de editor en een
  herlaad; de browserflow test dit.

## Risico's

| Risico | Gevolg | Maatregel |
|--------|--------|-----------|
| Grammar wordt te machtig | Gebruikers begrijpen het niet meer | Vier kopniveaus, één pijlvorm, geen nesting; het punt blijft "simpel" |
| `#` is verwarrend met commentaar | Verkeerd geparseerde bestanden | `//` is commentaar; `#` is altijd een kop; editor legt het uit |
| Stille normalisatie | Gebruiker verliest commentaar of volgorde | Wijzigingslijst tonen; tekststand is de baas |
| Vorm en tekst lopen uiteen | Twee manieren om hetzelfde te zeggen | Eén schema per tool; de vorm schrijft door dezelfde serializer |
| Schema's lopen uiteen | UI, docs en parser zeggen iets anders | Eén schema per tool, gegenereerde docs en tests |
| Pakketcode doet iets onverwachts | Gebruiker schrikt of raakt data kwijt | Duidelijke vertrouwensvraag, foutkaart, makkelijk verwijderen |
| Grote bestanden | Browser hangt | Ruime limieten en een lineaire parser |
| Code-pakket is niet offline | Verwachtingen kloppen niet | De core is offline; een pakket dat netwerk gebruikt, zegt dat in zijn leesmij |

## Open beslissingen

| Vraag | Default |
|-------|---------|
| Commentaar bewaren bij export? | Nee; canoniek exporteren, editor toont eerst de wijzigingen |
| Kaal getal bij duur | Minuten |
| Scheidingsteken voor lijsten | pipe-teken, met backslash-escape |
| Maximale bestandsgrootte | 2 MB |
| Share-linklimiet | 12 KB |
| Code-entry | `code/main.js`, gewoon script |
| Meerdere pakketten tegelijk open? | Nee; één actieve sessie per tab |
| Gestreepte of aaneengeschreven extensie? | Gestreept is canoniek; aaneengeschreven is een importalias |
| Zipcompressie bij export | Geen; de lezer ondersteunt stored en deflate |

## Relaties

- [M01 — Architectuur](./01-architectuur.md): de package-runtime en het
  toolcontract.
- [M03 — Thema's](./03-themas.md): het `.widm-thema`-formaat deelt de parser.
- [M04 — App en sessies](./04-app-en-sessies.md): het `.widm-sessie`-model.
- [M06 — Test](./06-test.md) en volgende tools vullen hun schema's in.
- [M15 — Pakketten](./15-pakketten.md): de galerij, print en versiebeheer.
- [M16 — Documentatie](./16-documentatie.md): de handleiding en de
  toolreferentie.
- [M17 — Kwaliteit](./17-kwaliteit.md): fuzz-, round-trip- en
  codepakket-tests.
- [ADR-0005](../adr/0005-widm-syntax-en-extensies.md): de kopsyntax en de
  extensies.
