import type { BibliotheekKaart } from "../types";
import { kaart } from "./kaart";

export const DEEL_1: BibliotheekKaart[] = [
  // Zoeken
  kaart({
    id: "zoektocht-binnenstad",
    titel: "Zoektocht door de binnenstad",
    categorie: "Zoeken",
    uitleg:
      "Vier plekken in de stad, elk met een code. De groep loopt van start naar finish en leert onderweg de omgeving kennen.",
    duur: 45,
    minSpelers: 2,
    maxSpelers: 12,
    materiaal: ["Telefoon per team", "Gedrukte codes of QR-kaartjes"],
    moeilijkheid: 2,
    begeleiding: "Een spelleider",
    tags: ["buiten", "stad", "code", "team"],
    fragment: `## Zoektocht door de binnenstad
### Speurtocht
Naam => Zoektocht
Start => 52.0907, 5.1214
Eind => 52.0931, 5.1288
Radius => 40
Modus => Code
Volgorde => start | markt | brug | finish

#### Checkpoint: start
Locatie => 52.0907, 5.1214
Code => 4711
Tekst => Zoek het bord met de jaartallen.
Hint => Bij de kerk.

#### Checkpoint: markt
Locatie => 52.0912, 5.1230
Code => 1932
Tekst => Tel de kramen aan de noordkant.
Hint => De oudste kraam heeft een uithangbord.

#### Checkpoint: brug
Locatie => 52.0920, 5.1250
Code => Brug-42
Tekst => Onder de brug hangt een kaartje.

#### Checkpoint: finish
Locatie => 52.0931, 5.1288
Code => 0000
Tekst => Je bent er. Meld je bij de spelleider.`,
  }),
  kaart({
    id: "qr-jacht",
    titel: "QR-jacht",
    categorie: "Zoeken",
    uitleg:
      "Verstop drie QR-codes in en rond het huis. Spelers scannen ze in de goede volgorde en krijgen pas dan de volgende aanwijzing.",
    duur: 25,
    minSpelers: 2,
    maxSpelers: 10,
    materiaal: ["QR-codes", "Telefoon met camera"],
    moeilijkheid: 1,
    begeleiding: "Zelf",
    tags: ["binnen", "qr", "kort"],
    fragment: `## QR-jacht
### Speurtocht
Naam => QR-jacht
Modus => QR
Radius => 20
Volgorde => kast | keuken | tuin

#### Checkpoint: kast
Code => 1201
Tekst => De volgende code hangt waar je jas hangt.
Hint => Kijk achter de deur.

#### Checkpoint: keuken
Code => 3302
Tekst => Zoek bij het koudste apparaat.
Hint => De koelkast.

#### Checkpoint: tuin
Code => 7703
Tekst => De laatste code zit verstopt bij iets dat groeit.`,
  }),
  kaart({
    id: "gps-route",
    titel: "GPS-route met fallback",
    categorie: "Zoeken",
    uitleg:
      "Een route met drie punten. Wie geen locatie wil delen, typt gewoon de code in. Zo doet iedereen mee.",
    duur: 35,
    minSpelers: 1,
    maxSpelers: 8,
    materiaal: ["Telefoon", "Optioneel: powerbank"],
    moeilijkheid: 2,
    begeleiding: "Zelf",
    tags: ["buiten", "gps", "toegankelijk"],
    fragment: `## GPS-route met fallback
### Speurtocht
Naam => GPS-route
Start => 52.0907, 5.1214
Eind => 52.0931, 5.1288
Radius => 30
Modus => GPS
Volgorde => kerk | park | finish

#### Checkpoint: kerk
Locatie => 52.0907, 5.1214
Code => 8801
Tekst => Bij de kerk staat een bankje. Ga er even zitten.
Hint => De code staat op de leuning.

#### Checkpoint: park
Locatie => 52.0918, 5.1244
Code => 8802
Tekst => Zoek de oudste boom van het park.

#### Checkpoint: finish
Locatie => 52.0931, 5.1288
Code => 8803
Tekst => Je bent bij het eindpunt.`,
  }),
  kaart({
    id: "fotospeurtocht",
    titel: "Fotospeurtocht",
    categorie: "Zoeken",
    uitleg:
      "Drie foto-opdrachten brengen de groep langs details die je normaal mist. De spelleider kiest achteraf de mooiste foto.",
    duur: 30,
    minSpelers: 2,
    maxSpelers: 12,
    materiaal: ["Telefoon of camera per team"],
    moeilijkheid: 1,
    begeleiding: "Zelf",
    tags: ["foto", "buiten", "detail"],
    fragment: `## Fotospeurtocht
### Foto
Naam => Fotospeurtocht
Opdracht => Maak drie foto's die samen een verhaal vertellen.
Beoordeling => Beide
MaxInzendingen => 30
MaxGrootte => 20
ToonNamen => Ja

#### Opdracht: de deur
Tekst => Maak een foto van de mooiste deur die je ziet.
Punten => 2
Verplicht => Ja

#### Opdracht: het detail
Tekst => Maak een foto van iets kleins dat iedereen mist.
Punten => 1

#### Opdracht: de groep
Tekst => Maak een foto waarop de hele groep te zien is, zonder selfie.
Punten => 1`,
  }),
  kaart({
    id: "nachtelijke-speurtocht",
    titel: "Nachtelijke speurtocht",
    categorie: "Zoeken",
    uitleg:
      "Een korte tocht in het donker met een klok. De spanning zit in de tijd, niet in de route.",
    duur: 20,
    minSpelers: 2,
    maxSpelers: 10,
    materiaal: ["Zaklamp", "Telefoon"],
    moeilijkheid: 2,
    begeleiding: "Een spelleider",
    tags: ["buiten", "donker", "timer"],
    fragment: `## Nachtelijke speurtocht
### Speurtocht
Naam => Nachttocht
Modus => Code
Radius => 20
Timer => 20m
Volgorde => poort | lantaarn | finish

#### Checkpoint: poort
Code => 1901
Tekst => De eerste code staat op de poort.
Hint => Kijk laag.

#### Checkpoint: lantaarn
Code => 1902
Tekst => Volg het licht naar de volgende plek.

#### Checkpoint: finish
Code => 1903
Tekst => Terug bij de spelleider.`,
  }),

  // Denken
  kaart({
    id: "codekraken",
    titel: "De kluis kraken",
    categorie: "Denken",
    uitleg:
      "Drie sloten achter elkaar. Elk slot vraagt een andere code en geeft een nieuwe aanwijzing.",
    duur: 20,
    minSpelers: 1,
    maxSpelers: 8,
    materiaal: ["Telefoon of tablet"],
    moeilijkheid: 2,
    begeleiding: "Zelf",
    tags: ["code", "puzzel", "kluis"],
    fragment: `## De kluis kraken
### Code
Naam => De kluis
Volgorde => hek | kluis | kast

#### Slot: hek
Tekst => De code staat op het bord bij de ingang.
Code => 4711
Pogingen => 3

#### Slot: kluis
Tekst => Tel de jaartallen op de poster op.
Code => 1932
Pogingen => 4
Hint => Het antwoord is een jaartal.

#### Slot: kast
Tekst => Gebruik de drie cijfers die je onderweg vond.
Code => 4711 | 1932
Velden => 2
Labels => Jaartal | Code
Pogingen => 2`,
  }),
  kaart({
    id: "rebus",
    titel: "De rebus op het scherm",
    categorie: "Denken",
    uitleg:
      "Twee schermen met een rebus. De groep raadt het woord voordat de klok om is.",
    duur: 15,
    minSpelers: 2,
    maxSpelers: 12,
    materiaal: ["Groot scherm of beamer"],
    moeilijkheid: 1,
    begeleiding: "Een spelleider",
    tags: ["raadsel", "scherm", "kort"],
    fragment: `## De rebus op het scherm
### Schermen
Naam => Rebus
Overgang => Zacht

#### Scherm: eerste
Soort => Tekst
Boodschap => >
  Een huis, een boom en een sleutel. Welk woord zoek je?
Geluid => Spanning

#### Scherm: tweede
Soort => Tekst
Boodschap => >
  De sleutel zit niet in het huis en niet in de boom.
Geluid => Goed`,
  }),
  kaart({
    id: "logica-quiz",
    titel: "Logica-quiz",
    categorie: "Denken",
    uitleg:
      "Drie vragen waarbij je moet nadenken over volgorde en uitsluiting. Geen voorkennis nodig.",
    duur: 15,
    minSpelers: 1,
    maxSpelers: 20,
    materiaal: ["Telefoon per speler"],
    moeilijkheid: 2,
    begeleiding: "Zelf",
    tags: ["quiz", "logica", "kort"],
    fragment: `## Logica-quiz
### Test
Naam => Logica
Punten => 1
Onthul => AanHetEind
Feedback => Ja

#### Wie is als laatste aan de beurt als Noor voor Bram gaat en Bram voor Jada?
Antwoorden => Noor | Bram | Jada
Correct => Jada

#### Hoeveel hoeken heeft een driehoek?
Type => Getal
Correct => 3

#### Een schaar knipt papier. Wat knipt een schaar nog meer?
Antwoorden => Stof | Steen | Water
Correct => Stof`,
  }),
  kaart({
    id: "cryptogram",
    titel: "Cryptogram",
    categorie: "Denken",
    uitleg:
      "Drie open vragen met een cryptische omschrijving. De spelleider leest de antwoorden voor.",
    duur: 20,
    minSpelers: 1,
    maxSpelers: 16,
    materiaal: ["Telefoon per speler", "Papier en pen"],
    moeilijkheid: 2,
    begeleiding: "Een spelleider",
    tags: ["taal", "raadsel", "open"],
    fragment: `## Cryptogram
### Test
Naam => Cryptogram
Punten => 1
Onthul => AanHetEind

#### Welk dier zit verstopt in het woord haven?
Type => Open
Correct => aap

#### Welk woord blijft over als je de eerste letter van mol weglaat?
Type => Open
Correct => ol

#### Noem een woord dat zowel een dier als een werkwoord is.
Type => Open
Correct => aap`,
  }),

];
