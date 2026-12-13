export const TOOL_BESCHRIJVINGEN: Record<string, string> = {
  timer: "Een klok voor een opdracht, met aftellen en waarschuwing.",
  test: "Vragen, antwoorden, troeven en scores.",
  schermen: "Berichten en scènes op het grote scherm.",
  code: "Sloten, codes en pogingen.",
  portofoon: "Chat binnen de sessie.",
  hoofdkwartier: "Camera's en audio tussen apparaten.",
  mol: "Rolcheck, molinformatie, molpost, hints en geheime opdrachten.",
  spelleider: "Draaiboek en bediening.",
  pot: "De pot, penningmeester en alle schulden en transacties.",
  troeven: "Jokers en vrijstellingen uitdelen en innen.",
  afvallers: "Wie ligt eruit, en met welke rol komt die terug?",
  veiling: "Kavels veilen met een klok en een startbod.",
  koffers: "Koffers met bedragen openen of juist laten staan.",
  bommen: "Bommen met een klok en geld dat afgaat.",
  dilemma: "De groep kiest tussen twee gevolgen.",
  jury: "Afgevallen spelers stemmen op de finalist.",
  spellen: "Jokers, kas, veiling, koffers, bommen en de jury.",
  speurtocht: "Checkpoints met QR, GPS of een code, in een vaste volgorde.",
  inzending: "Foto's, video's of audio inzamelen, beoordelen en één winnaar kiezen.",
  foto: "Foto's inzamelen, beoordelen en één winnaar kiezen.",
  video: "Video's inzamelen, beoordelen en één winnaar kiezen.",
  knop: "Eén gedeeld scherm waarop spelers zo snel mogelijk drukken.",
  verhoor: "Vragen aan de mol, zonder dat de mol verraden wordt.",
  biecht: "Een opname of tekst voor de afterparty.",
  molboekje: "Een privéboekje per speler dat de finale voedt.",
  hints: "Hints kopen met punten, geld of een joker.",
  media: "Een leader, muziek, ondertitels en sfeer op het scherm.",
  productie: "Draaiboek, materiaal, crew, locatie, budget en print voor de avond.",
};

export const TOOL_VOORBEELDEN: Record<string, string> = {
  timer: `### Timer
Naam => hoofdklok
Duur => 20m
Aftellen => Ja
Interactief => Stop
Waarschuwing => 2m
Fases => 5m | 10m | 5m
FaseNamen => Verkenning | Uitvoering | Eindspurt
Modus => Aftellen`,
  test: `### Test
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
Uitleg => De mol draaide de klok terug.`,
  schermen: `### Schermen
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
Soort => Testuitslag`,
  executie: `### Executie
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
Molbrief => Nee`,
  code: `### Code
Volgorde => hek

#### Slot: hek
Tekst => Voer de code van het hek in.
Code => 4711
Pogingen => 3`,
  portofoon: `### Portofoon
Kanaal => veld
Anoniem => Ja
MaximaleBerichten => 10`,
  hoofdkwartier: `### Hoofdkwartier
Kanalen => 4
Video => Ja
Audio => Nee
Opnemen => Ja`,

  mol: `### Rollen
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
Kosten => 0`,
  spelleider: `### Spelleider
Naam => Regie
PotDoel => 5000
PotStap => 100
Geluid => Ja
Noodknop => Bevestigen
Draaiboek => welkom | test | executie`,
  pot: `### Pot en penningmeester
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
Reden => Start`,
  troeven: `### Troeven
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
Verloopt => Ja`,
  afvallers: `### Afvallers
Naam => Afvallers
Afvallers => Bram | Noor`,
  veiling: `### Veiling
Naam => De veiling
Munteenheid => euro

#### Veiling: kavel 1
Kavel => Joker
Startbod => 100
Stap => 50
Gesloten => Nee`,
  koffers: `### Koffers
Naam => De koffers
Munteenheid => euro

#### Koffer: koffer 1
Bedrag => 500
Open => Nee

#### Koffer: koffer 2
Bedrag => 0
Open => Nee`,
  bommen: `### Bommen
Naam => De bommen
Munteenheid => euro

#### Bom: de rode knop
Tijd => 60s
Geld => 250
Zichtbaar => Ja`,
  dilemma: `### Dilemma's
Naam => De dilemma's

#### Dilemma: de deur
OptieA => De deur links
OptieB => De deur rechts
GevolgA => >
  De groep verliest 100 euro.
GevolgB => >
  De groep wint een joker.`,
  jury: `### Jury
Naam => De jury
Jury => Afgevallen
Finale => Ja`,
  spellen: `### Spellen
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
Reden => Start`,
  speurtocht: `### Speurtocht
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
Foto => Ja`,
  inzending: `### Inzendingen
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
Verplicht => Ja`,
  foto: `### Foto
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
Punten => 1`,
  video: `### Video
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
Punten => 1`,
  knop: `### Knop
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
Beloning => 2 punten`,
  verhoor: `### Verhoor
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
Onderwerp => De gang`,
  biecht: `### Biecht
Naam => De biecht
Soort => Video
Vraag => Wie verdenk je en waarom?
MaxDuur => 1m
MaxTekens => 600
Onthul => BijAfterparty
Anoniem => Nee`,
  molboekje: `### Molboekje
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
Vraag => Wie is de mol?`,
  hints: `### Hints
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
Categorie => code`,
  productie: `### Productie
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
Soort => Kost`,
  media: `### Media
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
Op => 40s`,
};

