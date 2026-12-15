# Een pakket maken

Je wilt je eigen avond maken. Dat kan zonder programmeerkennis: je vult
formulieren in of typt een paar regels, en de app controleert ze.

## Zo begin je

1. Open **Editor** in de app.
2. Kies **Vorm** als je formulieren wilt invullen, of **Tekst** als je zelf
   wilt typen.
3. Kijk rechts naar de meldingen. Er zou geen rode fout moeten staan.
4. Klik op **Download .widm** om je avond te bewaren.

De vormstand is de makkelijkste route. De tekststand geeft je alle controle. Ze
werken op hetzelfde pakket: je kunt altijd wisselen.

Wil je een kant-en-klare vorm? De [opdrachtbibliotheek](/tools/opdrachten) heeft
36 kaarten met een werkend fragment. Kopieer een fragment en plak het in je
pakket. Daarna pas je de namen, de codes en de locaties aan.

## Snel beginnen met de wizard

Wil je niet eerst nadenken over de vorm van het bestand? De wizard maakt een
werkend skelet.

1. Ga naar **Home** en kies **Nieuwe avond maken**.
2. Vul de naam en de duur in.
3. Zet elke speler op een eigen regel.
4. Voeg opdrachten toe en kies per opdracht de tools.
5. Kies een thema en controleer het resultaat.
6. Kies **Open de avond** of **Download .widm**.

Daarna kun je verder werken in de editor. De wizard maakt een skelet, geen
volledig verhaal.

## Online of handmatig spelen

De digitale lobby staat standaard uit. Dat is bewust: de meeste avonden kun je
volledig handmatig doen, met spelers die je zelf invoert en een pot die je zelf
bijhoudt. Lobby, deelnemerslijst, kamercode en verbinding blijven dan weg.

Wil je wel met telefoons of schermen spelen? Zet **Digitale lobby** aan op de
pakketpagina of in stap 1 van de startwizard. In de tekst zet je:

```text
# Pakket
Naam => Mijn avond
DigitaleTools => Ja
```

Zonder deze regel, of met `DigitaleTools => Nee`, blijft alles digitaal uit.
Je kunt de keuze later altijd aanpassen.

## Het kleinste werkende pakket

Dit is genoeg voor een geldig pakket:

```text
# Pakket
Naam => Mijn avond
```

Alleen een pakketnaam is genoeg. Spelers, een mol, opdrachten en tools zijn
optioneel. De editor geeft geen fouten. Voeg daarna toe wat je nodig hebt.

## Twee soorten regels

Alles in een pakket is één van deze twee:

1. **Een kop** begint met `#` en een spatie. De kop is alleen een naam.
2. **Een instelling** is `Sleutel => Waarde`.

Een kop bevat **nooit** een pijl. Schrijf dus niet `# Speler => Tiamo`, maar:

```text
# Spelers
## Tiamo
```

De kop vertelt waar je bent; de sleutel vertelt wat je instelt. Daardoor leest
een pakket als een document en kan de editor je bij de juiste regel wijzen.

## De vier niveaus

| Niveau | Vorm | Waarvoor | Voorbeeld |
|--------|------|----------|-----------|
| 1 | `# Sectie` | Vaste sectie | `# Pakket`, `# Spelers`, `# Mol`, `# Opdrachten` |
| 2 | `## Element` | Speler, mol of opdracht | `## Tiamo`, `## Het gemeentehuis` |
| 3 | `### Tool` | Tool binnen de opdracht | `### Timer`, `### Test` |
| 4 | `#### Eigenschap` | Vraag, scherm, slot of hint | `#### Wie is de mol?` |

Dieper dan vier niveaus bestaat niet. Een `#####`-kop is een fout.

## Een vollediger voorbeeld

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

## De Test
### Test
Naam => De test van aflevering 1
Modus => Live
Punten => 1

#### Wie verliet als eerste de kamer?
Antwoorden => Tiamo | Noor | Bram | Jada
Correct => Noor
```

Let op de lege regels: ze maken het bestand leesbaar, maar zijn niet
verplicht. Commentaar begint met `//` aan het begin van een regel. Er is geen
commentaar aan het einde van een regel, zodat `https://…` en `#1f5c40` veilig
blijven.

## De secties

### `# Pakket`

Verplicht en precies één keer. Hier staan de naam, de versie, het thema, de
spelleider, de hostcode, de beschrijving, het verwachte aantal spelers, de duur
en de datum. Alleen `Naam` is verplicht.

```text
# Pakket
Naam => De Verdwenen Burgemeester
AantalSpelers => 4
Duur => 75m
Hostcode => 1234
```

`Hostcode` is een code van vier cijfers. De spelleider gebruikt hem voor de
hoststand van het molboekje en voor de verborgen uitslag van de knop. Zonder
deze regel kiest de eerste bezoeker een code.

Een onbekende sleutel is een waarschuwing en blijft bewaard. Een subkop onder
`# Pakket` is een fout: gebruik alleen sleutels.

### `# Spelers`

Elke speler is een `##`-kop met alleen de naam. Daaronder staan optionele
sleutels zoals `Kleur`, `Team` en `Code`.

```text
# Spelers
## Tiamo
Kleur => groen
Team => rood

## Noor
Kleur => blauw
```

Je mag de spelers ook in het pakketblok zetten. Dat is handig voor een korte
lijst:

```text
# Pakket
Naam => Mijn avond
Spelers => Tiamo | Noor | Bram
```

Een sleutel direct onder `# Spelers` is een fout (`SUBHEADER_NODIG`). Een
speler zonder naam geeft `LEGE_NAAM`; een dubbele naam is een waarschuwing en
de eerste blijft staan.

### `# Mol`

De mol is één speler. Dat mag met een subkop of met een sleutel:

```text
# Mol
## Noor
```

of:

```text
# Mol
Naam => Noor
```

Je mag de mol ook in het pakketblok noemen:

```text
# Pakket
Naam => Mijn avond
Spelers => Tiamo | Noor
Mol => Noor
```

Of bij de speler zelf:

```text
# Spelers
## Tiamo
Mol => Ja
## Noor
Mol => Nee
```

De naam moet bij de spelers staan. Anders krijg je `MOL_NIET_GEVONDEN`. Twee
keer een mol geeft een waarschuwing; de laatste naam telt.

### `# Opdrachten`

Elke opdracht is een `##`-kop. Daaronder staan `Intro`, `Pot` en één of meer
tools.

```text
# Opdrachten
## Het gemeentehuis
Intro => >
  De burgemeester is verdwenen.
Pot => 500

### Timer
Duur => 20m
```

De volgorde van de `##`-koppen is de volgorde van de avond. Een opdracht
zonder eigen kop komt in de impliciete opdracht **Hele avond**; zo blijven
korte bestanden mogelijk.

### `### Tool`

Een toolkop noemt de tool. De ingebouwde namen staan in de
[toolreferentie](/tools/referentie). De meest gebruikte zijn `Timer`, `Test`,
`Schermen`, `Executie`, `Code`, `Portofoon`, `Hoofdkwartier`, `Rollen`,
`Spelleider`, `Pot en penningmeester`, `Troeven`, `Afvallers`, `Inzendingen`,
`Verhoor`, `Biecht`, `Molboekje`, `Knop`, `Hints`, `Media` en `Productie`.

Elke tool heeft een eigen scherm. Het Productie-blok lees je in de
[productiehandleiding](/handleiding/productie). De oude brede namen `Spellen`,
`Foto` en `Video` blijven werken.

Met een dubbele punt geef je een instantie een eigen naam:

```text
### Timer: hoofdklok
Duur => 5m
```

Zo kun je dezelfde tool meerdere keren in één opdracht gebruiken.

### `#### Eigenschap`

Een eigenschap is één vraag, scherm, slot of hint. De kop is de naam. Heeft een
tool meerdere eigenschapssoorten, zet dan de soort voor de dubbele punt:

```text
### Rollen
#### Hint: kluis
Hint => Tel de jaartallen op de poster op.
Voor => Noor

#### Geheim: sleutel
Geheim => De sleutel
Voor => Noor
Tekst => Leg de sleutel in de kluis.
```

De soortnamen staan in de beschrijving van de tool. Zonder soort gebruikt de
app de eerste soort en geeft hij `EIGENSCHAPSSOORT_NODIG`.

## Waarden

| Type | Voorbeeld | Opmerking |
|------|-----------|-----------|
| Tekst | `Kleur => groen` | Eén regel |
| Tekstblok | `Intro => eerste regel | tweede regel` of `Intro =>` met ingesprongen regels | Regeleinden blijven bewaard |
| Getal | `Pot => 500`, `2,5`, `-1` | Nederlandse komma mag |
| Duur | `500ms`, `90s`, `20m`, `1u30m`, `2:30` | Kaal getal = minuten |
| Ja/nee | `Ja`, `Nee`, `Waar`, `Onwaar`, `Aan`, `Uit` | Case-insensitive |
| Keuze | Eén waarde uit de beschrijving van de tool | Case-insensitive |
| Lijst | `A \| B \| C` | `\|` voor een letterlijke pipe |
| Kleur | `#1f5c40`, `#abc`, `groen` | Hex of bekende naam |
| Verwijzing | Naam of id van speler, tool of eigenschap | Later gecontroleerd |

Een lege waarde betekent "niet gezet", behalve bij een lijst: dan is het een
lege lijst. Een verplicht veld zonder waarde geeft `VERPLICHT_VELD`.

## Veelgemaakte fouten

| Melding | Wat er misgaat | Oplossing |
|---------|----------------|-----------|
| `HEADER_MET_PIJL` | `# Speler => Tiamo` | `# Spelers` en `## Tiamo` |
| `KOP_ZONDER_SPATIE` | `##Tiamo` | `## Tiamo` |
| `LEGE_KOP` | Alleen hekjes | Zet een naam achter de hekjes |
| `TE_DIEP` | `#####` of een kop die niet past | Gebruik maximaal vier niveaus |
| `SUBHEADER_NODIG` | Sleutel direct onder `# Spelers` | Zet eerst `## Naam` |
| `SUBHEADER_ZONDER_HEADER` | `### Timer` zonder opdracht | Zet eerst `## Opdrachtnaam` |
| `SUBHEADER_ZONDER_SECTIE` | Sleutel vóór de eerste `#` | Begin met `# Pakket` |
| `GEEN_PAKKET` | Geen `# Pakket` | Voeg de pakketsectie toe |
| `MOL_NIET_GEVONDEN` | De mol staat niet bij de spelers | Voeg de speler toe of verbeter de naam |
| `VERPLICHT_VELD` | Een verplicht veld ontbreekt | Vul de waarde in |
| `ONGELDIG_GETAL` | Letters bij een getal | Gebruik cijfers, eventueel met komma |
| `ONGELDIGE_DUUR` | `twintig minuten` | Gebruik `20m` of `20` |
| `ONGELDIGE_KLEUR` | Een onbekende kleur | Gebruik hex of een bekende naam |
| `ANTWOORD_NIET_IN_LIJST` | `Correct` staat niet bij `Antwoorden` | Verbeter de spelling of de lijst |

Een fout blokkeert het laden niet. De editor en de hub tonen de melding en
laten jou beslissen. Zo blijft een bijna-goed pakket bruikbaar.

## Grenzen

| Limiet | Waarde |
|--------|--------|
| Bestandsgrootte | 2 MB |
| Regels | 2.000 |
| Eigenschappen per pakket | 500 |
| Opdrachten per pakket | 200 |

Bij overschrijding geeft de app één duidelijke `LIMIET`-melding. De grenzen
zijn er voor snelheid, niet als beveiligingsgrens.

## Een pakket met code

Een pakketmap kan naast de tekst ook code, een thema en afbeeldingen bevatten.
Alleen de pakketmap kan code bevatten; een los tekstbestand is altijd tekst.

::: danger Code is niet sandboxed
De app voert de code uit zonder sandbox en zonder scanner. Importeer alleen
pakketten van makers die je vertrouwt. De app vraagt altijd eerst toestemming,
maar die vraag is geen beveiligingsgrens.
:::

Je kunt de code bekijken en aanpassen in de codestand van de editor. De
technische afspraken staan in [het toolcontract](/architectuur#toolcontract).

## Controleren en bewaren

1. Open de editor en plak of open je tekst.
2. Los de rode fouten op. Waarschuwingen mag je bewust laten staan.
3. Klik op **Download .widm** voor een schoon bestand.
4. Bewaar dat bestand in je eigen map of repository.

Voor het downloaden zie je welke regels veranderen. Je kunt annuleren en je
tekst eerst zelf aanpassen.

## Verder lezen

- [Het volledige `.widm`-formaat](/formaten/widm)
- [De editor](/handleiding/editor)
- [Importeren](/handleiding/importeren)
- [Veelgestelde vragen](/handleiding/veelgestelde-vragen)

## Voor ontwikkelaars

De tekstvorm is de bron van waarheid. De app leest hem, controleert hem en
schrijft hem canoniek terug. De round-trip is **waarden-gelijk**, niet
byte-gelijk:

```text
parse(serialiseer(parse(tekst))) === parse(tekst)
```

Commentaar, lege regels en de volgorde van sleutels mogen normaliseren.
Waarden, eigenschappen, verwijzingen en onbekende delen niet. De schema's in
`src/core/widm/schemas.ts` zijn de enige bron voor validatie, serialisatie, de
vormstand en de naslag.
