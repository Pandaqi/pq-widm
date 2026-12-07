/**
 * Het referentievoorbeeld uit de roadmap. Dit bestand wordt als golden file
 * gebruikt en door de editor als startpunt aangeboden.
 */
export const VOORBEELD_WIDM = `// Proefpakket voor de demo-avond.
// Regels die met // beginnen zijn commentaar.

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

#### hek
Tekst => Voer de code van het hek in.
Code => 4711
Pogingen => 3
Hint => Tel de jaartallen op de poster bij elkaar op.

#### kluis
Tekst => De kluis vraagt om vier cijfers.
Code => 1932
Pogingen => 2

### Schermen
Volgorde => goed | fout
Automatisch => Nee

#### goed
Kleur => #1f5c40
Boodschap => Het hek zwaait open.
TijdZichtbaar => 4s

#### fout
Kleur => #8c2f1f
Boodschap => De code is niet juist. Probeer opnieuw.

## De Test
### Test
Naam => De test van aflevering 1
Modus => Live
Punten => 1
Straf => 0
Winst => MeesteGoed
Troeven => Joker | AntwoordWeg | Overslaan
TroefPerSpeler => 1
JokerPunten => 1
MaximaleTijd => 10m
Onthul => AanHetEind
Feedback => Ja
Terug => Ja

#### Wie verliet als eerste de kamer?
Antwoorden => Tiamo | Noor | Bram | Jada
Correct => Noor

#### Hoeveel sleutels hingen er aan het bord?
Type => Getal
Correct => 3

#### Wat deed de mol tijdens de opdracht?
Antwoorden => Niets | Saboteerde de klok | Hielp mee
Correct => Saboteerde de klok
Uitleg => De mol draaide de klok terug.
`;
