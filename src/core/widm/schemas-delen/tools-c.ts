import type { ToolSchema } from "../../types";
import { blok, duur, getal, jaNee, keuze, lijst, record, tekst } from "./basis";

export const knop: ToolSchema = {
  sleutels: {
    naam: tekst("Naam", { help: "De naam van deze drukknop." }),
    vraag: tekst("Vraag", {
      default: "Wie drukt eerst?",
      help: "De vraag die spelers boven de knop zien.",
    }),
    venster: duur("Venster", {
      default: 50,
      help: "Binnen deze tijd telt een tweede druk als gelijk. Meestal is 50ms goed.",
    }),
    onthul: keuze("Onthul", ["Direct", "NaAfloop", "Nooit"], "NaAfloop", {
      help: "Wanneer de uitslag zichtbaar wordt.",
    }),
    beloning: tekst("Beloning", {
      help: "Wat de winnaar krijgt, bijvoorbeeld een joker.",
    }),
    straf: tekst("Straf", {
      help: "Wat de verliezer moet doen.",
    }),
    toetsen: lijst("Toetsen", {
      help: "Welke toets elke speler gebruikt, gescheiden door een pijp.",
    }),
    geluid: jaNee("Geluid", true, {
      help: "Laat een geluid horen bij een druk.",
    }),
  },
  records: {
    ronde: record("Ronde", "Ronde", {
      vraag: tekst("Vraag", {
        help: "De vraag van deze ronde.",
      }),
      beloning: tekst("Beloning", {
        help: "Wat de winnaar van deze ronde krijgt.",
      }),
      straf: tekst("Straf", {
        help: "Wat de verliezer van deze ronde moet doen.",
      }),
    }),
  },
};

/** Vragen aan de mol of aan een speler naar keuze. Vroeger heette dit Biecht. */
export const verhoor: ToolSchema = {
  sleutels: {
    naam: tekst("Naam", {
      help: "De naam van dit verhoor, bijvoorbeeld Het Verhoor.",
    }),
    modus: keuze("Modus", ["WaarOnwaar", "Tekst", "Vrij"], "WaarOnwaar", {
      help: "WaarOnwaar laat spelers liegen of waarheid kiezen. Tekst vraagt om een getypt antwoord. Vrij laat alles toe.",
    }),
    liegen: keuze("Liegen", ["Nee", "Ja", "Wissel", "Vrij"], "Nee", {
      help: "Mag degene die antwoordt liegen? Wissel laat het per vraag om en om gaan.",
    }),
    kosten: getal("Kosten", {
      default: 0,
      min: 0,
      help: "Hoeveel een vraag kost. Nul betekent gratis.",
    }),
    betaal: keuze("Betaal", ["Gratis", "Punten", "Geld", "Joker"], "Gratis", {
      help: "Waarmee de vraag wordt betaald.",
    }),
    hint: blok("Hint", {
      help: "Een hint die spelers kunnen lezen voordat ze een vraag stellen.",
    }),
    maxvragen: getal("MaxVragen", {
      default: 0,
      min: 0,
      help: "Hoeveel vragen er in totaal mogen. Nul betekent onbeperkt.",
    }),
  },
  records: {
    vraag: record("Vraag", "Vraag", {
      vraag: blok("Vraag", {
        help: "De vraag die gesteld kan worden.",
      }),
      van: tekst("Van", {
        help: "Wie de vraag stelt. Leeg betekent iedereen.",
      }),
      onderwerp: tekst("Onderwerp", {
        help: "Waar de vraag over gaat, bijvoorbeeld geld of de mol.",
      }),
      kosten: getal("Kosten", {
        min: 0,
        help: "Wat deze vraag kost. Leeg gebruikt de standaard.",
      }),
      betaal: keuze("Betaal", ["Gratis", "Punten", "Geld", "Joker"], undefined, {
        help: "Waarmee deze vraag wordt betaald. Leeg gebruikt de standaard.",
      }),
    }),
  },
};

/** Een biecht is een speler die iets voor zichzelf inspreekt of filmt. */
export const biecht: ToolSchema = {
  sleutels: {
    naam: tekst("Naam", {
      help: "De naam van deze biecht, bijvoorbeeld Biecht 1.",
    }),
    soort: keuze("Soort", ["Video", "Audio", "Tekst"], "Video", {
      help: "Hoe spelers hun biecht opnemen: met beeld, alleen geluid of als tekst.",
    }),
    vraag: blok("Vraag", {
      help: "De vraag die spelers voor zichzelf beantwoorden, bijvoorbeeld Wie verdenk je?",
    }),
    maxduur: duur("MaxDuur", {
      default: 60000,
      help: "Hoe lang een opname mag duren.",
    }),
    maxtekens: getal("MaxTekens", {
      default: 600,
      min: 1,
      help: "Het maximale aantal tekens voor een getypte biecht.",
    }),
    onthul: keuze("Onthul", ["BijAfterparty", "Nooit", "Handmatig"], "BijAfterparty", {
      help: "BijAfterparty toont alle biechten in de afterparty. Handmatig kiest de spelleider.",
    }),
    anoniem: jaNee("Anoniem", false, {
      help: "Verberg wie een biecht maakte tot de onthulling.",
    }),
  },
  records: {},
};

export const molboekje: ToolSchema = {
  sleutels: {
    naam: tekst("Naam", {
      help: "De naam van dit molboekje.",
    }),
    reden: jaNee("Reden", true, {
      help: "Laat spelers opschrijven waarom ze iemand verdenken.",
    }),
    export: jaNee("Export", true, {
      help: "Laat spelers hun molboekje bewaren.",
    }),
    finale: jaNee("Finale", true, {
      help: "Toon de verdenkingen in de finale.",
    }),
    samenvatting: keuze(
      "Samenvatting",
      ["PerSpeler", "Beide", "Slim"],
      "PerSpeler",
      {
        help: "PerSpeler toont elk boekje apart. Slim groepeert de meest verdachte spelers.",
      },
    ),
  },
  records: {
    ronde: record("Ronde", "Ronde", {
      vraag: tekst("Vraag", {
        help: "De vraag die spelers in deze ronde beantwoorden.",
      }),
    }),
    notitie: record("Notitie", "Notitie", {
      over: tekst("Over", {
        help: "Over wie de notitie gaat. Leeg betekent een notitie over de hele avond.",
      }),
      tekst: blok("Tekst", {
        help: "Wat de speler wil onthouden over deze persoon of ronde.",
      }),
      geld: getal("Geld", {
        min: 0,
        help: "Hoeveel geld deze speler voor de pot opleverde.",
      }),
      stem: tekst("Stem", {
        help: "Op wie deze speler stemde, bijvoorbeeld bij de test of de eliminatie.",
      }),
    }),
  },
};

export const hints: ToolSchema = {
  sleutels: {
    naam: tekst("Naam", { help: "De naam van deze hintlijst." }),
    munteenheid: tekst("Munteenheid", {
      default: "euro",
      help: "Het woord achter een bedrag, bijvoorbeeld euro.",
    }),
    puntennaam: tekst("Puntennaam", {
      default: "punten",
      help: "Hoe een punt heet, bijvoorbeeld punten of munten.",
    }),
  },
  records: {
    hint: record("Hint", "Hint", {
      tekst: blok("Tekst", {
        help: "De hint die de speler kan kopen of krijgen.",
      }),
      prijs: getal("Prijs", {
        default: 0,
        min: 0,
        help: "Wat de hint kost. Nul betekent gratis.",
      }),
      betaal: keuze("Betaal", ["Gratis", "Punten", "Geld", "Joker"], "Gratis", {
        help: "Waarmee de hint wordt betaald.",
      }),
      moment: tekst("Moment", {
        default: "Altijd",
        help: "Wanneer de hint beschikbaar is, bijvoorbeeld Altijd of Na opdracht 2.",
      }),
      voor: tekst("Voor", {
        default: "Iedereen",
        help: "Wie de hint mag kopen.",
      }),
      max: getal("Max", {
        default: 0,
        min: 0,
        help: "Hoeveel keer deze hint verkocht mag worden. Nul betekent onbeperkt.",
      }),
      categorie: tekst("Categorie", {
        default: "algemeen",
        help: "Een groep voor deze hint, zodat je hints kunt filteren.",
      }),
    }),
  },
};

export const media: ToolSchema = {
  sleutels: {
    naam: tekst("Naam", { help: "De naam van dit mediamoment." }),
    leader: tekst("Leader", {
      help: "Een video of animatie in de map media/, bijvoorbeeld media/leader.mp4.",
    }),
    muziek: tekst("Muziek", {
      help: "Achtergrondmuziek, bijvoorbeeld media/intro.mp3.",
    }),
    geluid: tekst("Geluid", {
      help: "Een geluidseffect bij de start, bijvoorbeeld media/gong.mp3.",
    }),
    volume: getal("Volume", {
      default: 70,
      min: 0,
      max: 100,
      help: "Het volume van 0 tot 100.",
    }),
    ondertitels: tekst("Ondertitels", {
      help: "Een WebVTT-bestand, bijvoorbeeld media/leader.vtt.",
    }),
    sfeer: keuze(
      "Sfeer",
      ["donker", "neutraal", "fel", "rood", "groen"],
      "donker",
      {
        help: "De sfeer van het scherm tijdens dit moment.",
      },
    ),
    duur: duur("Duur", {
      help: "Stopt de media vanzelf na deze tijd. Leeg betekent handmatig.",
    }),
    automatisch: jaNee("Automatisch", false, {
      help: "Start de media vanzelf als dit scherm opent.",
    }),
    loop: jaNee("Loop", false, {
      help: "Laat de media steeds opnieuw beginnen.",
    }),
    doel: keuze("Doel", ["Scherm", "Spelleider", "Beide"], "Scherm", {
      help: "Waar de media te zien is: op het grote scherm, bij de spelleider of op beide.",
    }),
  },
  records: {
    moment: record("Moment", "Moment", {
      soort: keuze(
        "Soort",
        ["Molbrief", "Fotomuur", "RoodGroen", "Countdown"],
        "Molbrief",
        {
          help: "Wat dit moment toont: een brief, een fotomuur, een roodgroen-scherm of een aftelling.",
        },
      ),
      beeld: tekst("Beeld", {
        help: "Een foto in de map media/, bijvoorbeeld media/foto/molbrief.webp.",
      }),
      video: tekst("Video", {
        help: "Een korte video in de map media/, bijvoorbeeld media/brief.mp4.",
      }),
      tekst: blok("Tekst", {
        help: "De tekst die bij dit moment hoort.",
      }),
      alt: tekst("Alt", {
        help: "Korte beschrijving voor wie het beeld of de video niet ziet.",
      }),
      op: duur("Op", {
        help: "Opent automatisch na deze tijd vanaf de start. Leeg is handmatig.",
      }),
      duur: duur("Duur", {
        help: "Blijft staan tot de spelleider sluit, tenzij je hier een tijd zet.",
      }),
    }),
  },
};

export const productie: ToolSchema = {
  sleutels: {
    naam: tekst("Naam", { help: "De naam van deze productielijst." }),
    locatie: tekst("Locatie", { help: "Waar de activiteit plaatsvindt." }),
    binnen: jaNee("Binnen", undefined, {
      help: "Zet aan als de activiteit binnen is.",
    }),
    weer: tekst("Weer", {
      help: "Wat je moet weten over het weer, bijvoorbeeld Regen verwacht.",
    }),
    bereikbaarheid: tekst("Bereikbaarheid", {
      help: "Hoe spelers en crew op de locatie komen.",
    }),
    vergunning: jaNee("Vergunning", undefined, {
      help: "Zet aan als er een vergunning nodig of geregeld is.",
    }),
    ehbo: tekst("EHBO", {
      help: "Wie er eerste hulp kan geven en waar de kit staat.",
    }),
    verzekering: jaNee("Verzekering", undefined, {
      help: "Zet aan als de activiteit verzekerd is.",
    }),
    noodplan: blok("Noodplan", {
      help: "Wat iedereen doet bij een noodgeval.",
    }),
    privacy: jaNee("Privacy", true, {
      help: "Zet aan als je afspraken over foto's en gegevens hebt vastgelegd.",
    }),
    budget: getal("Budget", {
      default: 0,
      min: 0,
      help: "Het totale budget voor de activiteit.",
    }),
    leeftijd: keuze(
      "Leeftijd",
      ["8-12", "12-16", "16+", "18+", "familie"],
      "16+",
      {
        help: "Voor welke leeftijd de activiteit bedoeld is.",
      },
    ),
    groep: getal("Groep", {
      default: 0,
      min: 0,
      help: "Hoeveel deelnemers je verwacht.",
    }),
    teams: getal("Teams", {
      default: 0,
      min: 0,
      help: "Hoeveel teams er zijn.",
    }),
    presentatoren: getal("Presentatoren", {
      default: 1,
      min: 1,
      help: "Hoeveel presentatoren of spelleiders er zijn.",
    }),
    print: lijst("Print", {
      help: "Wat er geprint moet worden, gescheiden door een pijp.",
    }),
    checklist: lijst("Checklist", {
      help: "De vaste punten die je vooraf controleert, gescheiden door een pijp.",
    }),
    reserve: blok("Reserve", {
      help: "Een plan B als iets niet lukt.",
    }),
  },
  records: {
    taak: record("Taak", "Taak", {
      wie: tekst("Wie", { help: "Wie deze taak doet." }),
      wanneer: tekst("Wanneer", { help: "Wanneer de taak klaar moet zijn." }),
      status: keuze("Status", ["Open", "Bezig", "Klaar"], "Open", {
        help: "Hoe ver deze taak is.",
      }),
    }),
    materiaal: record("Materiaal", "Materiaal", {
      aantal: getal("Aantal", {
        default: 1,
        min: 0,
        help: "Hoeveel je nodig hebt.",
      }),
      waar: tekst("Waar", { help: "Waar het materiaal ligt of vandaan komt." }),
      opdracht: tekst("Opdracht", {
        help: "Bij welke opdracht dit materiaal hoort.",
      }),
      wie: tekst("Wie", { help: "Wie het materiaal meeneemt." }),
      status: keuze("Status", ["Open", "Bezig", "Klaar"], "Open", {
        help: "Hoe ver dit materiaal is.",
      }),
    }),
    crew: record("Crew", "Crew", {
      rol: tekst("Rol", { help: "Wat deze persoon doet." }),
      telefoon: tekst("Telefoon", {
        help: "Het telefoonnummer van deze persoon.",
      }),
      status: keuze("Status", ["Open", "Bezig", "Klaar"], "Open", {
        help: "Of deze persoon is ingewerkt of bevestigd.",
      }),
    }),
    locatie: record("Locatie", "Locatie", {
      adres: tekst("Adres", { help: "Het adres van deze locatie." }),
      binnen: jaNee("Binnen", undefined, {
        help: "Zet aan als deze locatie binnen is.",
      }),
      parkeren: jaNee("Parkeren", undefined, {
        help: "Zet aan als er parkeerplek is.",
      }),
      ov: tekst("OV", { help: "Hoe je met het openbaar vervoer komt." }),
      toegankelijk: jaNee("Toegankelijk", undefined, {
        help: "Zet aan als de locatie toegankelijk is voor iedereen.",
      }),
      vergunning: jaNee("Vergunning", undefined, {
        help: "Zet aan als er een vergunning is.",
      }),
      wie: tekst("Wie", { help: "Wie de locatie regelt." }),
      status: keuze("Status", ["Open", "Bezig", "Klaar"], "Open", {
        help: "Hoe ver deze locatie is.",
      }),
    }),
    checklist: record("Checklist", "Checklist", {
      klaar: jaNee("Klaar", undefined, {
        help: "Zet aan als dit punt klaar is.",
      }),
      wie: tekst("Wie", { help: "Wie dit punt afvinkt." }),
    }),
    budgetpost: record("Budgetpost", "Budgetpost", {
      bedrag: getal("Bedrag", {
        default: 0,
        min: 0,
        help: "Hoeveel deze post kost of oplevert.",
      }),
      soort: keuze("Soort", ["Kost", "Dekking"], "Kost", {
        help: "Kost is geld dat je uitgeeft. Dekking is geld dat je krijgt.",
      }),
      betaald: jaNee("Betaald", undefined, {
        help: "Zet aan als deze post al betaald is.",
      }),
      status: keuze("Status", ["Open", "Bezig", "Klaar"], "Open", {
        help: "Hoe ver deze post is.",
      }),
    }),
  },
};

export const spelleider: ToolSchema = {
  sleutels: {
    naam: tekst("Naam", { help: "De naam van dit spelleidersblok." }),
    thema: tekst("Thema", {
      help: "Aanbeveling voor de hele app. Leeg betekent het thema van het pakket.",
    }),
    potdoel: getal("PotDoel", {
      default: 5000,
      min: 1,
      help: "Doelbedrag van de pot, in euro's.",
    }),
    potstap: keuze("PotStap", ["50", "100", "250"], "100", {
      help: "Hoeveel geld één klik op de potknop toevoegt.",
    }),
    geluid: jaNee("Geluid", true, {
      help: "Laat geluiden horen bij de bediening.",
    }),
    noodknop: keuze("Noodknop", ["Direct", "Bevestigen"], "Bevestigen", {
      help: "Direct stopt meteen. Bevestigen vraagt eerst om een klik.",
    }),
    draaiboek: lijst("Draaiboek", {
      help: "De volgorde van de opdrachten in het draaiboek, gescheiden door een pijp.",
    }),
  },
  records: {},
};
