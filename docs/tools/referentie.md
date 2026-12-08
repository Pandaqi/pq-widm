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
| `Spelleider` | tekst | nee | geen | geen |
| `Beschrijving` | tekstblok | nee | geen | geen |
| `AantalSpelers` | getal | nee | geen | geen |
| `Duur` | duur | nee | geen | geen |
| `Bijgewerkt` | tekst | nee | geen | geen |

### Speler

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Kleur` | kleur | nee | geen | geen |
| `Team` | tekst | nee | geen | geen |
| `Code` | tekst | nee | geen | geen |

### Opdracht

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Intro` | tekstblok | nee | geen | geen |
| `Pot` | getal | nee | geen | geen |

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

#### Record: Vraag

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

#### Record: Scherm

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

#### Record: Slot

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

#### Record: Kanaal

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

### Mol

Hints en geheime opdrachten.

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Naam` | tekst | nee | geen | geen |
| `Rolcheck` | jaNee | nee | Ja | geen |
| `Molpost` | jaNee | nee | Ja | geen |
| `Hints` | jaNee | nee | Ja | geen |
| `Hulpmiddelen` | jaNee | nee | Ja | geen |
| `Codes` | getal | nee | 1 | geen |
| `MolpostLimiet` | getal | nee | 3 | geen |

#### Record: Hint

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Hint` | tekstblok | ja | geen | geen |
| `Opdracht` | tekst | nee | geen | geen |
| `Na` | duur | nee | geen | geen |
| `Voor` | tekst | nee | Iedereen | geen |
| `Kosten` | getal | nee | 0 | geen |
| `Onthul` | keuze | nee | Automatisch | Automatisch, Handmatig |
| `Geluid` | jaNee | nee | Nee | geen |

#### Record: Geheim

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
### Mol
Rolcheck => Ja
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

### Spellen

Jokers, kas, veiling, koffers, bommen en de jury.

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Naam` | tekst | nee | geen | geen |
| `Munteenheid` | tekst | nee | euro | geen |
| `Kas` | keuze | nee | groep | groep, team, speler |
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

#### Record: Joker

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Aantal` | getal | nee | 1 | geen |
| `Waarde` | tekst | nee | 1 punt | geen |
| `Verhandelbaar` | jaNee | nee | Nee | geen |

#### Record: Vrijstelling

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Soort` | keuze | nee | Groen | Groen, Zwart, Groep |
| `Voor` | tekst | nee | geen | geen |
| `Verloopt` | jaNee | nee | Ja | geen |

#### Record: Koffer

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Bedrag` | getal | nee | 0 | geen |
| `Open` | jaNee | nee | Nee | geen |

#### Record: Veiling

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Kavel` | tekst | nee | Joker | geen |
| `Startbod` | getal | nee | 0 | geen |
| `Stap` | getal | nee | 50 | geen |
| `Gesloten` | jaNee | nee | Nee | geen |

#### Record: Bom

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Tijd` | duur | nee | 1m | geen |
| `Geld` | getal | nee | 0 | geen |
| `Zichtbaar` | jaNee | nee | Nee | geen |

#### Record: Dilemma

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `OptieA` | tekst | nee | Optie A | geen |
| `OptieB` | tekst | nee | Optie B | geen |
| `GevolgA` | tekstblok | nee | geen | geen |
| `GevolgB` | tekstblok | nee | geen | geen |

#### Record: Schuld

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Speler` | tekst | nee | geen | geen |
| `Bedrag` | getal | nee | 0 | geen |

#### Record: Transactie

| Sleutel | Type | Verplicht | Standaard | Waarden |
|---------|------|-----------|-----------|---------|
| `Van` | tekst | nee | geen | geen |
| `Naar` | tekst | nee | geen | geen |
| `Bedrag` | getal | nee | 0 | geen |
| `Reden` | tekst | nee | geen | geen |

Voorbeeld:

```text
### Spellen
Naam => Spellen
Munteenheid => euro
Kas => groep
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

## Voor ontwikkelaars

Deze pagina wordt gegenereerd uit `src/core/widm/schemas.ts`. Dezelfde
schema's sturen de parser, de serializer, de vormstand en de naslag in de
editor. `bun run docs:referentie` schrijft het bestand opnieuw.
