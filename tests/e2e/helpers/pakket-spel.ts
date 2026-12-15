import type { Page } from "@playwright/test";

export const SPELLEN_WIDM = `# Pakket
Naam => Spellenavond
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
### Spellen
Naam => Spellen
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
Jury => Afgevallen
Finale => Ja

#### Joker: eerste joker
Aantal => 1
Waarde => 1 punt
Verhandelbaar => Ja

#### Koffer: koffer 1
Bedrag => 500
Open => Nee

#### Veiling: kavel 1
Kavel => Joker
Startbod => 100
Stap => 50
Gesloten => Nee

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
`;

/** Een pakket met alleen de kas, zodat elk systeem uit staat. */
export const SPELLEN_MINIMAAL_WIDM = `# Pakket
Naam => Stille kas
Thema => basis
DigitaleTools => Ja

# Spelers
## Tiamo
## Noor

# Mol
## Noor

# Opdrachten
## De avond
### Spellen
Kas => groep
`;

/** Een pakket met alle zeven M21-opdrachtvormen naast elkaar. */
export const M21_WIDM = `# Pakket
Naam => Opdrachtenavond
Thema => basis
DigitaleTools => Ja

# Spelers
## Tiamo
## Noor
## Bram

# Mol
## Noor

# Opdrachten
## De opdracht
### Speurtocht
Naam => Zoektocht
Volgorde => finish
Modus => Code

#### Checkpoint: finish
Code => 0000
Tekst => Terug bij de spelleider.
Foto => Ja

### Foto
Naam => Foto
Beoordeling => Beide
MaxInzendingen => 3

#### Opdracht: de deur
Tekst => Maak een foto van de deur.
Punten => 2

#### Opdracht: de gang
Tekst => Maak een foto van de gang.
Punten => 1
Voor => Bram

### Video
Naam => Video
MaxDuur => 1s

#### Opdracht: de gang
Tekst => Film de gang.

### Hints
Naam => Hints

#### Hint: de deur
Tekst => Kijk achter de deur.
Prijs => 100
Betaal => Geld

### Molboekje
Naam => Molboekje
Finale => Ja

#### Ronde: ronde 1
Vraag => Wie verdenk je?

### Knop
Naam => Knop
Onthul => Nooit
Toetsen => 1 | 2 | 3

### Biecht
Naam => Biecht
Liegen => Ja
Kosten => 2
Betaal => Punten
Hint => De mol liegt.

#### Vraag: de sleutel
Vraag => Ligt de sleutel in de kast?
`;

/** Hetzelfde M21-pakket, maar met een vaste hostcode uit het pakket. */
export const M21_HOSTCODE_WIDM = M21_WIDM.replace(
  "Naam => Opdrachtenavond",
  "Naam => Opdrachtenavond\nHostcode => 4321",
);

/** Een sessie met alle M21-tools en drie proefspelers. */
export const MEDIA_WIDM = `# Pakket
Naam => Media-avond
Thema => basis
DigitaleTools => Ja

# Spelers
## Tiamo
## Noor
## Bram

# Mol
## Noor

# Opdrachten
## De opening
### Media
Naam => De opening
Leader => media/leader.mp4
Muziek => media/intro.mp3
Volume => 70
Ondertitels => media/leader.vtt
Sfeer => donker
Duur => 45s
Automatisch => Nee
Loop => Nee
Doel => Scherm

#### Moment: de brief
Soort => Molbrief
Beeld => media/foto/brief.webp
Alt => Een gesloten envelop
Op => 5s

#### Moment: de uitslag
Soort => RoodGroen
Tekst => De uitslag
Op => 40s
`;

/** Een sessie met de media-tool en drie proefspelers. */
export const PRODUCTIE_WIDM = `# Pakket
Naam => Productieavond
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
## Het gemeentehuis
Tijd => 20m
Materiaal => 4 enveloppen | 1 kluis
Crew => Tiamo (spelleider) | Noor (camera)
Opzet => >
  Zet de kluis in de hal.
  Test de code.
Reserve => >
  Bij regen gebruiken we de gang.
Checklist => kluis testen | enveloppen vullen
Print => briefgeld | molboekjes
Binnen => Nee

### Productie
Naam => De voorbereiding
Locatie => Buurthuis De Brug
Binnen => Ja
Weer => Droog
Bereikbaarheid => Bus 5, halte kerk
Vergunning => Nee
EHBO => Bram
Verzekering => Ja
Noodplan => >
  Bel 112. Verzamel de groep bij de ingang.
Privacy => Ja
Budget => 150
Leeftijd => 16+
Groep => 40
Teams => 4
Presentatoren => 2
Print => briefgeld | jokers | molboekjes
Checklist => kluis testen | enveloppen vullen
Reserve => >
  Bij regen gebruiken we de gang.

#### Taak: kluis testen
Wie => Bram
Wanneer => 18:00
Status => Open

#### Materiaal: enveloppen
Aantal => 4
Waar => balie
Opdracht => Het gemeentehuis
Status => Open

#### Crew: Tiamo
Rol => Spelleider
Telefoon => 0612345678
Status => Klaar

#### Locatie: Buurthuis De Brug
Adres => Dorpsstraat 1
Binnen => Ja
Parkeren => Ja
OV => Bus 5
Toegankelijk => Ja
Vergunning => Nee
Status => Open

#### Checklist: geluid testen
Klaar => Nee
Wie => Noor

#### Budgetpost: briefgeld
Bedrag => 25
Soort => Kost
Betaald => Nee
Status => Open
`

/** Een sessie met de productietool en vier proefspelers. */
