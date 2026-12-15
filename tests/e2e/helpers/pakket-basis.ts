import type { Page } from "@playwright/test";

export const SCHERMEN_WIDM = `# Pakket
Naam => Schermavond
Thema => basis
DigitaleTools => Ja

# Spelers
## Tiamo
## Noor

# Mol
## Noor

# Opdrachten
## De avond
### Schermen
Naam => Avondscherm
Volgorde => welkom | opdracht | tussen | timer | uitslag | executie | einde | pauze
Automatisch => Nee
Loop => Nee
TijdVertraging => 0s
TijdZichtbaar => 8s
Overgang => Zacht

#### welkom
Soort => Tekst
Boodschap => Welkom bij de avond.
Geluid => Gong
Notitie => Groeten doen en de deur dicht.

#### opdracht
Soort => Tekst
Boodschap => De opdracht begint bij het bord.

#### tussen
Soort => Tekst
Boodschap => Even ademhalen.

#### timer
Soort => Timer
Boodschap => Nog tien minuten.

#### uitslag
Soort => Testuitslag

#### executie
Soort => Executie

#### einde
Soort => Vrij
Boodschap => Tot de volgende keer.

#### pauze
Soort => Kleur
Kleur => #000000
Boodschap => Even pauze.
`;

/** Een pakket met een executie zonder test, zodat de spelleider kiest. */
export const EXECUTIE_WIDM = `# Pakket
Naam => Executieavond
Thema => basis
DigitaleTools => Ja

# Spelers
## Tiamo
## Noor
## Bram
## Raf

# Mol
## Noor

# Opdrachten
## De avond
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
Geluid => Ja
Bron => Handmatig
TieBreak => Spelleider
Vrijstelling => Geen
Comeback => Nee
Finale => Nee
Jury => Nee
Molbrief => Nee
`;

/** Een pakket met een timer van twee minuten en twee fasen. */
export const TIMER_WIDM = `# Pakket
Naam => Timeravond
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
### Timer
Naam => hoofdklok
Duur => 2m
Aftellen => Ja
Interactief => Stop
Alarm => Ja
Waarschuwing => 30s
Fases => 1m | 1m
FaseNamen => Start | Slot
Start => Handmatig
Geluid => Nee
Weergave => Groot
Verlengen => 1m
PerSpeler => Nee
Modus => Aftellen
BomMin => 30s
BomMax => 2m
BodStap => 50
Synchroniseer => Nee
Verborgen => Nee
TijdAlsGeld => Nee
Straf => 10s
`;

/** Een pakket met een tijdelijke chat en een maximum van drie berichten. */
export const PORTOFOON_WIDM = `# Pakket
Naam => Chatavond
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
### Portofoon
Naam => Kanaal Noord
Kanaal => pq-widm-e2e-noord
Anoniem => Nee
MaximaleBerichten => 3
Geschiedenis => 5
Moderatie => Ja
Snelheid => 20
`;

/** Een sessie met de portofoon en drie proefspelers, elk in een eigen groep. */
export const CODE_WIDM = `# Pakket
Naam => Codeavond
Thema => basis
DigitaleTools => Ja

# Spelers
## Tiamo
## Noor

# Mol
## Noor

# Opdrachten
## De avond
### Code
Naam => De kluis
Volgorde => hek | kluis
Mastercode => 0000
Geluid => Nee
Afsluiten => Handmatig

#### Slot: hek
Kop => Het hek
Tekst => Voer de code van het hek in.
Type => Getal
Code => 4711
Pogingen => 3
Hint => Kijk op het bord.
HintNa => 2
ToonLengte => Ja
Vrijgave => Het hek zwaait open.
Volgende => kluis

#### Slot: kluis
Kop => De kluis
Velden => 3
Labels => Jaartal | Naam | Stad
Code => 1932 | Noor | Amsterdam
Pogingen => 0
`;

/** Een sessie met de code en twee proefspelers. */
