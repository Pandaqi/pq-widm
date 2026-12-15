# Het `.widm`-formaat

Dit is de naslag. Je hoeft deze pagina niet van begin tot eind te lezen. Begin
met [Een pakket maken](/handleiding/pakket-maken) als je nog nooit een pakket
hebt geschreven.

Een `.widm`-bestand beschrijft één avond: het pakket, de spelers, de mol en de
opdrachten met hun tools. Het is gewone tekst met `//`-commentaar. Je kunt het
in de editor van de app schrijven, maar ook in Notepad, VS Code of welke
teksteditor dan ook.

De rest van deze pagina is de referentie: elke sleutel, waarde, foutcode en
grens. Gebruik hem als je iets wilt opzoeken.

## Het belangrijkste idee

Er zijn twee soorten regels:

1. **Een kop** begint met één of meer `#` en daarna een spatie. De kop is
   **alleen een naam**. Er staat nooit een `=>` in een kop.
2. **Een instelling** is `Sleutel => Waarde`.

De kop vertelt *waar je bent*; de sleutel vertelt *wat je instelt*. Die twee
houden we bewust uit elkaar. Zo leest een bestand als een document:

```text
# Spelers
## Tiamo
Kleur => groen

## Noor
```

`# Spelers` opent de lijst. `## Tiamo` opent één speler. `Kleur => groen` hoort
bij Tiamo, tot de volgende `##` of `#`. Er is geen `# Speler => Tiamo` en geen
`# Speler: Tiamo` nodig; de naam staat gewoon in de kop.

### De vier kopniveaus

| Niveau | Vorm | Betekenis | Voorbeeld |
|--------|------|-----------|-----------|
| 1 | `# Sectie` | Een vaste sectie van het pakket | `# Pakket`, `# Spelers`, `# Mol`, `# Opdrachten` |
| 2 | `## Element` | Een speler, de mol of een opdracht | `## Tiamo`, `## Het gemeentehuis` |
| 3 | `### Tool` | Een tool binnen de huidige opdracht | `### Timer`, `### Test` |
| 4 | `#### Eigenschap` | Eén eigenschap binnen de huidige tool | `#### Wie is de mol?` |

Dieper dan vier niveaus bestaat niet. Een `#####`-kop is een fout (`TE_DIEP`).

### Wat er gebeurt bij een fout in een kop

Een kop met een pijl is de meest voorkomende vergissing. De parser stopt niet,
maar meldt het met een concreet voorbeeld:

```text
# Speler => Tiamo
```

```text
Regel 1: Een kop bevat geen "=>"; "Speler => Tiamo" is een kop met een pijl.
Gebruik `# Spelers` en zet elke naam op een eigen subkop.
Voorbeeld:
# Spelers
## Tiamo
```

De code is `HEADER_MET_PIJL`. De parser meldt de fout en slaat de kop over; de rest van het bestand blijft
zichtbaar in de editor. Een ongeldige kop opent dus geen sectie en kan later
niet als een dubbele sectie opduiken.

Andere kopfouten:

| Code | Wanneer |
|------|---------|
| `HEADER_MET_PIJL` | Een kop bevat `=>` |
| `KOP_ZONDER_SPATIE` | `##Tiamo` in plaats van `## Tiamo` |
| `LEGE_KOP` | Alleen hekjes, geen naam |
| `TE_DIEP` | Vijf of meer hekjes, of een kop die niet bij de sectie past |
| `SUBHEADER_NIET_TOEGESTAAN` | Een `##` onder `# Pakket` |
| `SUBHEADER_ZONDER_HEADER` | Een `###` zonder opdracht, of een `####` zonder tool |
| `SUBHEADER_ZONDER_SECTIE` | Een sleutel vóór de eerste `#`-sectie |
| `SUBHEADER_NODIG` | Een sleutel direct onder `# Spelers` of `# Opdrachten` |

## Basisregels

- Het bestand is UTF-8. Een BOM en Windows-regelafbrekingen (`CRLF`) mogen.
- Een regel met alleen witruimte wordt overgeslagen.
- **Commentaar** is een regel die met `//` begint. Er is geen inline
  commentaar, zodat `https://…` en `#1f5c40` veilig blijven.
- Een **sleutel** is `Sleutel => Waarde`. De waarde begint na de eerste `=>`;
  latere pijlen horen bij de waarde.
- Sleutels zijn **case-insensitive** en negeren spaties: `AantalSpelers`,
  `aantal spelers` en `AANTALSPELERS` zijn hetzelfde. Hetzelfde geldt voor
  sectienamen en toolnamen.
- **Eigenschappen** zijn koppen op niveau 4. Hun velden staan eronder.
- **Onbekende sleutels** geven een waarschuwing en worden bewaard in `extra`.
  De parser probeert een "bedoelde je …?"-hint te geven.
- **Onbekende tools** geven een waarschuwing. De tool blijft in het pakket
  staan, maar heeft geen eigen velden. Een pakkettool moet zich eerst via
  `code/main.js` registreren.
- **Onbekende secties** geven een waarschuwing. De inhoud wordt letterlijk
  bewaard en bij export teruggeschreven, zodat een nieuwer bestand niet
  stukgaat.
- **Dubbele sleutels** in hetzelfde blok: de laatste wint, met een
  waarschuwing. **Dubbele eigenschappen** met dezelfde naam: de eerste blijft, met
  een waarschuwing.

## Waarden

| Type | Schrijfwijze | Intern |
|------|--------------|--------|
| `tekst` | Eén regel | string |
| `tekstblok` | `Sleutel => tekst`, `Sleutel => regel 1 | regel 2` of `Sleutel =>` met ingesprongen regels | string met regeleinden |
| `getal` | `3`, `2,5`, `-1` | number |
| `duur` | `500ms`, `90s`, `20m`, `1u30m`, `2:30`, `1:02:03` | milliseconden |
| `jaNee` | `Ja`, `Nee`, `Waar`, `Onwaar`, `Aan`, `Uit`, `true`, `false`, `1`, `0` | boolean |
| `keuze` | Eén van de waarden uit het schema, case-insensitive | canonieke string |
| `lijst` | `A \| B \| C` | string[] |
| `kleur` | `#1f5c40`, `#abc` of een kleurnaam | genormaliseerde hex of naam |
| `verwijzing` | Naam of id van een speler, tool of eigenschap | string, later gevalideerd |

Een **kaal getal** bij een duur betekent minuten: `20` is twintig minuten.
`2:30` is twee minuten en dertig seconden. `1:02:03` is een uur, twee minuten
en drie seconden. `u` en `h` betekenen beide uur; `ms`, `s` en `m` zijn
milliseconden, seconden en minuten.

Een **tekstblok** begint direct achter de pijl. Een letterlijke `\n` en een
` | ` met spaties eromheen breken de regel. Zonder tekst na de pijl leest de
app de ingesprongen regels eronder. Dat stopt bij de eerste regel die niet is
ingesprongen. De gemeenschappelijke inspringing wordt verwijderd; lege regels
blijven bewaard. De oude notatie `Sleutel => >` met een blok eronder blijft
werken. Een tekstblok mag met `#` of `=>` beginnen: alles tussen de blokregels
is letterlijk tekst.

Een **lijst** splitst op `|`. Witruimte rond de items verdwijnt. Een
letterlijke pipe schrijf je als `\|`. Een lijst die zelf met `>` of een
aanhalingsteken begint, zet je tussen dubbele aanhalingstekens:
`Troeven => ">joker | >vrijstelling"`.

Ook losse tekst mag tussen dubbele of enkele aanhalingstekens staan. Dat is
nuttig als een waarde met `>` of met witruimte begint. De aanhalingstekens
horen niet bij de waarde.

Een **lege waarde** betekent "niet gezet", behalve bij een lijst: dan is het
een lege lijst. Een verplicht veld zonder waarde geeft `VERPLICHT_VELD`, maar
blokkeert het laden niet.

## Sectie `# Pakket`

Verplicht en één keer. Zonder deze sectie meldt de parser `GEEN_PAKKET` en is
de rest van het bestand niet bruikbaar. Onder `# Pakket` staan alleen sleutels;
een subkop is hier een fout.

| Sleutel | Type | Verplicht | Betekenis |
|---------|------|-----------|-----------|
| `Naam` | tekst | ja | Naam van de avond |
| `Versie` | getal | nee | Formaatversie; nu `1` |
| `Thema` | tekst | nee | Naam van het thema; standaard `basis` |
| `DigitaleTools` | ja/nee | nee | Lobby, deelnemerslijst en verbinding aan; standaard `Nee` |
| `Spelleider` | tekst | nee | Naam van de organisator |
| `Beschrijving` | tekstblok | nee | Korte uitleg |
| `AantalSpelers` | getal | nee | Verwacht aantal; een afwijking is een waarschuwing |
| `Duur` | duur | nee | Verwachte duur van de avond |
| `Bijgewerkt` | datum | nee | `YYYY-MM-DD`; een ongeldige datum is een waarschuwing |

Een onbekende sleutel in dit blok is een waarschuwing en wordt bewaard.

## Sectie `# Spelers`

Elke speler is een subkop met alleen de naam. Daaronder staan optionele
sleutels.

```text
# Spelers
## Tiamo
Kleur => groen
Team => rood

## Noor
Kleur => blauw
```

| Sleutel | Type | Betekenis |
|---------|------|-----------|
| `Kleur` | kleur | Kleur in de app en op het scherm |
| `Team` | tekst | Teamnaam, voor teamopdrachten |
| `Code` | tekst | Persoonlijke code voor de rolcheck |

Een sleutel direct onder `# Spelers`, zonder `##`-kop, geeft
`SUBHEADER_NODIG` met het voorbeeld hierboven. Een speler zonder naam geeft
`LEGE_NAAM`. Een dubbele naam is een waarschuwing; de eerste blijft staan.

`# Speler` (enkelvoud) is een informeel alias voor `# Spelers`. De canonieke
vorm is meervoud.

## Sectie `# Mol`

De mol is één speler. Er zijn twee gelijkwaardige vormen:

```text
# Mol
## Noor
```

of, als je liever met sleutels werkt:

```text
# Mol
Naam => Noor
```

De naam moet bij de spelers staan. Anders volgt `MOL_NIET_GEVONDEN`, met de
vraag of de speler ontbreekt of de naam verkeerd is. Twee keer een mol geeft
`DUBBELE_MOL`; de laatste naam telt.

## Sectie `# Opdrachten`

Elke opdracht is een `##`-kop met de naam. Daaronder staan de instellingen van
de opdracht en één of meer tools.

```text
# Opdrachten
## Het gemeentehuis
Intro => >
  De burgemeester is verdwenen. Jullie hebben twintig minuten.
Pot => 500

### Timer
Duur => 20m
Aftellen => Ja
```

| Sleutel | Type | Betekenis |
|---------|------|-----------|
| `Intro` | tekstblok | Introductie voor de spelleider of het scherm |
| `Pot` | getal | Bedrag dat deze opdracht aan de pot toevoegt |

Een sleutel direct onder `# Opdrachten`, zonder `##`-kop, geeft
`SUBHEADER_NODIG`. De volgorde van de `##`-koppen is de volgorde van de avond.
`# Opdracht` (enkelvoud) is een informeel alias.

### `### Tool`

Een toolkop noemt de toolnaam. De canonieke namen staan in de tabel
hieronder. Een tool zonder opdracht komt in de impliciete opdracht
"Hele avond"; zo blijven korte bestanden mogelijk.

```text
### Timer
Duur => 20m

### Timer: hoofdklok
Duur => 5m
```

De tekst achter de dubbele punt is de **instantienaam**. Daarmee kun je
dezelfde tool meerdere keren in één opdracht gebruiken. Zonder dubbele punt
is de instantienaam gelijk aan de toolnaam.

| Canoniek | Betekenis |
|----------|-----------|
| `Timer` | Klok, fasen en aftellen |
| `Test` | Vragen, antwoorden en scores |
| `Schermen` | Projecties en scènes |
| `Code` | Sloten en invoervelden |
| `Portofoon` | Chat binnen de sessie |
| `Hoofdkwartier` | Camera's en audio (v1.1) |
| `Mol` | Geheimen en molopdrachten |
| `Spelleider` | Draaiboek en bediening |

Een pakkettool gebruikt de id die `code/main.js` registreert, of de naam die
de tool zichzelf geeft. De parser kent die naam pas na de twee-fasenload: eerst
registreert de code zijn schema's, daarna leest de parser het tekstbestand.
Zonder die registratie is de tool onbekend (`ONBEKENDE_TOOL`) en blijven haar
sleutels in `extra` staan.

### `#### Eigenschap`

Een eigenschap is één vraag, scherm, slot of hint. De kop op niveau 4 is de naam
van het eigenschap.

```text
### Test
#### Wie verliet als eerste de kamer?
Antwoorden => Tiamo | Noor | Bram | Jada
Correct => Noor
```

Heeft een tool **één eigenschapssoort**, dan is de naam gewoon de kop. Heeft een
tool **meerdere eigenschapssoorten**, dan schrijf je `Soort: naam`:

```text
### Mol
#### Hint: kluis
Hint => Tel de jaartallen op de poster op.
Voor => Noor

#### Geheim: sleutel
Geheim => De sleutel
Voor => Noor
Tekst => Leg de sleutel in de kluis.
```

De soortnaam is de starter uit het schema (`Vraag`, `Scherm`, `Slot`, `Hint`,
`Geheim`, …). Zonder soort voor de dubbele punt geeft de parser
`EIGENSCHAPSSOORT_NODIG` en gebruikt hij de eerste soort; de rest van de kop wordt
de naam. Een eigenschap onder een tool zonder eigenschappen geeft `GEEN_EIGENSCHAPSSOORT`.

Een dubbele eigenschapsnaam binnen dezelfde tool en soort geeft `DUBBELE_NAAM`; de
eerste blijft staan. Een eigenschap onder een **onbekende** tool (zonder schema)
wordt als generiek eigenschap bewaard, met zijn sleutels in `extra`. Zo gaat een
pakkettool zonder geladen code niet verloren.

## Verwijzingen en controle

Na het lezen controleert de parser:

- of de mol een speler is (`MOL_NIET_GEVONDEN`);
- of namen in `Volgorde` echt eigenschappen van die tool zijn
  (`VERWIJZING_NIET_GEVONDEN`);
- of een `Correct`-antwoord in de lijst met antwoorden staat
  (`ANTWOORD_NIET_IN_LIJST`);
- of verplichte velden aanwezig zijn (`VERPLICHT_VELD`);
- of `AantalSpelers` klopt met het aantal `##`-koppen (`AANTAL_SPELERS`);
- of de versie niet hoger is dan de app kent (`TOEKOMSTIGE_VERSIE`);
- of `Bijgewerkt` een geldige datum is (`ONGELDIGE_DATUM`).

Een fout blokkeert het starten niet: de editor en de hub tonen de melding en
laten de gebruiker beslissen. Zo blijft een bijna-goed pakket bruikbaar.

## Grenzen

| Limiet | Waarde | Gedrag |
|--------|--------|--------|
| Bestandsgrootte | 2 MB | Eén `LIMIET`-fout, niets gelezen |
| Regels | 2.000 | Eén `LIMIET`-fout, niets gelezen |
| Eigenschappen | 500 | De rest wordt niet gelezen, met een fout |
| Opdrachten | 200 | De rest wordt niet gelezen, met een fout |

Deze grenzen zijn er voor snelheid en opslag, niet als beveiligingsgrens. Een
bestand van 2.000 regels parseert ruim binnen 100 ms.

## Serialisatie

`serialiseerWidm(pakket)` schrijft een canoniek bestand:

- vaste volgorde: `# Pakket`, `# Spelers`, `# Mol`, `# Opdrachten`, onbekende
  secties;
- elke speler, opdracht, tool en eigenschap als eigen blok, met één lege regel
  ertussen;
- commentaar en lege regels worden niet bewaard;
- sleutels krijgen de labelnaam uit het schema, zonder spaties
  (`AantalSpelers`, `TijdZichtbaar`);
- onbekende sleutels en onbekende secties worden bewaard;
- duurwaarden worden leesbaar geschreven (`20m`, `1u30m`, `500ms`);
- een waarde die met `>` of een aanhalingsteken begint, komt tussen
  aanhalingstekens.

De round-trip-eis is **waarden-gelijk**, niet byte-gelijk:

```text
parse(serialiseer(parse(tekst))) === parse(tekst)
```

Commentaar, lege regels en de volgorde van sleutels mogen normaliseren.
Waarden, eigenschappen, verwijzingen en onbekende delen niet.

## Bestandsnamen

De canonieke extensies hebben een streepje tussen `widm` en het soort. De oude
aaneengeschreven namen blijven importeerbaar als alias.

| Extensie | Inhoud | Import | Export |
|----------|--------|--------|--------|
| `.widm` | Eén tekstpakket | Openen, valideren, starten of bewerken | Canoniek tekstbestand |
| `.widm-pakket` | Zip met `pakket.widm`, optioneel `code/`, thema en assets | Pakket openen; bij code eerst de vertrouwensvraag | Ja, uit de codestand van de editor |
| `.widm-thema` | Zip met `thema.txt`, optioneel `thema.css`, fonts en beelden | Lezen, valideren, toepassen en bewaren | Zip uit de thema-editor |
| `.widm-sessie` | JSON met pakkettekst, spelers, mol, thema, resultaten en log | Lezen, valideren, openen en hervatten; bewaren in `localStorage` | Ja, zonder thema-assets en code |
| `.widm-resultaat` | Tekst met antwoorden, score en tijd; JSON is een export | Lezen, valideren en aan de passende sessie toevoegen | Ja, vanuit de spelerstool |
| `.widm-rol` | Tekst met één persoonlijke rol; JSON is een export | Lezen en op sessie, verloop en code controleren | Ja, door de host gegenereerd |

De vijf uitwisselingsformaten hebben allemaal een model, parser, schrijver en
round-trip. De import leest en controleert ze en toont een samenvatting of de
eerste fout met regelnummer. Zie [het thema](/formaten/thema),
[de sessie](/formaten/sessie), [het resultaat](/formaten/resultaat) en
[de rol](/formaten/rol).

Aliassen: `.widmpakket`, `.widmthema`, `.widmsessie`, `.widmresult`,
`.widmrol` en `.zip`. De app schrijft altijd de gestreepte naam. Een onbekende
extensie wordt als tekst geprobeerd, met een waarschuwing.

## Volledig voorbeeld

```text
// Proefpakket voor de demo-avond.

# Pakket
Naam => De Verdwenen Burgemeester
Versie => 1
Bijgewerkt => 2026-12-06
Thema => widm
Spelleider => Tiamo
Beschrijving => >
  Een korte demo-avond voor vier spelers.
AantalSpelers => 4
Duur => 75m

# Spelers
## Tiamo
Kleur => groen

## Noor
Kleur => blauw

## Bram
## Jada

# Mol
## Noor

# Opdrachten
## Het gemeentehuis
Intro => >
  De burgemeester is verdwenen. Jullie hebben twintig minuten
  om zijn laatste code te vinden.
Pot => 500

### Timer
Duur => 20m
Aftellen => Ja
Interactief => Stop
Alarm => Ja
Waarschuwing => 2m

### Code
Volgorde => hek | kluis

#### Slot: hek
Tekst => Voer de code van het hek in.
Code => 4711
Pogingen => 3

#### Slot: kluis
Tekst => De kluis vraagt om vier cijfers.
Code => 1932
Pogingen => 2

## De Test
### Test
Naam => De test van aflevering 1
Modus => Live
Punten => 1

#### Wie verliet als eerste de kamer?
Antwoorden => Tiamo | Noor | Bram | Jada
Correct => Noor
```

Het grotere referentievoorbeeld met vier tools en zeven eigenschappen staat in
`src/core/widm/voorbeeld.ts` en is de golden file `tests/golden/demo.widm`.
Het voorbeeld hierboven is een compacte variant met dezelfde grammar.

## Versiebeleid

- De huidige grammar is **versie 1**.
- Tot v1.0 mag de grammar wijzigen; elke wijziging werkt `tests/golden/` en
  dit document bij.
- Na v1.0 komen alleen nieuwe optionele sleutels. Een betekeniswijziging
  krijgt een nieuwe sleutel.
- Een bestand met een hogere versie geeft `TOEKOMSTIGE_VERSIE` en wordt zo ver
  mogelijk gelezen; onbekende delen blijven bewaard.

## Voor ontwikkelaars

- **Versie:** 1.
- **Parser en serializer:** `src/core/widm/`.
- **Schema's:** `src/core/widm/schemas.ts` zijn de enige bron voor validatie,
  serialisatie, de vormstand en de [toolreferentie](/tools/referentie).
- **Round-trip:** waarden-gelijk, niet byte-gelijk. Commentaar, lege regels en
  de volgorde van sleutels mogen normaliseren; waarden, eigenschappen, verwijzingen
  en onbekende delen niet.
- **Tests:** `tests/widm-parser.test.ts`, `tests/widm-roundtrip.test.ts`,
  `tests/widmpakket.test.ts` en `tests/golden/demo.widm`.

## Relaties

- [Architectuur](/architectuur#toolcontract): het toolcontract en de twee-fasenload
  voor pakketcode.
- [Toolreferentie](/tools/referentie): alle sleutels per tool.
