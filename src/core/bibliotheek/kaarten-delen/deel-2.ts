import type { BibliotheekKaart } from "../types";
import { kaart } from "./kaart";

export const DEEL_2: BibliotheekKaart[] = [
  // Samenwerken
  kaart({
    id: "brug-bouwen",
    titel: "Brug bouwen",
    categorie: "Samenwerken",
    uitleg:
      "De groep bouwt in tien minuten een brug van papier. Daarna moet er iets overheen rollen.",
    duur: 25,
    minSpelers: 3,
    maxSpelers: 10,
    materiaal: ["Papier", "Tape", "Een knikker"],
    moeilijkheid: 2,
    begeleiding: "Een spelleider",
    tags: ["bouwen", "team", "timer"],
    fragment: `## Brug bouwen
### Timer
Naam => Bouwtijd
Duur => 10m
Aftellen => Ja
Waarschuwing => 2m
Geluid => Ja

### Schermen
Naam => Brug
Overgang => Hard

#### Scherm: opdracht
Soort => Tekst
Boodschap => >
  Bouw een brug van papier en tape. Hij moet een knikker dragen.
Geluid => Gong`,
  }),
  kaart({
    id: "blinddoek-rondleiding",
    titel: "Blinddoek-rondleiding",
    categorie: "Samenwerken",
    uitleg:
      "De ene speler is geblinddoekt, de andere geeft aanwijzingen. Samen halen ze een code.",
    duur: 20,
    minSpelers: 2,
    maxSpelers: 8,
    materiaal: ["Blinddoek", "Telefoon"],
    moeilijkheid: 2,
    begeleiding: "Een spelleider",
    tags: ["vertrouwen", "team", "code"],
    fragment: `## Blinddoek-rondleiding
### Timer
Naam => Rondleiding
Duur => 8m
Aftellen => Ja
Geluid => Ja

### Code
Naam => De deur
Volgorde => deur

#### Slot: deur
Tekst => Voer de code in die je onderweg hoorde.
Code => 2468
Pogingen => 3`,
  }),
  kaart({
    id: "memory-muur",
    titel: "Memory-muur",
    categorie: "Samenwerken",
    uitleg:
      "De groep moet samen twaalf paren onthouden. Praten mag, opschrijven niet.",
    duur: 20,
    minSpelers: 3,
    maxSpelers: 12,
    materiaal: ["Kaartjes", "Tafel"],
    moeilijkheid: 1,
    begeleiding: "Zelf",
    tags: ["geheugen", "team", "tafel"],
    fragment: `## Memory-muur
### Test
Naam => Memory
Punten => 1
Onthul => NaElkeVraag
Feedback => Ja

#### Welk paar hoorde bij elkaar?
Antwoorden => Sleutel en deur | Sleutel en raam | Deur en raam
Correct => Sleutel en deur

#### Hoeveel paren lagen er op tafel?
Type => Getal
Correct => 12

#### Wat lag er naast de sleutel?
Antwoorden => Kaars | Bord | Glas
Correct => Kaars`,
  }),
  kaart({
    id: "touwspel",
    titel: "Touwspel",
    categorie: "Samenwerken",
    uitleg:
      "Iedereen houdt een touw vast. Samen maken jullie een vorm, zonder het touw los te laten.",
    duur: 15,
    minSpelers: 3,
    maxSpelers: 12,
    materiaal: ["Lang touw", "Blinddoeken"],
    moeilijkheid: 1,
    begeleiding: "Een spelleider",
    tags: ["team", "touw", "kort"],
    fragment: `## Touwspel
### Knop
Naam => Touwspel
Vraag => Wie geeft het eerste signaal?
Venster => 50ms
Onthul => NaAfloop
Beloning => De groep mag beginnen
Straf => De groep wacht tien seconden
Toetsen => 1 | 2
Geluid => Ja

#### Ronde: het signaal
Vraag => Wie geeft het eerste signaal?
Beloning => De groep mag beginnen`,
  }),

  // Durven
  kaart({
    id: "hoogtevrees",
    titel: "Hoogtevrees",
    categorie: "Durven",
    uitleg:
      "Een korte opdracht op hoogte. Wie niet durft, doet de variant op de grond. Beide tellen mee.",
    duur: 15,
    minSpelers: 1,
    maxSpelers: 8,
    materiaal: ["Trap of ladder", "Telefoon"],
    moeilijkheid: 3,
    begeleiding: "Meerdere",
    tags: ["hoogte", "durven", "veilig"],
    fragment: `## Hoogtevrees
### Timer
Naam => Hoogte
Duur => 5m
Aftellen => Ja
Geluid => Ja

### Schermen
Naam => Hoogte
Overgang => Zwart

#### Scherm: opdracht
Soort => Tekst
Boodschap => >
  Ga naar de hoogste plek die je durft. Blijf daar tien tellen staan.
Geluid => Spanning`,
  }),
  kaart({
    id: "donkere-kamer",
    titel: "De donkere kamer",
    categorie: "Durven",
    uitleg:
      "De groep gaat één voor één een donkere kamer in en zoekt een code. De deur blijft op een kier.",
    duur: 20,
    minSpelers: 2,
    maxSpelers: 8,
    materiaal: ["Donkere kamer", "Zaklamp", "Code"],
    moeilijkheid: 2,
    begeleiding: "Een spelleider",
    tags: ["donker", "durven", "code"],
    fragment: `## De donkere kamer
### Timer
Naam => Donker
Duur => 6m
Aftellen => Ja
Geluid => Ja

### Code
Naam => De kamer
Volgorde => kamer

#### Slot: kamer
Tekst => Voer de code in die je in het donker vond.
Code => 9081
Pogingen => 3
Hint => De code staat op de tafel.`,
  }),
  kaart({
    id: "smaaktest",
    titel: "Smaaktest",
    categorie: "Durven",
    uitleg:
      "Drie hapjes, drie vragen. De groep raadt wat er in zit zonder te kijken.",
    duur: 15,
    minSpelers: 2,
    maxSpelers: 10,
    materiaal: ["Drie kleine hapjes", "Blinddoek"],
    moeilijkheid: 1,
    begeleiding: "Een spelleider",
    tags: ["eten", "raden", "kort"],
    fragment: `## Smaaktest
### Test
Naam => Smaaktest
Punten => 1
Onthul => NaElkeVraag
Feedback => Ja

#### Wat zat er in het eerste hapje?
Antwoorden => Appel | Peer | Banaan
Correct => Appel

#### Wat zat er in het tweede hapje?
Antwoorden => Kaas | Ham | Tomaat
Correct => Kaas

#### Wat zat er in het derde hapje?
Antwoorden => Chocolade | Aardbei | Citroen
Correct => Citroen`,
  }),

  // Creatief
  kaart({
    id: "fotoronde",
    titel: "Fotoronde",
    categorie: "Creatief",
    uitleg:
      "Twee foto-opdrachten met een duidelijke opdracht. De groep kiest zelf het standpunt en de compositie.",
    duur: 20,
    minSpelers: 1,
    maxSpelers: 12,
    materiaal: ["Telefoon of camera"],
    moeilijkheid: 1,
    begeleiding: "Zelf",
    tags: ["foto", "creatief", "kort"],
    fragment: `## Fotoronde
### Foto
Naam => Fotoronde
Opdracht => Maak twee foto's met een verrassend standpunt.
Beoordeling => Cijfers
MaxInzendingen => 24
MaxGrootte => 20
ToonNamen => Ja

#### Opdracht: van boven
Tekst => Maak een foto van de groep van bovenaf.
Punten => 2
Verplicht => Ja

#### Opdracht: van onder
Tekst => Maak een foto van iets alledaags van onderaf.
Punten => 1`,
  }),
  kaart({
    id: "videoronde",
    titel: "Videoronde",
    categorie: "Creatief",
    uitleg:
      "Twee korte video's van tien seconden. De beste video wint, de rest krijgt een cijfer.",
    duur: 25,
    minSpelers: 1,
    maxSpelers: 12,
    materiaal: ["Telefoon met camera"],
    moeilijkheid: 2,
    begeleiding: "Zelf",
    tags: ["video", "creatief", "kort"],
    fragment: `## Videoronde
### Video
Naam => Videoronde
Opdracht => Film twee scènes van tien seconden.
Beoordeling => Beide
MaxInzendingen => 16
MaxGrootte => 20
MaxDuur => 10s
ToonNamen => Ja

#### Opdracht: de aankomst
Tekst => Film de aankomst van de groep alsof het een film is.
Punten => 2
Verplicht => Ja

#### Opdracht: de reactie
Tekst => Film een reactie zonder woorden.
Punten => 1`,
  }),
  kaart({
    id: "toneel-scene",
    titel: "Toneelscène",
    categorie: "Creatief",
    uitleg:
      "De groep speelt in vijf minuten een scène na. Iedereen doet mee, ook wie niet wil praten.",
    duur: 20,
    minSpelers: 2,
    maxSpelers: 12,
    materiaal: ["Eventueel kleding of props"],
    moeilijkheid: 1,
    begeleiding: "Een spelleider",
    tags: ["toneel", "creatief", "team"],
    fragment: `## Toneelscène
### Timer
Naam => Toneel
Duur => 5m
Aftellen => Ja
Waarschuwing => 1m
Geluid => Ja

### Schermen
Naam => Toneel
Overgang => Zacht

#### Scherm: opdracht
Soort => Tekst
Boodschap => >
  Speel de laatste minuut voor de onthulling na. Zonder woorden.
Geluid => Applaus`,
  }),
  kaart({
    id: "lied-maken",
    titel: "Lied maken",
    categorie: "Creatief",
    uitleg:
      "De groep maakt een couplet over de avond. Na tien minuten zingt iedereen het samen.",
    duur: 20,
    minSpelers: 2,
    maxSpelers: 12,
    materiaal: ["Papier en pen", "Bekend deuntje"],
    moeilijkheid: 1,
    begeleiding: "Zelf",
    tags: ["muziek", "creatief", "team"],
    fragment: `## Lied maken
### Timer
Naam => Lied
Duur => 10m
Aftellen => Ja
Geluid => Ja

### Schermen
Naam => Lied
Overgang => Zacht

#### Scherm: opdracht
Soort => Tekst
Boodschap => >
  Schrijf een couplet over de laatste opdracht. Zing het daarna samen.
Geluid => Applaus`,
  }),

];
