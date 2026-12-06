# ADR-0005 · Kopsyntax zonder pijl en gestreepte bestandsextensies

**Status:** aangenomen · **Datum:** 2026-12-06 · **Milestone:** M02

## Context

De eerste grammar gebruikte één vorm voor alles:

```text
# Pakket => De Verdwenen Burgemeester
# Speler => Tiamo
# Speler => Noor
# Mol => Noor
# Opdracht => Het gemeentehuis
# Tool => Timer
Slot => hek
```

Dat werkt, maar heeft drie nadelen:

1. **Een kop is geen instelling.** `# Speler => Tiamo` ziet eruit als een
   sleutel met een pijl, terwijl de pijl hier "dit is de naam" betekent. De
  zelfde tekens betekenen op verschillende plekken iets anders.
2. **Herhalen is omslachtig.** Elke speler opent opnieuw `# Speler`. Je kunt
   niet in één keer zien waar de spelerslijst begint en eindigt.
3. **Subelementen bestaan niet.** Een speler heeft geen plek voor eigen
   gegevens; die zouden in dezelfde regel of in een zijsprong moeten.

Daarnaast gebruikt de maker in zijn andere frameworks een streepje in
samengestelde extensies (`.pq-thema`, `.pq-sessie`). `.widmthema` leest
minder prettig dan `.widm-thema`, vooral in een lijst met bestanden en in
documentatie.

De vraag bij M02 was daarom:

- mogen koppen gewoon het juiste woord zijn, zonder `=>`;
- mogen subkoppen subelementen en diepere configuratie aanduiden;
- is een streepje in de extensie leesbaarder, of geeft dat technische
  problemen;
- kunnen oude bestanden blijven werken.

## Besluit

### 1. Een kop is alleen een naam

Een kop begint met één of meer `#` en daarna een spatie. De rest van de regel
is de naam. Een `=>` in een kop is een fout (`HEADER_MET_PIJL`) met een
voorbeeld van de bedoelde vorm.

```text
# Spelers
## Tiamo
Kleur => groen

## Noor
```

De vier niveaus hebben een vaste betekenis:

| Niveau | Betekenis |
|--------|-----------|
| `#` | Sectie: `Pakket`, `Spelers`, `Mol`, `Opdrachten` |
| `##` | Element: speler, mol, opdracht |
| `###` | Tool binnen de opdracht |
| `####` | Record binnen de tool |

Een sleutel is en blijft `Sleutel => Waarde`. De pijl betekent nu onveranderlijk
"deze instelling heeft deze waarde".

### 2. Subkoppen dragen de structuur

De subkop is de primaire plek voor een subelement. Een speler is een `##`-kop;
zijn kleur, team en code staan eronder. Een opdracht is een `##`-kop; zijn
tools zijn `###`-koppen en zijn records `####`-koppen. De editor kan daardoor
een boom tonen zonder de tekst te herschrijven.

Voor de mol zijn er twee gelijkwaardige vormen, omdat er maar één mol is:

```text
# Mol
## Noor
```

of

```text
# Mol
Naam => Noor
```

### 3. Gestreepte extensies, oude namen als alias

Canoniek zijn:

```text
.widm
.widm-pakket
.widm-thema
.widm-sessie
.widm-resultaat
.widm-rol
```

De oude namen (`.widmpakket`, `.widmthema`, `.widmsessie`, `.widmresult`,
`.widmrol`) en `.zip` blijven importeerbaar. De app schrijft altijd de
gestreepte naam. Een onbekende extensie wordt als tekst geprobeerd, met een
waarschuwing.

## Waarom dit beter is

- **Eén betekenis per teken.** `#` is structuur, `=>` is een waarde. Je hoeft
  niet te raden of de pijl "naam" of "instelling" betekent.
- **Leesbaar als document.** Je ziet de spelerslijst, de opdrachten en de
  tools als koppen. Dat is precies hoe de maker zijn andere configuraties
  leest.
- **Ruimte voor groei.** Een speler, opdracht of record kan later een extra
  sleutel krijgen zonder de grammar te veranderen.
- **Minder ruis.** Vier spelers zijn vier regels `## naam` in plaats van vier
  keer `# Speler => naam`.
- **Betere foutmeldingen.** De parser weet op elk niveau wat er hoort. Een
  `###` zonder opdracht of een `####` zonder tool is een gerichte fout, geen
  algemene "onbekende regel".
- **Extensies lezen als woorden.** `.widm-thema` is in één oogopslag een
  themabestand; `.widmthema` leest als een typefout. Het streepje is ook de
  conventie in de andere frameworks van de maker, dus de app voelt vertrouwd.

## Gevolgen

### Positief

- De grammar is eenvoudiger uit te leggen: koppen zijn namen, sleutels zijn
  instellingen.
- De editor kan per niveau een andere controle en hulp bieden.
- Onbekende secties kunnen letterlijk bewaard blijven, omdat de kop de titel
  is en de regels eronder de inhoud.
- De documentatie, de schema's en de tests gebruiken dezelfde vier niveaus.

### Negatief en gemitigeerd

- **Bestaande bestanden breken.** Er is nog geen gepubliceerde versie en geen
  externe gebruiker; de demo-fixture en de golden file zijn bijgewerkt. De
  parser geeft bij een oude kop een concrete hint in plaats van een crash.
- **Meer regels voor veel spelers.** Dat is het doel: de lijst is nu een lijst.
  De editor kan spelers in één keer toevoegen.
- **Streepje in een bestandsextensie is ongebruikelijk.** Technisch is het
  geen probleem: het is een gewone punt in de naam, geen scheidingsteken voor
  de parser. De app vergelijkt de volledige naam, niet het laatste punt. De
  oude namen blijven werken, dus een gebruiker hoeft niets te wijzigen.
- **Twee extensies voor hetzelfde type.** De import kiezer accepteert beide;
  de export schrijft één canonieke naam. Dat is dezelfde aanpak als bij
  `.jpeg`/`.jpg`: één voorkeursnaam, meerdere ingangen.

## Alternatieven

| Alternatief | Waarom niet |
|-------------|-------------|
| Alles `# Soort => Waarde` laten | De pijl betekent twee dingen; subelementen hebben geen plek |
| `# Speler: Tiamo` | Lijkt op een tool-instantie (`### Timer: hoofdklok`) en houdt de pijl in de kop |
| JSON of YAML | Minder leesbaar voor de doelgroep; komma's, indentatie en quoting worden een eigen foutenbron |
| Alleen `.widmthema` houden | Leesbaarheid weegt zwaarder; de alias kost bijna niets |
| Alleen `.widm-thema` accepteren | Oude bestanden en gewoontes zouden onnodig breken |

## Implementatie

- `src/core/widm/parser.ts` leest koppen, niveaus, records en de fout
  `HEADER_MET_PIJL`.
- `src/core/widm/serialiseer.ts` schrijft de canonieke koppen en waarden.
- `src/core/bestandsnamen.ts` bevat de canonieke extensies, de aliassen en
  `IMPORT_ACCEPT`.
- `docs/formaten/widm.md` is de referentie.
- `tests/widm-parser.test.ts`, `tests/widm-roundtrip.test.ts` en
  `tests/bestandsnamen.test.ts` bewaken de afspraken.

## Gerelateerd

- [ADR-0001](./0001-naam-scope-licenties.md): naam, scope en licenties.
- [ADR-0002](./0002-toolcontract-en-package-runtime.md): het toolcontract.
- [M02 — Pakketformaat](../roadmap/02-pakketformaat.md).
