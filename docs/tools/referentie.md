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
| `Naam` | tekst | ja | geen | geen |
| `Versie` | getal | nee | geen | geen |
| `Thema` | tekst | nee | geen | geen |
| `DigitaleTools` | jaNee | nee | geen | geen |
| `Spelleider` | tekst | nee | geen | geen |
| `Hostcode` | tekst | nee | geen | geen |
| `Beschrijving` | tekstblok | nee | geen | geen |
| `AantalSpelers` | getal | nee | geen | geen |
| `Duur` | duur | nee | geen | geen |
| `Bijgewerkt` | tekst | nee | geen | geen |
| `Taal` | tekst | nee | geen | geen |
| `Groep` | tekst | nee | geen | geen |
| `Spelers` | lijst | nee | geen | geen |
| `Mol` | tekst | nee | geen | geen |

### Speler

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Kleur` | kleur | nee | geen | geen |
| `Team` | tekst | nee | geen | geen |
| `Code` | tekst | nee | geen | geen |
| `Mol` | jaNee | nee | Nee | geen |

### Opdracht

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Intro` | tekstblok | nee | geen | geen |
| `Pot` | getal | nee | geen | geen |
| `Tijd` | duur | nee | geen | geen |
| `Materiaal` | lijst | nee | geen | geen |
| `Crew` | lijst | nee | geen | geen |
| `Opzet` | tekstblok | nee | geen | geen |
| `Reserve` | tekstblok | nee | geen | geen |
| `Checklist` | lijst | nee | geen | geen |
| `Print` | lijst | nee | geen | geen |
| `Binnen` | jaNee | nee | Nee | geen |

## Tools

### Timer

Een klok voor een opdracht, met aftellen en waarschuwing.

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Naam` | tekst | nee | geen | geen |
| `Duur` | duur | nee | 5m | geen |
| `Aftellen` | jaNee | nee | Ja | geen |
| `Interactief` | keuze | nee | Stop | Nee, Stop, Ja |
| `Alarm` | jaNee | nee | Ja | geen |
| `Waarschuwing` | duur | nee | geen | geen |
| `Fases` | lijst | nee | geen | geen |
| `FaseNamen` | lijst | nee | geen | geen |
| `Start` | keuze | nee | Handmatig | Handmatig, Automatisch |
| `Geluid` | jaNee | nee | Ja | geen |
| `Weergave` | keuze | nee | Groot | Groot, Compact |
| `Verlengen` | duur | nee | 1m | geen |
| `PerSpeler` | jaNee | nee | Nee | geen |
| `Modus` | keuze | nee | Aftellen | Aftellen, Opbouwen, Knop, Bom, Veiling |
| `BomMin` | duur | nee | 30s | geen |
| `BomMax` | duur | nee | 2m | geen |
| `BodStap` | getal | nee | 50 | geen |
| `Synchroniseer` | jaNee | nee | Nee | geen |
| `Verborgen` | jaNee | nee | Nee | geen |
| `TijdAlsGeld` | jaNee | nee | Nee | geen |
| `Straf` | duur | nee | 0s | geen |

Voorbeeld:

```text
### Timer
Naam => hoofdklok
Duur => 20m
Aftellen => Ja
Interactief => Stop
Waarschuwing => 2m
Fases => 5m | 10m | 5m
FaseNamen => Verkenning | Uitvoering | Eindspurt
Modus => Aftellen
```

Werkt iets niet? Kijk naar de melding in de editor. De naam van de
melding staat in de [formaatreferentie](/formaten/widm).

### Test

Vragen, antwoorden, troeven en scores.

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Naam` | tekst | nee | geen | geen |
| `Modus` | keuze | nee | Live | Live, Los, Gedeeld |
| `Punten` | getal | nee | 1 | geen |
| `Straf` | getal | nee | 0 | geen |
| `Winst` | keuze | nee | MeesteGoed | MeesteGoed, Snelste, SnelsteTijd, MinsteFouten, HoogsteScore |
| `Troeven` | lijst | nee | geen | geen |
| `TroefPerSpeler` | getal | nee | 1 | geen |
| `Jokerpunten` | getal | nee | 1 | geen |
| `TroefTijd` | duur | nee | 30s | geen |
| `MaximaleTijd` | duur | nee | geen | geen |
| `Onthul` | keuze | nee | AanHetEind | Nooit, NaElkeVraag, AanHetEind |
| `Feedback` | jaNee | nee | Nee | geen |
| `Terug` | jaNee | nee | Ja | geen |
| `SchudAntwoorden` | jaNee | nee | Nee | geen |

#### Eigenschap: Vraag

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Antwoorden` | lijst | nee | geen | geen |
| `Correct` | tekst | nee | geen | geen |
| `Accepteer` | lijst | nee | geen | geen |
| `Type` | keuze | nee | Meerkeuze | Meerkeuze, Open, Tekst, Getal, JaNee, WaarNee |
| `Uitleg` | tekstblok | nee | geen | geen |
| `Punten` | getal | nee | geen | geen |
| `Marge` | getal | nee | 0 | geen |

Voorbeeld:

```text
### Test
Naam => De test van aflevering 1
Modus => Live
Punten => 1
Straf => 0
Winst => MeesteGoed
Troeven => Joker | AntwoordWeg | Overslaan
TroefPerSpeler => 1
Onthul => AanHetEind
Feedback => Ja
Terug => Ja
MaximaleTijd => 10m

#### Wie verliet als eerste de kamer?
Antwoorden => Tiamo | Noor | Bram
Correct => Noor

#### Hoeveel sleutels hingen er aan het bord?
Type => Getal
Correct => 3

#### Wat deed de mol tijdens de opdracht?
Antwoorden => Niets | Saboteerde de klok | Hielp mee
Correct => Saboteerde de klok
Uitleg => De mol draaide de klok terug.
```

Werkt iets niet? Kijk naar de melding in de editor. De naam van de
melding staat in de [formaatreferentie](/formaten/widm).

### Schermen

Berichten en scènes op het grote scherm.

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Naam` | tekst | nee | geen | geen |
| `Volgorde` | lijst | nee | geen | geen |
| `Automatisch` | jaNee | nee | Nee | geen |
| `Loop` | jaNee | nee | Nee | geen |
| `AutomatischDoor` | jaNee | nee | Nee | geen |
| `TijdVertraging` | duur | nee | geen | geen |
| `TijdZichtbaar` | duur | nee | 8s | geen |
| `Overgang` | keuze | nee | Zacht | Hard, Zacht, Zwart |
| `Thema` | tekst | nee | geen | geen |

#### Eigenschap: Scherm

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Soort` | keuze | nee | Tekst | Kleur, Tekst, Beeld, Timer, Testuitslag, Executie, Vrij |
| `Kleur` | kleur | nee | geen | geen |
| `Boodschap` | tekstblok | nee | geen | geen |
| `Beeld` | tekst | nee | geen | geen |
| `Alt` | tekst | nee | geen | geen |
| `Geluid` | keuze | nee | geen | Spanning, Goed, Fout, Alarm, Gong, Applaus |
| `TijdVertraging` | duur | nee | geen | geen |
| `TijdZichtbaar` | duur | nee | geen | geen |
| `Overgang` | keuze | nee | geen | Hard, Zacht, Zwart |
| `Notitie` | tekst | nee | geen | geen |

Voorbeeld:

```text
### Schermen
Naam => Avondscherm
Volgorde => welkom | opdracht | uitslag
Automatisch => Nee
Loop => Nee
AutomatischDoor => Nee
TijdVertraging => 0s
TijdZichtbaar => 8s
Overgang => Zacht

#### Scherm: welkom
Soort => Tekst
Boodschap => >
  Welkom bij de avond.
Geluid => Gong
Notitie => Groeten doen en de deur dicht.

#### Scherm: opdracht
Soort => Beeld
Beeld => beelden/opdracht.webp
Alt => Een groot bord met de opdracht

#### Scherm: uitslag
Soort => Testuitslag
```

Werkt iets niet? Kijk naar de melding in de editor. De naam van de
melding staat in de [formaatreferentie](/formaten/widm).

### Executie

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Naam` | tekst | nee | geen | geen |
| `Weergave` | keuze | nee | Projector | Projector, EigenScherm, Handmatig |
| `Timing` | keuze | nee | Handmatig | Handmatig, Automatisch |
| `Afvallers` | getal | nee | 1 | geen |
| `Molregel` | jaNee | nee | Ja | geen |
| `Volgorde` | keuze | nee | Ranglijst | Ranglijst, Willekeurig, Handmatig |
| `OnthulMol` | keuze | nee | AanHetEind | AanHetEind, Nooit, Direct |
| `TijdPerSpeler` | duur | nee | 3s | geen |
| `TijdOnthulling` | duur | nee | 2s | geen |
| `Geluid` | jaNee | nee | Ja | geen |
| `Bron` | keuze | nee | Test | Test, Handmatig |
| `TieBreak` | keuze | nee | Spelleider | Spelleider, Snelste, MinsteFouten |
| `Vrijstelling` | keuze | nee | Geen | Geen, Groen, Zwart, Groep |
| `Comeback` | jaNee | nee | Nee | geen |
| `Finale` | jaNee | nee | Nee | geen |
| `Jury` | keuze | nee | Nee | Nee, Afgevallen, TienMollen |
| `Molbrief` | jaNee | nee | Nee | geen |

Voorbeeld:

```text
### Executie
Naam => De executie
Weergave => Projector
Timing => Handmatig
Afvallers => 1
MolRegel => Ja
Volgorde => Ranglijst
OnthulMol => AanHetEind
TijdPerSpeler => 3s
TijdOnthulling => 2s
Geluid => Ja
Bron => Test
TieBreak => Spelleider
Vrijstelling => Geen
Comeback => Nee
Finale => Nee
Jury => Nee
Molbrief => Nee
```

Werkt iets niet? Kijk naar de melding in de editor. De naam van de
melding staat in de [formaatreferentie](/formaten/widm).

### Code

Sloten, codes en pogingen.

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Naam` | tekst | nee | geen | geen |
| `Volgorde` | lijst | nee | geen | geen |
| `Mastercode` | tekst | nee | geen | geen |
| `Geluid` | jaNee | nee | Ja | geen |
| `Thema` | tekst | nee | geen | geen |
| `Afsluiten` | keuze | nee | Automatisch | Automatisch, Handmatig |

#### Eigenschap: Slot

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Kop` | tekst | nee | Code | geen |
| `Tekst` | tekstblok | nee | geen | geen |
| `Type` | keuze | nee | Tekst | Tekst, Getal |
| `Code` | tekst | ja | geen | geen |
| `Velden` | getal | nee | 1 | geen |
| `Labels` | lijst | nee | geen | geen |
| `Placeholders` | lijst | nee | geen | geen |
| `Opmerkingen` | lijst | nee | geen | geen |
| `Samenvoegen` | jaNee | nee | Nee | geen |
| `Scheidingsteken` | tekst | nee | geen | geen |
| `Pogingen` | getal | nee | 0 | geen |
| `Hint` | tekst | nee | geen | geen |
| `HintNa` | getal | nee | 1 | geen |
| `ToonLengte` | jaNee | nee | Nee | geen |
| `FeedbackGoed` | tekst | nee | Goed! | geen |
| `FeedbackFout` | tekst | nee | Niet juist. Probeer opnieuw. | geen |
| `Vrijgave` | tekst | nee | Gefeliciteerd! | geen |
| `Volgende` | tekst | nee | geen | geen |
| `Geluid` | keuze | nee | geen | Goed, Fout, Alarm, Geen |
| `StopTimer` | tekst | nee | geen | geen |
| `Scherm` | tekst | nee | geen | geen |
| `Knop` | tekst | nee | Verstuur | geen |
| `Einde` | tekst | nee | Gefaald. Je pogingen zijn op. | geen |
| `Leestekens` | jaNee | nee | Nee | geen |
| `Spaties` | keuze | nee | Negeren | Negeren, Behouden |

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
| `Naam` | tekst | nee | geen | geen |
| `Kanaal` | tekst | nee | geen | geen |
| `Anoniem` | jaNee | nee | Nee | geen |
| `MaximaleBerichten` | getal | nee | 0 | geen |
| `Geschiedenis` | getal | nee | 10 | geen |
| `Afbeeldingen` | jaNee | nee | Nee | geen |
| `Video` | jaNee | nee | Nee | geen |
| `Audio` | jaNee | nee | Nee | geen |
| `Moderatie` | jaNee | nee | Ja | geen |
| `Snelheid` | getal | nee | 10 | geen |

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
| `Naam` | tekst | nee | geen | geen |
| `Video` | jaNee | nee | Ja | geen |
| `Audio` | jaNee | nee | Ja | geen |
| `Opnemen` | jaNee | nee | Ja | geen |
| `MaxDuur` | duur | nee | geen | geen |
| `Indicator` | jaNee | nee | Nee | geen |
| `Kwaliteit` | keuze | nee | 480p | 360p, 480p, 720p, 1080p, eigen |
| `Breedte` | getal | nee | 640 | geen |
| `Hoogte` | getal | nee | 480 | geen |
| `Fps` | getal | nee | 15 | geen |
| `Kolommen` | getal | nee | 0 | geen |
| `Tegel` | keuze | nee | normaal | klein, normaal, groot, vol |
| `ToonLabels` | jaNee | nee | Ja | geen |
| `ToonKlok` | jaNee | nee | Ja | geen |
| `ToonStatus` | jaNee | nee | Ja | geen |
| `Chat` | jaNee | nee | Ja | geen |
| `Notities` | jaNee | nee | Ja | geen |
| `ZelfKiezen` | jaNee | nee | Ja | geen |
| `Opslag` | jaNee | nee | Ja | geen |
| `Raster` | jaNee | nee | Ja | geen |
| `Kanalen` | getal | nee | 4 | geen |
| `MaxTekens` | getal | nee | 500 | geen |
| `Geschiedenis` | getal | nee | 0 | geen |
| `MaxOpnames` | getal | nee | 0 | geen |
| `Welkom` | tekstblok | nee | geen | geen |
| `Volgorde` | lijst | nee | geen | geen |

#### Eigenschap: Kanaal

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Bron` | keuze | nee | Camera | Camera, Scherm, Beide |
| `Camera` | jaNee | nee | Ja | geen |
| `Audio` | jaNee | nee | Ja | geen |
| `Chat` | jaNee | nee | Ja | geen |
| `Notitie` | tekstblok | nee | geen | geen |
| `Status` | lijst | nee | geen | geen |
| `Spelers` | lijst | nee | geen | geen |
| `Opnemen` | jaNee | nee | Ja | geen |
| `Kleur` | kleur | nee | geen | geen |
| `Apparaten` | getal | nee | 0 | geen |

Voorbeeld:

```text
### Hoofdkwartier
Kanalen => 4
Video => Ja
Audio => Nee
Opnemen => Ja
```

Werkt iets niet? Kijk naar de melding in de editor. De naam van de
melding staat in de [formaatreferentie](/formaten/widm).

### Rollen

Rolcheck, molinformatie, molpost, hints en geheime opdrachten.

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Naam` | tekst | nee | geen | geen |
| `Rolcheck` | jaNee | nee | Ja | geen |
| `Molpost` | jaNee | nee | Ja | geen |
| `Hints` | jaNee | nee | Ja | geen |
| `Hulpmiddelen` | jaNee | nee | Ja | geen |
| `Codes` | getal | nee | 1 | geen |
| `MolpostLimiet` | getal | nee | 3 | geen |
| `Molinfo` | tekstblok | nee | geen | geen |

#### Eigenschap: Hint

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Hint` | tekstblok | ja | geen | geen |
| `Opdracht` | tekst | nee | geen | geen |
| `Na` | duur | nee | geen | geen |
| `Voor` | tekst | nee | Iedereen | geen |
| `Kosten` | getal | nee | 0 | geen |
| `Onthul` | keuze | nee | Automatisch | Automatisch, Handmatig |
| `Geluid` | jaNee | nee | Nee | geen |

#### Eigenschap: Geheim

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Geheim` | tekst | ja | geen | geen |
| `Voor` | tekst | ja | geen | geen |
| `Tekst` | tekstblok | ja | geen | geen |
| `Beloning` | tekst | nee | geen | geen |
| `Straf` | tekst | nee | geen | geen |
| `Onthul` | keuze | nee | Handmatig | Handmatig, BijStart |

Voorbeeld:

```text
### Rollen
Rolcheck => Ja
Molinfo => Jij mag één opdracht per ronde laten mislukken.
Molpost => Ja
Hints => Ja
Hulpmiddelen => Ja
Codes => 1
MolpostLimiet => 3

#### Hint: De kluis
Hint => Tel de jaartallen op de poster op.
Voor => Noor
Na => 10m
Kosten => 0
```

Werkt iets niet? Kijk naar de melding in de editor. De naam van de
melding staat in de [formaatreferentie](/formaten/widm).

### Spelleider

Draaiboek en bediening.

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Naam` | tekst | nee | geen | geen |
| `Thema` | tekst | nee | geen | geen |
| `PotDoel` | getal | nee | 5000 | geen |
| `PotStap` | keuze | nee | 100 | 50, 100, 250 |
| `Geluid` | jaNee | nee | Ja | geen |
| `Noodknop` | keuze | nee | Bevestigen | Direct, Bevestigen |
| `Draaiboek` | lijst | nee | geen | geen |

Voorbeeld:

```text
### Spelleider
Naam => Regie
PotDoel => 5000
PotStap => 100
Geluid => Ja
Noodknop => Bevestigen
Draaiboek => welkom | test | executie
```

Werkt iets niet? Kijk naar de melding in de editor. De naam van de
melding staat in de [formaatreferentie](/formaten/widm).

### Pot en penningmeester

De pot, penningmeester en alle schulden en transacties.

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Naam` | tekst | nee | geen | geen |
| `Munteenheid` | tekst | nee | euro | geen |
| `PotDoel` | getal | nee | 0 | geen |
| `Penningmeester` | tekst | nee | geen | geen |

#### Eigenschap: Schuld

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Speler` | tekst | nee | geen | geen |
| `Bedrag` | getal | nee | geen | geen |

#### Eigenschap: Transactie

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Van` | tekst | nee | geen | geen |
| `Naar` | tekst | nee | geen | geen |
| `Bedrag` | getal | nee | geen | geen |
| `Reden` | tekst | nee | geen | geen |

Voorbeeld:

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
Reden => Start
```

Werkt iets niet? Kijk naar de melding in de editor. De naam van de
melding staat in de [formaatreferentie](/formaten/widm).

### Troeven

Jokers en vrijstellingen uitdelen en innen.

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Naam` | tekst | nee | geen | geen |
| `Jokers` | jaNee | nee | Nee | geen |
| `Vrijstellingen` | lijst | nee | geen | geen |
| `Pasvragen` | jaNee | nee | Nee | geen |
| `Verdubbelaars` | jaNee | nee | Nee | geen |
| `Inzet` | getal | nee | 0 | geen |

#### Eigenschap: Joker

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Aantal` | getal | nee | 1 | geen |
| `Waarde` | tekst | nee | 1 punt | geen |
| `Verhandelbaar` | jaNee | nee | Nee | geen |

#### Eigenschap: Vrijstelling

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Soort` | keuze | nee | Groen | Groen, Zwart, Groep |
| `Voor` | tekst | nee | geen | geen |
| `Verloopt` | jaNee | nee | Ja | geen |

Voorbeeld:

```text
### Troeven
Naam => Troeven
Jokers => Ja
Vrijstellingen => Groen | Zwart | Groep
Pasvragen => Ja
Verdubbelaars => Ja
Inzet => 100

#### Joker: de eerste joker
Aantal => 1
Waarde => 1 punt
Verhandelbaar => Ja

#### Vrijstelling: de groene kaart
Soort => Groen
Voor => Noor
Verloopt => Ja
```

Werkt iets niet? Kijk naar de melding in de editor. De naam van de
melding staat in de [formaatreferentie](/formaten/widm).

### Afvallers

Wie ligt eruit, en met welke rol komt die terug?

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Naam` | tekst | nee | geen | geen |
| `Afvallers` | lijst | nee | geen | geen |

Voorbeeld:

```text
### Afvallers
Naam => Afvallers
Afvallers => Bram | Noor
```

Werkt iets niet? Kijk naar de melding in de editor. De naam van de
melding staat in de [formaatreferentie](/formaten/widm).

### Veiling

Kavels veilen met een klok en een startbod.

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Naam` | tekst | nee | geen | geen |
| `Munteenheid` | tekst | nee | euro | geen |

#### Eigenschap: Veiling

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Kavel` | tekst | nee | Joker | geen |
| `Startbod` | getal | nee | geen | geen |
| `Stap` | getal | nee | 50 | geen |
| `Gesloten` | jaNee | nee | Nee | geen |

Voorbeeld:

```text
### Veiling
Naam => De veiling
Munteenheid => euro

#### Veiling: kavel 1
Kavel => Joker
Startbod => 100
Stap => 50
Gesloten => Nee
```

Werkt iets niet? Kijk naar de melding in de editor. De naam van de
melding staat in de [formaatreferentie](/formaten/widm).

### Koffers

Koffers met bedragen openen of juist laten staan.

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Naam` | tekst | nee | geen | geen |
| `Munteenheid` | tekst | nee | euro | geen |

#### Eigenschap: Koffer

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Bedrag` | getal | nee | geen | geen |
| `Open` | jaNee | nee | Nee | geen |

Voorbeeld:

```text
### Koffers
Naam => De koffers
Munteenheid => euro

#### Koffer: koffer 1
Bedrag => 500
Open => Nee

#### Koffer: koffer 2
Bedrag => 0
Open => Nee
```

Werkt iets niet? Kijk naar de melding in de editor. De naam van de
melding staat in de [formaatreferentie](/formaten/widm).

### Bommen

Bommen met een klok en geld dat afgaat.

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Naam` | tekst | nee | geen | geen |
| `Munteenheid` | tekst | nee | euro | geen |

#### Eigenschap: Bom

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Tijd` | duur | nee | 1m | geen |
| `Geld` | getal | nee | geen | geen |
| `Zichtbaar` | jaNee | nee | Nee | geen |

Voorbeeld:

```text
### Bommen
Naam => De bommen
Munteenheid => euro

#### Bom: de rode knop
Tijd => 60s
Geld => 250
Zichtbaar => Ja
```

Werkt iets niet? Kijk naar de melding in de editor. De naam van de
melding staat in de [formaatreferentie](/formaten/widm).

### Dilemma's

De groep kiest tussen twee gevolgen.

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Naam` | tekst | nee | geen | geen |

#### Eigenschap: Dilemma

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `OptieA` | tekst | nee | Optie A | geen |
| `OptieB` | tekst | nee | Optie B | geen |
| `GevolgA` | tekstblok | nee | geen | geen |
| `GevolgB` | tekstblok | nee | geen | geen |

Voorbeeld:

```text
### Dilemma's
Naam => De dilemma's

#### Dilemma: de deur
OptieA => De deur links
OptieB => De deur rechts
GevolgA => >
  De groep verliest 100 euro.
GevolgB => >
  De groep wint een joker.
```

Werkt iets niet? Kijk naar de melding in de editor. De naam van de
melding staat in de [formaatreferentie](/formaten/widm).

### Jury

Afgevallen spelers stemmen op de finalist.

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Naam` | tekst | nee | geen | geen |
| `Jury` | keuze | nee | Afgevallen | Nee, Afgevallen, TienMollen |
| `Finale` | jaNee | nee | Nee | geen |

Voorbeeld:

```text
### Jury
Naam => De jury
Jury => Afgevallen
Finale => Ja
```

Werkt iets niet? Kijk naar de melding in de editor. De naam van de
melding staat in de [formaatreferentie](/formaten/widm).

### Speurtocht

Checkpoints met QR, GPS of een code, in een vaste volgorde.

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Naam` | tekst | nee | geen | geen |
| `Start` | tekst | nee | geen | geen |
| `Eind` | tekst | nee | geen | geen |
| `Radius` | getal | nee | 25 | geen |
| `Volgorde` | lijst | nee | geen | geen |
| `Modus` | keuze | nee | QR | QR, GPS, Code, Foto |
| `HintKosten` | getal | nee | 0 | geen |
| `Timer` | duur | nee | geen | geen |
| `Kaart` | jaNee | nee | Nee | geen |

#### Eigenschap: Checkpoint

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Locatie` | tekst | nee | geen | geen |
| `Code` | tekst | nee | geen | geen |
| `Tekst` | tekstblok | nee | geen | geen |
| `Hint` | tekstblok | nee | geen | geen |
| `HintKosten` | getal | nee | geen | geen |
| `Foto` | jaNee | nee | Nee | geen |

Voorbeeld:

```text
### Speurtocht
Naam => Zoektocht
Start => 52.0907, 5.1214
Eind => 52.0931, 5.1288
Radius => 30
Modus => QR
HintKosten => 1
Timer => 45m
Kaart => Ja
Volgorde => start | markt | brug | finish

#### Checkpoint: start
Locatie => 52.0907, 5.1214
Code => 4711
Tekst => >
  Zoek het bord met de jaartallen.
Hint => >
  Bij de kerk.
HintKosten => 1
Foto => Nee

#### Checkpoint: markt
Locatie => 52.0912, 5.1230
Code => 1932
Tekst => >
  Tel de kramen aan de noordkant.

#### Checkpoint: brug
Locatie => 52.0920, 5.1250
Code => Brug-42
Foto => Ja

#### Checkpoint: finish
Locatie => 52.0931, 5.1288
Code => 0000
Foto => Ja
```

Werkt iets niet? Kijk naar de melding in de editor. De naam van de
melding staat in de [formaatreferentie](/formaten/widm).

### Inzendingen

Foto's, video's of audio inzamelen, beoordelen en één winnaar kiezen.

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Naam` | tekst | nee | geen | geen |
| `Soort` | keuze | nee | Alles | Foto, Video, Audio, Foto en video, Alles |
| `Opdracht` | tekstblok | nee | geen | geen |
| `Beoordeling` | keuze | nee | Cijfers | Cijfers, Winnaar, Beide |
| `MaxInzendingen` | getal | nee | 100 | geen |
| `MaxGrootte` | getal | nee | 20 | geen |
| `ToonNamen` | jaNee | nee | Ja | geen |
| `MaxDuur` | duur | nee | 30s | geen |

#### Eigenschap: Opdracht

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Tekst` | tekstblok | nee | geen | geen |
| `Punten` | getal | nee | 1 | geen |
| `Voor` | tekst | nee | Iedereen | geen |
| `Verplicht` | jaNee | nee | Nee | geen |

Voorbeeld:

```text
### Inzendingen
Naam => De reportage
Soort => Alles
Opdracht => >
  Maak foto's, video's en audio die samen het verhaal vertellen.
Beoordeling => Beide
MaxInzendingen => 20
MaxGrootte => 20
MaxDuur => 30s
ToonNamen => Ja

#### Opdracht: de deur
Tekst => >
  Maak een foto van de deur waar je als eerste binnenkwam.
Punten => 2
Voor => Iedereen
Verplicht => Ja
```

Werkt iets niet? Kijk naar de melding in de editor. De naam van de
melding staat in de [formaatreferentie](/formaten/widm).

### Knop

Eén gedeeld scherm waarop spelers zo snel mogelijk drukken.

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Naam` | tekst | nee | geen | geen |
| `Vraag` | tekst | nee | Wie drukt eerst? | geen |
| `Venster` | duur | nee | 50ms | geen |
| `Onthul` | keuze | nee | NaAfloop | Direct, NaAfloop, Nooit |
| `Beloning` | tekst | nee | geen | geen |
| `Straf` | tekst | nee | geen | geen |
| `Toetsen` | lijst | nee | geen | geen |
| `Geluid` | jaNee | nee | Ja | geen |

#### Eigenschap: Ronde

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Vraag` | tekst | nee | geen | geen |
| `Beloning` | tekst | nee | geen | geen |
| `Straf` | tekst | nee | geen | geen |

Voorbeeld:

```text
### Knop
Naam => De knop
Vraag => Wie drukt eerst?
Venster => 50ms
Onthul => NaAfloop
Beloning => 1 punt
Straf => 10 euro
Toetsen => 1 | 2 | 3
Geluid => Ja

#### Ronde: ronde 1
Vraag => Wie drukt eerst?
Beloning => 1 punt
Straf => 10 euro

#### Ronde: ronde 2
Vraag => Wie durft er nog te drukken?
Beloning => 2 punten
```

Werkt iets niet? Kijk naar de melding in de editor. De naam van de
melding staat in de [formaatreferentie](/formaten/widm).

### Verhoor

Vragen aan de mol, zonder dat de mol verraden wordt.

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Naam` | tekst | nee | geen | geen |
| `Modus` | keuze | nee | WaarOnwaar | WaarOnwaar, Tekst, Vrij |
| `Liegen` | keuze | nee | Nee | Nee, Ja, Wissel, Vrij |
| `Kosten` | getal | nee | 0 | geen |
| `Betaal` | keuze | nee | Gratis | Gratis, Punten, Geld, Joker |
| `Hint` | tekstblok | nee | geen | geen |
| `MaxVragen` | getal | nee | 0 | geen |

#### Eigenschap: Vraag

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Vraag` | tekstblok | nee | geen | geen |
| `Van` | tekst | nee | geen | geen |
| `Onderwerp` | tekst | nee | geen | geen |
| `Kosten` | getal | nee | geen | geen |
| `Betaal` | keuze | nee | geen | Gratis, Punten, Geld, Joker |

Voorbeeld:

```text
### Verhoor
Naam => Het verhoor
Modus => WaarOnwaar
Liegen => Wissel
Kosten => 0
Betaal => Gratis
Hint => >
  De mol mag liegen.
MaxVragen => 2

#### Vraag: de sleutel
Vraag => >
  Ligt de sleutel in de kast?
Van => Noor
Onderwerp => De sleutel

#### Vraag: de gang
Vraag => >
  Ben je door de gang gelopen?
Van => Bram
Onderwerp => De gang
```

Werkt iets niet? Kijk naar de melding in de editor. De naam van de
melding staat in de [formaatreferentie](/formaten/widm).

### Biecht

Een opname of tekst voor de afterparty.

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Naam` | tekst | nee | geen | geen |
| `Soort` | keuze | nee | Video | Video, Audio, Tekst |
| `Vraag` | tekstblok | nee | geen | geen |
| `MaxDuur` | duur | nee | 1m | geen |
| `MaxTekens` | getal | nee | 600 | geen |
| `Onthul` | keuze | nee | BijAfterparty | BijAfterparty, Nooit, Handmatig |
| `Anoniem` | jaNee | nee | Nee | geen |

Voorbeeld:

```text
### Biecht
Naam => De biecht
Soort => Video
Vraag => Wie verdenk je en waarom?
MaxDuur => 1m
MaxTekens => 600
Onthul => BijAfterparty
Anoniem => Nee
```

Werkt iets niet? Kijk naar de melding in de editor. De naam van de
melding staat in de [formaatreferentie](/formaten/widm).

### Molboekje

Een privéboekje per speler dat de finale voedt.

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Naam` | tekst | nee | geen | geen |
| `Reden` | jaNee | nee | Ja | geen |
| `Export` | jaNee | nee | Ja | geen |
| `Finale` | jaNee | nee | Ja | geen |
| `Samenvatting` | keuze | nee | PerSpeler | PerSpeler, Beide, Slim |

#### Eigenschap: Ronde

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Vraag` | tekst | nee | geen | geen |

#### Eigenschap: Notitie

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Over` | tekst | nee | geen | geen |
| `Tekst` | tekstblok | nee | geen | geen |
| `Geld` | getal | nee | geen | geen |
| `Stem` | tekst | nee | geen | geen |

Voorbeeld:

```text
### Molboekje
Naam => Molboekje
Reden => Ja
Export => Ja
Finale => Ja
Samenvatting => Beide

#### Ronde: ronde 1
Vraag => Wie verdenk je?

#### Ronde: ronde 2
Vraag => En nu?

#### Ronde: ronde 3
Vraag => Wie is de mol?
```

Werkt iets niet? Kijk naar de melding in de editor. De naam van de
melding staat in de [formaatreferentie](/formaten/widm).

### Hints

Hints kopen met punten, geld of een joker.

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Naam` | tekst | nee | geen | geen |
| `Munteenheid` | tekst | nee | euro | geen |
| `Puntennaam` | tekst | nee | punten | geen |

#### Eigenschap: Hint

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Tekst` | tekstblok | nee | geen | geen |
| `Prijs` | getal | nee | 0 | geen |
| `Betaal` | keuze | nee | Gratis | Gratis, Punten, Geld, Joker |
| `Moment` | tekst | nee | Altijd | geen |
| `Voor` | tekst | nee | Iedereen | geen |
| `Max` | getal | nee | 0 | geen |
| `Categorie` | tekst | nee | algemeen | geen |

Voorbeeld:

```text
### Hints
Naam => De hintwinkel
Munteenheid => euro
Puntennaam => punten

#### Hint: de deur
Tekst => >
  De sleutel hangt achter de deur.
Prijs => 1
Betaal => Geld
Moment => Na de eerste opdracht
Voor => Iedereen
Max => 2
Categorie => zoeken

#### Hint: de code
Tekst => >
  De code begint met 4.
Prijs => 1
Betaal => Punten
Max => 1
Categorie => code
```

Werkt iets niet? Kijk naar de melding in de editor. De naam van de
melding staat in de [formaatreferentie](/formaten/widm).

### Media

Een leader, muziek, ondertitels en sfeer op het scherm.

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Naam` | tekst | nee | geen | geen |
| `Leader` | tekst | nee | geen | geen |
| `Muziek` | tekst | nee | geen | geen |
| `Geluid` | tekst | nee | geen | geen |
| `Volume` | getal | nee | 70 | geen |
| `Ondertitels` | tekst | nee | geen | geen |
| `Sfeer` | keuze | nee | donker | donker, neutraal, fel, rood, groen |
| `Duur` | duur | nee | geen | geen |
| `Automatisch` | jaNee | nee | Nee | geen |
| `Loop` | jaNee | nee | Nee | geen |
| `Doel` | keuze | nee | Scherm | Scherm, Spelleider, Beide |

#### Eigenschap: Moment

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Soort` | keuze | nee | Molbrief | Molbrief, Fotomuur, RoodGroen, Countdown |
| `Beeld` | tekst | nee | geen | geen |
| `Video` | tekst | nee | geen | geen |
| `Tekst` | tekstblok | nee | geen | geen |
| `Alt` | tekst | nee | geen | geen |
| `Op` | duur | nee | geen | geen |
| `Duur` | duur | nee | geen | geen |

Voorbeeld:

```text
### Media
Naam => De opening
Leader => media/leader.mp4
Muziek => media/intro.mp3
Geluid => media/gong.mp3
Volume => 70
Ondertitels => media/leader.vtt
Sfeer => donker
Duur => 45s
Automatisch => Nee
Loop => Nee
Doel => Scherm

#### Moment: de brief
Soort => Molbrief
Beeld => media/foto/molbrief.webp
Alt => Een gesloten envelop
Op => 30s

#### Moment: de uitslag
Soort => RoodGroen
Tekst => De uitslag
Op => 40s
```

Werkt iets niet? Kijk naar de melding in de editor. De naam van de
melding staat in de [formaatreferentie](/formaten/widm).

### Productie

Draaiboek, materiaal, crew, locatie, budget en print voor de avond.

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Naam` | tekst | nee | geen | geen |
| `Locatie` | tekst | nee | geen | geen |
| `Binnen` | jaNee | nee | geen | geen |
| `Weer` | tekst | nee | geen | geen |
| `Bereikbaarheid` | tekst | nee | geen | geen |
| `Vergunning` | jaNee | nee | geen | geen |
| `EHBO` | tekst | nee | geen | geen |
| `Verzekering` | jaNee | nee | geen | geen |
| `Noodplan` | tekstblok | nee | geen | geen |
| `Privacy` | jaNee | nee | Ja | geen |
| `Budget` | getal | nee | 0 | geen |
| `Leeftijd` | keuze | nee | 16+ | 8-12, 12-16, 16+, 18+, familie |
| `Groep` | getal | nee | 0 | geen |
| `Teams` | getal | nee | 0 | geen |
| `Presentatoren` | getal | nee | 1 | geen |
| `Print` | lijst | nee | geen | geen |
| `Checklist` | lijst | nee | geen | geen |
| `Reserve` | tekstblok | nee | geen | geen |

#### Eigenschap: Taak

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Wie` | tekst | nee | geen | geen |
| `Wanneer` | tekst | nee | geen | geen |
| `Status` | keuze | nee | Open | Open, Bezig, Klaar |

#### Eigenschap: Materiaal

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Aantal` | getal | nee | 1 | geen |
| `Waar` | tekst | nee | geen | geen |
| `Opdracht` | tekst | nee | geen | geen |
| `Wie` | tekst | nee | geen | geen |
| `Status` | keuze | nee | Open | Open, Bezig, Klaar |

#### Eigenschap: Crew

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Rol` | tekst | nee | geen | geen |
| `Telefoon` | tekst | nee | geen | geen |
| `Status` | keuze | nee | Open | Open, Bezig, Klaar |

#### Eigenschap: Locatie

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Adres` | tekst | nee | geen | geen |
| `Binnen` | jaNee | nee | geen | geen |
| `Parkeren` | jaNee | nee | geen | geen |
| `OV` | tekst | nee | geen | geen |
| `Toegankelijk` | jaNee | nee | geen | geen |
| `Vergunning` | jaNee | nee | geen | geen |
| `Wie` | tekst | nee | geen | geen |
| `Status` | keuze | nee | Open | Open, Bezig, Klaar |

#### Eigenschap: Checklist

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Klaar` | jaNee | nee | geen | geen |
| `Wie` | tekst | nee | geen | geen |

#### Eigenschap: Budgetpost

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Bedrag` | getal | nee | 0 | geen |
| `Soort` | keuze | nee | Kost | Kost, Dekking |
| `Betaald` | jaNee | nee | geen | geen |
| `Status` | keuze | nee | Open | Open, Bezig, Klaar |

Voorbeeld:

```text
### Productie
Naam => De voorbereiding
Locatie => Buurthuis De Brug
Binnen => Ja
Budget => 150
Leeftijd => 16+
Groep => 40
Teams => 4
Presentatoren => 2
EHBO => Bram
Verzekering => Ja
Print => briefgeld | jokers | molboekjes
Checklist => kluis testen | enveloppen vullen

#### Taak: kluis testen
Wie => Bram
Wanneer => 18:00
Status => Open

#### Materiaal: enveloppen
Aantal => 4
Waar => balie

#### Crew: Tiamo
Rol => Spelleider
Telefoon => 0612345678

#### Budgetpost: briefgeld
Bedrag => 25
Soort => Kost
```

Werkt iets niet? Kijk naar de melding in de editor. De naam van de
melding staat in de [formaatreferentie](/formaten/widm).

### Spellen

Jokers, kas, veiling, koffers, bommen en de jury.

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Naam` | tekst | nee | geen | geen |
| `Munteenheid` | tekst | nee | euro | geen |
| `Pot` | keuze | nee | groep | groep, team, speler |
| `PotDoel` | getal | nee | 0 | geen |
| `Jokers` | jaNee | nee | Nee | geen |
| `Vrijstellingen` | lijst | nee | geen | geen |
| `Pasvragen` | jaNee | nee | Nee | geen |
| `Verdubbelaars` | jaNee | nee | Nee | geen |
| `Inzet` | getal | nee | 0 | geen |
| `Veiling` | jaNee | nee | Nee | geen |
| `Koffers` | jaNee | nee | Nee | geen |
| `Bommen` | jaNee | nee | Nee | geen |
| `Dilemmas` | jaNee | nee | Nee | geen |
| `Penningmeester` | tekst | nee | geen | geen |
| `Jury` | keuze | nee | Nee | Nee, Afgevallen, TienMollen |
| `Finale` | jaNee | nee | Nee | geen |

#### Eigenschap: Joker

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Aantal` | getal | nee | 1 | geen |
| `Waarde` | tekst | nee | 1 punt | geen |
| `Verhandelbaar` | jaNee | nee | Nee | geen |

#### Eigenschap: Vrijstelling

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Soort` | keuze | nee | Groen | Groen, Zwart, Groep |
| `Voor` | tekst | nee | geen | geen |
| `Verloopt` | jaNee | nee | Ja | geen |

#### Eigenschap: Koffer

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Bedrag` | getal | nee | geen | geen |
| `Open` | jaNee | nee | Nee | geen |

#### Eigenschap: Veiling

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Kavel` | tekst | nee | Joker | geen |
| `Startbod` | getal | nee | geen | geen |
| `Stap` | getal | nee | 50 | geen |
| `Gesloten` | jaNee | nee | Nee | geen |

#### Eigenschap: Bom

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Tijd` | duur | nee | 1m | geen |
| `Geld` | getal | nee | geen | geen |
| `Zichtbaar` | jaNee | nee | Nee | geen |

#### Eigenschap: Dilemma

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `OptieA` | tekst | nee | Optie A | geen |
| `OptieB` | tekst | nee | Optie B | geen |
| `GevolgA` | tekstblok | nee | geen | geen |
| `GevolgB` | tekstblok | nee | geen | geen |

#### Eigenschap: Schuld

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Speler` | tekst | nee | geen | geen |
| `Bedrag` | getal | nee | geen | geen |

#### Eigenschap: Transactie

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Van` | tekst | nee | geen | geen |
| `Naar` | tekst | nee | geen | geen |
| `Bedrag` | getal | nee | geen | geen |
| `Reden` | tekst | nee | geen | geen |

Voorbeeld:

```text
### Spellen
Naam => Spellen
Munteenheid => euro
Pot => groep
PotDoel => 5000
Jokers => Ja
Vrijstellingen => Groen | Zwart | Groep
Pasvragen => Ja
Verdubbelaars => Ja
Veiling => Ja
Koffers => Ja
Bommen => Ja
Dilemmas => Ja
Penningmeester => Noor
Jury => Afgevallen
Finale => Ja

#### Joker: eerste joker
Aantal => 1
Waarde => 1 punt
Verhandelbaar => Ja

#### Vrijstelling: groene kaart
Soort => Groen
Voor => Noor
Verloopt => Ja

#### Koffer: koffer 3
Bedrag => 500
Open => Nee

#### Veiling: kavel 1
Kavel => Joker
Startbod => 100
Stap => 50
Gesloten => Nee

#### Bom: de rode knop
Tijd => 60s
Geld => 250
Zichtbaar => Ja

#### Dilemma: de deur
OptieA => De deur links
OptieB => De deur rechts
GevolgA => >
  De groep verliest 100 euro.
GevolgB => >
  De groep wint een joker.

#### Schuld: Noor
Speler => Noor
Bedrag => 100

#### Transactie: startpot
Van => bank
Naar => pot
Bedrag => 1000
Reden => Start
```

Werkt iets niet? Kijk naar de melding in de editor. De naam van de
melding staat in de [formaatreferentie](/formaten/widm).

### Foto

Foto's inzamelen, beoordelen en één winnaar kiezen.

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Naam` | tekst | nee | geen | geen |
| `Soort` | keuze | nee | Foto | Foto, Video, Audio, Foto en video, Alles |
| `Opdracht` | tekstblok | nee | geen | geen |
| `Beoordeling` | keuze | nee | Cijfers | Cijfers, Winnaar, Beide |
| `MaxInzendingen` | getal | nee | 100 | geen |
| `MaxGrootte` | getal | nee | 20 | geen |
| `ToonNamen` | jaNee | nee | Ja | geen |
| `MaxDuur` | duur | nee | 30s | geen |

#### Eigenschap: Opdracht

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Tekst` | tekstblok | nee | geen | geen |
| `Punten` | getal | nee | 1 | geen |
| `Voor` | tekst | nee | Iedereen | geen |
| `Verplicht` | jaNee | nee | Nee | geen |

Voorbeeld:

```text
### Foto
Naam => Fotoreportage
Opdracht => >
  Maak drie foto's die samen het verhaal van de avond vertellen.
Beoordeling => Beide
MaxInzendingen => 20
MaxGrootte => 20
ToonNamen => Ja

#### Opdracht: de deur
Tekst => >
  Maak een foto van de deur waar je als eerste binnenkwam.
Punten => 2
Voor => Iedereen
Verplicht => Ja

#### Opdracht: het detail
Tekst => >
  Maak een foto van een detail dat niemand anders ziet.
Punten => 1
```

Werkt iets niet? Kijk naar de melding in de editor. De naam van de
melding staat in de [formaatreferentie](/formaten/widm).

### Video

Video's inzamelen, beoordelen en één winnaar kiezen.

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Naam` | tekst | nee | geen | geen |
| `Soort` | keuze | nee | Video | Foto, Video, Audio, Foto en video, Alles |
| `Opdracht` | tekstblok | nee | geen | geen |
| `Beoordeling` | keuze | nee | Cijfers | Cijfers, Winnaar, Beide |
| `MaxInzendingen` | getal | nee | 100 | geen |
| `MaxGrootte` | getal | nee | 20 | geen |
| `ToonNamen` | jaNee | nee | Ja | geen |
| `MaxDuur` | duur | nee | 30s | geen |

#### Eigenschap: Opdracht

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Tekst` | tekstblok | nee | geen | geen |
| `Punten` | getal | nee | 1 | geen |
| `Voor` | tekst | nee | Iedereen | geen |
| `Verplicht` | jaNee | nee | Nee | geen |

Voorbeeld:

```text
### Video
Naam => Videoreportage
Opdracht => >
  Film een scène van tien seconden.
Beoordeling => Winnaar
MaxInzendingen => 12
MaxGrootte => 20
MaxDuur => 10s
ToonNamen => Ja

#### Opdracht: de gang
Tekst => >
  Film de gang alsof je de mol volgt.
Punten => 2
Verplicht => Ja

#### Opdracht: de reactie
Tekst => >
  Film de reactie van de groep op de uitslag.
Punten => 1
```

Werkt iets niet? Kijk naar de melding in de editor. De naam van de
melding staat in de [formaatreferentie](/formaten/widm).

## Voor ontwikkelaars

Deze pagina wordt gegenereerd uit `src/core/widm/schemas.ts`. Dezelfde
schema's sturen de parser, de serializer, de vormstand en de naslag in de
editor. `bun run docs:referentie` schrijft het bestand opnieuw.
