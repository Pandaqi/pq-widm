import type { Page } from "@playwright/test";

export const MOL_WIDM = `# Pakket
Naam => Geheimenavond
Thema => basis
DigitaleTools => Ja

# Spelers
## Tiamo
## Noor
## Bram

# Mol
## Noor

# Opdrachten
## De avond
### Mol
Naam => Geheimen
Rolcheck => Ja
Molpost => Ja
Hints => Ja
Hulpmiddelen => Ja
Codes => 1
MolpostLimiet => 2

#### Hint: De kluis
Hint => De kluis begint met 19.
Voor => Noor
Na => 2s
Kosten => 0
Onthul => Automatisch

#### Geheim: De klok
Geheim => De klok
Voor => Noor
Tekst => Zorg dat de timer een minuut te vroeg stopt.
Beloning => Een joker
Straf => Niets
Onthul => Handmatig
`;

/** Een molpakket met twee opdrachten, een betaalde hint, een test en een executie. */
export const MOL_PANEEL_WIDM = `# Pakket
Naam => Paneelavond
Thema => basis
DigitaleTools => Ja

# Spelers
## Tiamo
## Noor
## Bram

# Mol
## Noor

# Opdrachten
## De avond
### Mol
Naam => Geheimen
Rolcheck => Ja
Molpost => Ja
Hints => Ja
Hulpmiddelen => Ja
Codes => 1
MolpostLimiet => 2

#### Hint: gratis
Hint => De kluis begint met 19.
Voor => Noor
Na => 2s
Kosten => 0
Onthul => Automatisch

#### Hint: betaald
Hint => De sleutel hangt achter de deur.
Voor => Noor
Na => 0s
Kosten => 1
Onthul => Handmatig

#### Geheim: klok
Geheim => De klok
Voor => Noor
Tekst => Zorg dat de timer een minuut te vroeg stopt.
Beloning => 1 joker
Straf => Geen
Onthul => Handmatig

### Test
Naam => De test
Modus => Live
Punten => 1
Straf => 0
Winst => MeesteGoed
Troeven => Joker
TroefPerSpeler => 1
JokerPunten => 1
Onthul => AanHetEind
Feedback => Nee
Terug => Nee

#### Wie is de mol?
Antwoorden => Tiamo | Noor | Bram
Correct => Noor

### Executie
Naam => De executie
Weergave => Projector
Timing => Handmatig
Afvallers => 1
MolRegel => Ja
Volgorde => Ranglijst
OnthulMol => AanHetEind
TijdPerSpeler => 2s
TijdOnthulling => 1s
Geluid => Nee
Bron => Handmatig
TieBreak => Spelleider
Vrijstelling => Groen
Comeback => Nee
Finale => Nee
Jury => Nee
Molbrief => Nee

## De kluis
### Timer
Naam => kluisklok
Duur => 5m
`;

/** Een sessie voor de M13-paneelbediening, met test en executie. */
export const HOOFDKWARTIER_WIDM = `# Pakket
Naam => Controleavond
Thema => basis
DigitaleTools => Ja

# Spelers
## Tiamo
## Noor
## Bram

# Mol
## Noor

# Opdrachten
## De avond
### Hoofdkwartier
Naam => Controlekamer
Video => Ja
Audio => Ja
Opnemen => Ja
Kwaliteit => 480p
Fps => 15
Kanalen => 4
Chat => Ja
Notities => Ja
ZelfKiezen => Ja
Opslag => Ja
Raster => Ja
MaxTekens => 500
Geschiedenis => 0
MaxOpnames => 0
Welkom => Zet je telefoon neer.
Volgorde => Laserparcours | Keuken | Organisatie

#### Kanaal: Laserparcours
Bron => Camera
Camera => Ja
Audio => Ja
Chat => Ja
Notitie => Blijf achter de lijn.
Status => Bezig | Klaar | Hulp nodig
Spelers => Tiamo | Noor
Opnemen => Ja
Kleur => #e4572e
Apparaten => 0

#### Kanaal: Keuken
Bron => Scherm
Camera => Ja
Audio => Nee
Chat => Ja
Notitie => De sleutel ligt in de lade.
Status => Bezig | Klaar
Opnemen => Ja
Apparaten => 2

#### Kanaal: Organisatie
Bron => Camera
Camera => Nee
Audio => Nee
Chat => Ja
Notitie => Planning staat op tafel.
Status => Loopt | Klaar
Opnemen => Nee
`;

/** Een sessie met het hoofdkwartier en drie proefspelers. */
export const SPELLEIDER_WIDM = `# Pakket
Naam => Regieavond
Thema => basis
DigitaleTools => Ja

# Spelers
## Tiamo
## Noor
## Bram

# Mol
## Noor

# Opdrachten
## Opening
### Timer
Naam => opening
Duur => 5m

## Het gemeentehuis
### Code
Naam => De kluis
Volgorde => deur

#### Slot: deur
Kop => De deur
Tekst => Voer de code in.
Code => 1234
Pogingen => 3

## De test
### Test
Naam => De test
Modus => Live
Punten => 1
Straf => 0
Winst => MeesteGoed
TroefPerSpeler => 0
Onthul => AanHetEind
Feedback => Nee
Terug => Nee

#### Wie is de mol?
Antwoorden => Tiamo | Noor | Bram
Correct => Noor

### Spelleider
Naam => Regie
PotDoel => 1000
PotStap => 100
Geluid => Ja
Noodknop => Bevestigen
Draaiboek => Opening | Het gemeentehuis | De test
`;

/** Een pakket met jokers, koffers, een veiling en de jury. */
