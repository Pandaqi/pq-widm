import type { BibliotheekKaart } from "../types";
import { kaart } from "./kaart";

export const DEEL_4: BibliotheekKaart[] = [
  // Muziek
  kaart({
    id: "raad-het-lied",
    titel: "Raad het lied",
    categorie: "Muziek",
    uitleg:
      "Drie fragmenten van bekende liedjes. De groep raadt de titel of de artiest.",
    duur: 15,
    minSpelers: 1,
    maxSpelers: 20,
    materiaal: ["Telefoon of speaker"],
    moeilijkheid: 1,
    begeleiding: "Zelf",
    tags: ["muziek", "raadsel", "quiz"],
    fragment: `## Raad het lied
### Test
Naam => Raad het lied
Punten => 1
Onthul => NaElkeVraag
Feedback => Ja

#### Welk lied hoorde je als eerste?
Antwoorden => Lied A | Lied B | Lied C
Correct => Lied A

#### Wie zong het tweede lied?
Antwoorden => Artiest A | Artiest B | Artiest C
Correct => Artiest B

#### Uit welk jaar komt het derde lied?
Type => Getal
Correct => 1999`,
  }),
  kaart({
    id: "geluidsbingo",
    titel: "Geluidsbingo",
    categorie: "Muziek",
    uitleg:
      "De spelleider speelt korte geluiden af. Wie herkent ze en vult als eerste de kaart?",
    duur: 20,
    minSpelers: 2,
    maxSpelers: 20,
    materiaal: ["Speaker", "Bingokaarten"],
    moeilijkheid: 1,
    begeleiding: "Een spelleider",
    tags: ["geluid", "bingo", "quiz"],
    fragment: `## Geluidsbingo
### Test
Naam => Geluidsbingo
Punten => 1
Onthul => NaElkeVraag
Feedback => Ja

#### Welk geluid hoorde je?
Antwoorden => Trein | Auto | Fiets
Correct => Trein

#### Welk dier hoorde je?
Antwoorden => Hond | Kat | Vogel
Correct => Vogel

#### Welk instrument hoorde je?
Antwoorden => Piano | Gitaar | Trompet
Correct => Trompet`,
  }),

  // Kennis
  kaart({
    id: "actualiteit-quiz",
    titel: "Actualiteitenquiz",
    categorie: "Kennis",
    uitleg:
      "Drie vragen over nieuws van de afgelopen week. Iedereen kan meedoen, ook zonder de krant.",
    duur: 15,
    minSpelers: 1,
    maxSpelers: 20,
    materiaal: ["Telefoon per speler"],
    moeilijkheid: 2,
    begeleiding: "Zelf",
    tags: ["quiz", "nieuws", "kennis"],
    fragment: `## Actualiteitenquiz
### Test
Naam => Actualiteit
Punten => 1
Onthul => AanHetEind

#### In welke maand begint de lente?
Antwoorden => Maart | April | Mei
Correct => Maart

#### Hoeveel dagen heeft een schrikkeljaar?
Type => Getal
Correct => 366

#### Wat is de hoofdstad van Nederland?
Type => Open
Correct => Amsterdam`,
  }),
  kaart({
    id: "geschiedenis-quiz",
    titel: "Geschiedenisquiz",
    categorie: "Kennis",
    uitleg:
      "Drie vragen over jaartallen en gebeurtenissen. De antwoorden komen na elke vraag.",
    duur: 15,
    minSpelers: 1,
    maxSpelers: 20,
    materiaal: ["Telefoon per speler"],
    moeilijkheid: 2,
    begeleiding: "Zelf",
    tags: ["quiz", "geschiedenis", "kennis"],
    fragment: `## Geschiedenisquiz
### Test
Naam => Geschiedenis
Punten => 1
Onthul => NaElkeVraag
Feedback => Ja

#### In welk jaar viel de Berlijnse muur?
Type => Getal
Correct => 1989

#### Wie was de eerste president van de Verenigde Staten?
Type => Open
Correct => George Washington

#### Welke stad was de hoofdstad van het Romeinse Rijk?
Antwoorden => Rome | Athene | Alexandrië
Correct => Rome`,
  }),
  kaart({
    id: "filmquiz",
    titel: "Filmquiz",
    categorie: "Kennis",
    uitleg:
      "Drie vragen over films en series. De groep raadt de titel aan de hand van een scène.",
    duur: 15,
    minSpelers: 1,
    maxSpelers: 20,
    materiaal: ["Telefoon per speler"],
    moeilijkheid: 1,
    begeleiding: "Zelf",
    tags: ["quiz", "film", "kennis"],
    fragment: `## Filmquiz
### Test
Naam => Filmquiz
Punten => 1
Onthul => AanHetEind

#### In welke film zit een blauwe maan?
Antwoorden => Film A | Film B | Film C
Correct => Film A

#### Hoe heet de hoofdpersoon uit de serie?
Type => Open
Correct => Noor

#### Hoeveel delen heeft de reeks?
Type => Getal
Correct => 3`,
  }),
];
