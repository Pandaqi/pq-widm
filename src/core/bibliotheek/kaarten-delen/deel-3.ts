import type { BibliotheekKaart } from "../types";
import { kaart } from "./kaart";

export const DEEL_3: BibliotheekKaart[] = [
  // Sociaal
  kaart({
    id: "verhoor-ronde",
    titel: "Verhoorronde",
    categorie: "Sociaal",
    uitleg:
      "Twee vragen aan de mol. De antwoorden worden vastgelegd, maar niemand ziet wie de mol is.",
    duur: 15,
    minSpelers: 3,
    maxSpelers: 10,
    materiaal: ["Telefoon"],
    moeilijkheid: 1,
    begeleiding: "Een spelleider",
    tags: ["verhoor", "mol", "vragen"],
    fragment: `## Verhoorronde
### Verhoor
Naam => Verhoor
Modus => WaarOnwaar
Liegen => Wissel
Kosten => 0
Betaal => Gratis
MaxVragen => 2

#### Vraag: de sleutel
Vraag => Ligt de sleutel in de kast?
Van => Speler 1
Onderwerp => De sleutel

#### Vraag: de gang
Vraag => Ben je door de gang gelopen?
Van => Speler 2
Onderwerp => De gang`,
  }),
  kaart({
    id: "biecht-opname",
    titel: "Biecht opnemen",
    categorie: "Sociaal",
    uitleg:
      "Spelers vertellen in een korte opname wat ze nu denken. De afterparty toont het.",
    duur: 10,
    minSpelers: 3,
    maxSpelers: 10,
    materiaal: ["Telefoon"],
    moeilijkheid: 1,
    begeleiding: "Een spelleider",
    tags: ["biecht", "opname", "afterparty"],
    fragment: `## Biecht
### Biecht
Naam => De biecht
Soort => Video
Vraag => Wie verdenk je en waarom?
MaxDuur => 1m
Onthul => BijAfterparty
Anoniem => Nee`,
  }),
  kaart({
    id: "dilemma-ronde",
    titel: "Dilemma-ronde",
    categorie: "Sociaal",
    uitleg:
      "De groep kiest tussen twee opties. Elke keuze heeft een gevolg voor de pot.",
    duur: 15,
    minSpelers: 2,
    maxSpelers: 12,
    materiaal: ["Telefoon"],
    moeilijkheid: 1,
    begeleiding: "Een spelleider",
    tags: ["dilemma", "keuze", "pot"],
    fragment: `## Dilemma-ronde
### Spellen
Naam => Dilemma
Pot => groep
Dilemmas => Ja
Jury => Nee

#### Dilemma: de deur
OptieA => De deur links
OptieB => De deur rechts
GevolgA => De groep verliest 100 euro.
GevolgB => De groep wint een joker.`,
  }),
  kaart({
    id: "onderhandeling",
    titel: "Onderhandeling",
    categorie: "Sociaal",
    uitleg:
      "Eén kavel gaat naar de hoogste bieder. De groep moet samen beslissen hoeveel geld er overblijft.",
    duur: 20,
    minSpelers: 3,
    maxSpelers: 12,
    materiaal: ["Telefoon", "Eventueel speelgeld"],
    moeilijkheid: 2,
    begeleiding: "Een spelleider",
    tags: ["veiling", "geld", "overleg"],
    fragment: `## Onderhandeling
### Spellen
Naam => Onderhandeling
Munteenheid => euro
Pot => groep
Veiling => Ja
Jury => Nee

#### Veiling: kavel 1
Kavel => Joker
Startbod => 100
Stap => 50
Gesloten => Nee`,
  }),
  kaart({
    id: "vertrouwensknop",
    titel: "Vertrouwensknop",
    categorie: "Sociaal",
    uitleg:
      "Iedereen legt een hand op de knop. Wie drukt er als eerste? Het venster bepaalt of het gelijk is.",
    duur: 10,
    minSpelers: 2,
    maxSpelers: 8,
    materiaal: ["Eén gedeeld scherm"],
    moeilijkheid: 1,
    begeleiding: "Zelf",
    tags: ["knop", "reactie", "kort"],
    fragment: `## Vertrouwensknop
### Knop
Naam => Vertrouwensknop
Vraag => Wie durft als eerste te drukken?
Venster => 50ms
Onthul => NaAfloop
Beloning => 1 punt
Straf => 10 euro
Toetsen => 1 | 2 | 3
Geluid => Ja

#### Ronde: de eerste
Vraag => Wie durft als eerste te drukken?
Beloning => 1 punt
Straf => 10 euro`,
  }),
  kaart({
    id: "molboekje-ronde",
    titel: "Molboekje-ronde",
    categorie: "Sociaal",
    uitleg:
      "Elke speler noteert privé wie die verdenkt. De finale leest alleen de laatste keuzes, nooit de redenen.",
    duur: 10,
    minSpelers: 3,
    maxSpelers: 12,
    materiaal: ["Telefoon per speler"],
    moeilijkheid: 1,
    begeleiding: "Zelf",
    tags: ["molboekje", "verdenking", "privé"],
    fragment: `## Molboekje-ronde
### Molboekje
Naam => Molboekje
Reden => Ja
Export => Ja
Finale => Ja
Samenvatting => Beide

#### Ronde: ronde 1
Vraag => Wie verdenk je?

#### Ronde: ronde 2
Vraag => En nu?`,
  }),

  // Fysiek
  kaart({
    id: "estafette",
    titel: "Estafette",
    categorie: "Fysiek",
    uitleg:
      "Twee teams lopen een korte estafette. Bij elke wissel drukt iemand op de knop.",
    duur: 15,
    minSpelers: 4,
    maxSpelers: 16,
    materiaal: ["Twee stopcontactvrije routes", "Telefoon"],
    moeilijkheid: 1,
    begeleiding: "Een spelleider",
    tags: ["sport", "team", "knop"],
    fragment: `## Estafette
### Timer
Naam => Estafette
Duur => 8m
Aftellen => Ja
Geluid => Ja

### Knop
Naam => Wissel
Vraag => Welk team drukt eerst?
Venster => 50ms
Onthul => Direct
Beloning => 10 seconden voorsprong
Toetsen => 1 | 2
Geluid => Ja

#### Ronde: de wissel
Vraag => Welk team drukt eerst?
Beloning => 10 seconden voorsprong`,
  }),
  kaart({
    id: "balans-oefening",
    titel: "Balans-oefening",
    categorie: "Fysiek",
    uitleg:
      "De groep houdt samen een voorwerp in balans. Elke seconde telt en de klok stopt bij een fout.",
    duur: 10,
    minSpelers: 2,
    maxSpelers: 10,
    materiaal: ["Een lang voorwerp", "Telefoon"],
    moeilijkheid: 1,
    begeleiding: "Zelf",
    tags: ["balans", "team", "kort"],
    fragment: `## Balans-oefening
### Timer
Naam => Balans
Duur => 3m
Aftellen => Ja
Interactief => Stop
Geluid => Ja
Weergave => Groot`,
  }),
  kaart({
    id: "hindernisbaan",
    titel: "Hindernisbaan",
    categorie: "Fysiek",
    uitleg:
      "Een korte baan met drie hindernissen. De code aan het eind opent de laatste deur.",
    duur: 25,
    minSpelers: 2,
    maxSpelers: 12,
    materiaal: ["Stoelen", "Touw", "Code"],
    moeilijkheid: 2,
    begeleiding: "Meerdere",
    tags: ["sport", "buiten", "code"],
    fragment: `## Hindernisbaan
### Timer
Naam => Baan
Duur => 5m
Aftellen => Ja
Waarschuwing => 1m
Geluid => Ja

### Code
Naam => De finish
Volgorde => finish

#### Slot: finish
Tekst => Voer de code in die je bij de laatste hindernis vond.
Code => 5521
Pogingen => 3`,
  }),

  // Geld
  kaart({
    id: "veiling-avond",
    titel: "Veilingavond",
    categorie: "Geld",
    uitleg:
      "Drie kavels gaan naar de hoogste bieder. De groep moet kiezen wat een joker waard is.",
    duur: 25,
    minSpelers: 3,
    maxSpelers: 12,
    materiaal: ["Telefoon", "Eventueel speelgeld"],
    moeilijkheid: 2,
    begeleiding: "Een spelleider",
    tags: ["veiling", "geld", "joker"],
    fragment: `## Veilingavond
### Spellen
Naam => Veiling
Munteenheid => euro
Pot => groep
Veiling => Ja
Jury => Nee

#### Veiling: joker
Kavel => Joker
Startbod => 100
Stap => 50
Gesloten => Nee

#### Veiling: vrijstelling
Kavel => Vrijstelling
Startbod => 200
Stap => 100
Gesloten => Nee`,
  }),
  kaart({
    id: "koffer-keuze",
    titel: "Kofferkeuze",
    categorie: "Geld",
    uitleg:
      "Drie koffers met een bedrag. De groep kiest, ruilt en opent er één. De rest gaat naar de pot.",
    duur: 20,
    minSpelers: 2,
    maxSpelers: 10,
    materiaal: ["Telefoon"],
    moeilijkheid: 1,
    begeleiding: "Een spelleider",
    tags: ["koffers", "geld", "keuze"],
    fragment: `## Kofferkeuze
### Spellen
Naam => Koffers
Munteenheid => euro
Pot => groep
Koffers => Ja
Jury => Nee

#### Koffer: koffer 1
Bedrag => 100
Open => Nee

#### Koffer: koffer 2
Bedrag => 500
Open => Nee

#### Koffer: koffer 3
Bedrag => 1000
Open => Nee`,
  }),
  kaart({
    id: "hintwinkel",
    titel: "Hintwinkel",
    categorie: "Geld",
    uitleg:
      "Hints kosten geld, punten of een joker. De groep beslist wat een aanwijzing waard is.",
    duur: 15,
    minSpelers: 2,
    maxSpelers: 12,
    materiaal: ["Telefoon"],
    moeilijkheid: 1,
    begeleiding: "Een spelleider",
    tags: ["hints", "geld", "punten"],
    fragment: `## Hintwinkel
### Hints
Naam => Hintwinkel
Munteenheid => euro
Puntennaam => punten

#### Hint: de deur
Tekst => De sleutel hangt achter de deur.
Prijs => 1
Betaal => Geld
Moment => Na de eerste opdracht
Voor => Iedereen
Max => 2
Categorie => zoeken

#### Hint: de code
Tekst => De code begint met 4.
Prijs => 1
Betaal => Punten
Max => 1
Categorie => code`,
  }),

];
