# Toolreferentie

Je wilt weten welke sleutels een tool heeft. Deze pagina wordt uit dezelfde
beschrijving gemaakt als de controle in de editor. Ze kan dus niet iets
anders zeggen dan de app zelf.

Je hoeft deze pagina niet van begin tot eind te lezen. Zoek de tool die je
gebruikt en kijk in de tabel. Een voorbeeld staat eronder.

## Zo lees je de tabellen

- **Sleutel** is de naam die je in je tekst schrijft.
- **Type** zegt wat je invult: tekst, een getal, een duur, ja/nee, een
  keuze, een lijst, een kleur of een verwijzing.
- **Verplicht** betekent dat de tool niet zonder die waarde werkt.
- **Standaard** is wat de app gebruikt als je niets invult.
- **Waarden** zijn de toegestane keuzes bij een keuzeveld.

## Pakket, speler en opdracht

### `# Pakket`

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Naam` | tekst | ja | — | — |
| `Versie` | getal | nee | — | — |
| `Thema` | tekst | nee | — | — |
| `Spelleider` | tekst | nee | — | — |
| `Beschrijving` | tekstblok | nee | — | — |
| `AantalSpelers` | getal | nee | — | — |
| `Duur` | duur | nee | — | — |
| `Bijgewerkt` | tekst | nee | — | — |

### Speler

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Kleur` | kleur | nee | — | — |
| `Team` | tekst | nee | — | — |
| `Code` | tekst | nee | — | — |

### Opdracht

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Intro` | tekstblok | nee | — | — |
| `Pot` | getal | nee | — | — |

## Tools

### Timer

Een klok voor een opdracht, met aftellen en waarschuwing.

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Duur` | duur | nee | 5m | — |
| `Aftellen` | jaNee | nee | Ja | — |
| `Interactief` | keuze | nee | Stop | Nee, Stop, Ja |
| `Alarm` | jaNee | nee | Ja | — |
| `Waarschuwing` | duur | nee | — | — |

Voorbeeld:

```text
### Timer
Duur => 20m
Aftellen => Ja
Waarschuwing => 2m
```

Werkt iets niet? Kijk naar de melding in de editor. De naam van de
melding staat in de [formaatreferentie](/formaten/widm).

### Test

Vragen, antwoorden, troeven en scores.

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Naam` | tekst | nee | — | — |
| `Modus` | keuze | nee | Live | Live, Papier, Projector |
| `Punten` | getal | nee | 1 | — |
| `Winst` | keuze | nee | MeesteGoed | MeesteGoed, SnelsteTijd, HoogsteScore |
| `Troeven` | lijst | nee | — | — |
| `MaximaleTijd` | duur | nee | — | — |

#### Record: Vraag

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Antwoorden` | lijst | nee | — | — |
| `Correct` | tekst | nee | — | — |
| `Type` | keuze | nee | Meerkeuze | Meerkeuze, Getal, Tekst, WaarNee |
| `Uitleg` | tekstblok | nee | — | — |
| `Punten` | getal | nee | — | — |

Voorbeeld:

```text
### Test
Naam => De test van aflevering 1
Modus => Live
Punten => 1

#### Wie verliet als eerste de kamer?
Antwoorden => Tiamo | Noor | Bram
Correct => Noor
```

Werkt iets niet? Kijk naar de melding in de editor. De naam van de
melding staat in de [formaatreferentie](/formaten/widm).

### Schermen

Berichten en scènes op het grote scherm.

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Volgorde` | lijst | nee | — | — |
| `Automatisch` | jaNee | nee | Nee | — |
| `Loop` | jaNee | nee | Nee | — |
| `TijdVertraging` | duur | nee | — | — |
| `TijdZichtbaar` | duur | nee | — | — |

#### Record: Scherm

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Kleur` | kleur | nee | — | — |
| `Boodschap` | tekstblok | nee | — | — |
| `TijdVertraging` | duur | nee | — | — |
| `TijdZichtbaar` | duur | nee | — | — |
| `Geluid` | tekst | nee | — | — |

Voorbeeld:

```text
### Schermen
Volgorde => welkom | opdracht

#### Scherm: welkom
Boodschap => >
  Welkom bij de avond.
Tijdzichtbaar => 10s

#### Scherm: opdracht
Boodschap => De eerste opdracht begint nu.
```

Werkt iets niet? Kijk naar de melding in de editor. De naam van de
melding staat in de [formaatreferentie](/formaten/widm).

### Code

Sloten, codes en pogingen.

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Volgorde` | lijst | nee | — | — |

#### Record: Slot

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Tekst` | tekstblok | nee | — | — |
| `Code` | tekst | ja | — | — |
| `Pogingen` | getal | nee | — | — |
| `Hint` | tekst | nee | — | — |
| `Type` | keuze | nee | Tekst | Tekst, Getal |

Voorbeeld:

```text
### Code
Volgorde => hek

#### Slot: hek
Tekst => Voer de code van het hek in.
Code => 4711
Pogingen => 3
```

Werkt iets niet? Kijk naar de melding in de editor. De naam van de
melding staat in de [formaatreferentie](/formaten/widm).

### Portofoon

Chat binnen de sessie.

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Kanaal` | tekst | nee | — | — |
| `Anoniem` | jaNee | nee | Ja | — |
| `MaximaleBerichten` | getal | nee | — | — |
| `Afbeeldingen` | jaNee | nee | Nee | — |
| `Video` | jaNee | nee | Nee | — |
| `Audio` | jaNee | nee | Nee | — |

Voorbeeld:

```text
### Portofoon
Kanaal => veld
Anoniem => Ja
MaximaleBerichten => 10
```

Werkt iets niet? Kijk naar de melding in de editor. De naam van de
melding staat in de [formaatreferentie](/formaten/widm).

### Hoofdkwartier

Camera's en audio tussen apparaten.

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Kamers` | lijst | nee | — | — |
| `Video` | jaNee | nee | Ja | — |
| `Audio` | jaNee | nee | Ja | — |
| `Opnemen` | jaNee | nee | Nee | — |

Voorbeeld:

```text
### Hoofdkwartier
Kamers => hal | keuken
Video => Ja
Audio => Nee
```

Werkt iets niet? Kijk naar de melding in de editor. De naam van de
melding staat in de [formaatreferentie](/formaten/widm).

### Mol

Hints en geheime opdrachten.

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Molpost` | jaNee | nee | Nee | — |
| `Hints` | getal | nee | — | — |
| `GeheimeOpdracht` | tekstblok | nee | — | — |

#### Record: Hint

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Tekst` | tekstblok | nee | — | — |
| `Moment` | keuze | nee | Test | Start, Test, Executie, Finale |
| `Kosten` | getal | nee | — | — |

Voorbeeld:

```text
### Mol
Molpost => Ja
Hints => 2

#### Hint: De kluis
Tekst => Tel de jaartallen op de poster op.
Moment => Test
Kosten => 50
```

Werkt iets niet? Kijk naar de melding in de editor. De naam van de
melding staat in de [formaatreferentie](/formaten/widm).

### Spelleider

Draaiboek en bediening.

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Draaiboek` | lijst | nee | — | — |
| `Noodknop` | jaNee | nee | Ja | — |
| `Geluid` | jaNee | nee | Ja | — |

Voorbeeld:

```text
### Spelleider
Draaiboek => welkom | test | executie
Noodknop => Ja
Geluid => Ja
```

Werkt iets niet? Kijk naar de melding in de editor. De naam van de
melding staat in de [formaatreferentie](/formaten/widm).

## Voor ontwikkelaars

Deze pagina wordt gegenereerd uit `src/core/widm/schemas.ts`. Dezelfde
schema's sturen de parser, de serializer, de vormstand en de naslag in de
editor. `bun run docs:referentie` schrijft het bestand opnieuw.
