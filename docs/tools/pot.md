# Pot en penningmeester

Je wilt bijhouden hoeveel geld de groep samen heeft en wie dat geld beheert.
Dit hulpmiddel doet alleen dat. De pot, de penningmeester en elke boeking staan
op één plek. Op het dashboard zie je de pot en de penningmeester altijd terug.

De kortste route: zet een `### Pot en penningmeester`-blok in je pakket, open de
tool en boek je eerste bedrag bij de pot.

## Wanneer gebruik je dit

- **Elke opdracht levert geld op.** Je voegt na elke opdracht het bedrag toe aan
  de pot en ziet meteen hoe ver de groep is.
- **Iemand is penningmeester.** Je kiest één speler die het geld beheert. De naam
  staat op het dashboard, zodat iedereen weet bij wie je moet zijn.
- **Een speler moet betalen.** Je boekt een boete of schuld van een speler naar
  de pot, met een korte reden erbij.

## Zo gebruik je het

1. Open de tool via **Home** of via je pakket.
2. Controleer de munteenheid en het doelbedrag.
3. Kies de penningmeester.
4. Vul een bedrag en een reden in en druk op **Bedrag bij de pot**.
5. Met **Naar een speler** verplaats je geld van de pot naar iemand.
6. Elke boeking komt in de lijst met mutaties te staan.

Je kunt niets onder nul boeken. De app weigert een bedrag dat niet kan en legt
uit waarom.

## Voorbeeld

```text
### Pot en penningmeester
Naam => De pot
Munteenheid => euro
PotDoel => 5000
Penningmeester => Noor

#### Schuld: Bram
Speler => Bram
Bedrag => 100

#### Transactie: startpot
Van => bank
Naar => pot
Bedrag => 1000
Reden => Start van de avond
```

## Sleutels

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Naam` | tekst | Pot | Naam van het blok in het draaiboek. |
| `Munteenheid` | tekst | `euro` | Het woord achter een bedrag. |
| `PotDoel` | getal | `0` | Het bedrag dat jullie willen halen. Nul verbergt de balk. |
| `Penningmeester` | tekst | leeg | De speler die het geld beheert. |

### Schuld

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Speler` | tekst | leeg | De speler die geld schuldig is. |
| `Bedrag` | getal | `0` | Hoeveel deze speler nog moet betalen. |

### Transactie

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Van` | tekst | leeg | Waar het geld vandaan komt. |
| `Naar` | tekst | leeg | Waar het geld naartoe gaat. |
| `Bedrag` | getal | `0` | Hoeveel geld er verplaatst. |
| `Reden` | tekst | leeg | Korte uitleg bij de boeking. |

## Samen met de andere spellen

De pot is één gedeelde stand. De tools **Troeven**, **Veiling**, **Koffers** en
**Bommen** gebruiken dezelfde pot. Je hoeft de pot dus maar op één plek te
vullen. De pot op het dashboard komt uit dezelfde stand.

## Technische details

De stand staat in `sessie.extra.spellen`, samen met de andere spellentools. De
motor staat in `src/core/spellen`. Elk bedrag is een heel getal. De pot en het
geld van een speler zijn aparte rekeningen. De pot kan niet onder nul.
