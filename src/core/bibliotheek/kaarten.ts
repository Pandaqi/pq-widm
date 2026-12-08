import type { BibliotheekKaart } from "./types";

function kaart(
  invoer: Omit<BibliotheekKaart, "licentie" | "voorbeeld">,
): BibliotheekKaart {
  const voorbeeld = `# Pakket
Naam => ${invoer.titel}
Thema => basis

# Spelers
## Speler 1
## Speler 2

# Mol
## Speler 1

# Opdrachten
${invoer.fragment.trim()}
`;
  return { licentie: "CC0", voorbeeld, ...invoer };
}

export const BIBLIOTHEEK: BibliotheekKaart[] = [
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

  // Sociaal
  kaart({
    id: "biecht-ronde",
    titel: "Biechtronde",
    categorie: "Sociaal",
    uitleg:
      "Twee vragen aan de mol. De antwoorden worden vastgelegd, maar niemand ziet wie de mol is.",
    duur: 15,
    minSpelers: 3,
    maxSpelers: 10,
    materiaal: ["Telefoon"],
    moeilijkheid: 1,
    begeleiding: "Een spelleider",
    tags: ["biecht", "mol", "vragen"],
    fragment: `## Biechtronde
### Biecht
Naam => Biecht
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
Kas => groep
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
Kas => groep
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
Kas => groep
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
Kas => groep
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
