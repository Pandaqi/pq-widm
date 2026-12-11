import type { RecordSchema, ToolSchema, VeldDef } from "../../types";
import { blok, duur, getal, jaNee, keuze, lijst, record, tekst } from "./basis";

export const knop: ToolSchema = {
  sleutels: {
    naam: tekst("Naam"),
    vraag: tekst("Vraag", { default: "Wie drukt eerst?" }),
    venster: duur("Venster", {
      default: 50,
      help: "Tijd waarbinnen drukken als gelijk tellen, bijvoorbeeld 50ms.",
    }),
    onthul: keuze("Onthul", ["Direct", "NaAfloop", "Nooit"], "NaAfloop"),
    beloning: tekst("Beloning"),
    straf: tekst("Straf"),
    toetsen: lijst("Toetsen", {
      help: "Toetsen per speler, gescheiden door een pijp.",
    }),
    geluid: jaNee("Geluid", true),
  },
  records: {
    ronde: record("Ronde", "Ronde", {
      vraag: tekst("Vraag"),
      beloning: tekst("Beloning"),
      straf: tekst("Straf"),
    }),
  },
};

export const biecht: ToolSchema = {
  sleutels: {
    naam: tekst("Naam"),
    modus: keuze("Modus", ["WaarOnwaar", "Tekst", "Vrij"], "WaarOnwaar"),
    liegen: keuze("Liegen", ["Nee", "Ja", "Wissel", "Vrij"], "Nee"),
    kosten: getal("Kosten", { default: 0, min: 0 }),
    betaal: keuze("Betaal", ["Gratis", "Punten", "Geld", "Joker"], "Gratis"),
    hint: blok("Hint"),
    maxvragen: getal("MaxVragen", {
      default: 0,
      min: 0,
      help: "0 betekent onbeperkt.",
    }),
  },
  records: {
    vraag: record("Vraag", "Vraag", {
      vraag: blok("Vraag"),
      van: tekst("Van"),
      onderwerp: tekst("Onderwerp"),
      kosten: getal("Kosten", { min: 0 }),
      betaal: keuze("Betaal", ["Gratis", "Punten", "Geld", "Joker"], "Gratis"),
    }),
  },
};

export const molboekje: ToolSchema = {
  sleutels: {
    naam: tekst("Naam"),
    reden: jaNee("Reden", true),
    export: jaNee("Export", true),
    finale: jaNee("Finale", true),
    samenvatting: keuze(
      "Samenvatting",
      ["PerSpeler", "Beide", "Slim"],
      "PerSpeler",
    ),
  },
  records: {
    ronde: record("Ronde", "Ronde", {
      vraag: tekst("Vraag"),
    }),
  },
};

export const hints: ToolSchema = {
  sleutels: {
    naam: tekst("Naam"),
    munteenheid: tekst("Munteenheid", { default: "euro" }),
    puntennaam: tekst("Puntennaam", { default: "punten" }),
  },
  records: {
    hint: record("Hint", "Hint", {
      tekst: blok("Tekst"),
      prijs: getal("Prijs", { default: 0, min: 0 }),
      betaal: keuze("Betaal", ["Gratis", "Punten", "Geld", "Joker"], "Gratis"),
      moment: tekst("Moment", { default: "Altijd" }),
      voor: tekst("Voor", { default: "Iedereen" }),
      max: getal("Max", { default: 0, min: 0 }),
      categorie: tekst("Categorie", { default: "algemeen" }),
    }),
  },
};

export const media: ToolSchema = {
  sleutels: {
    naam: tekst("Naam"),
    leader: tekst("Leader", {
      help: "Een video of animatie in de map media/, bijvoorbeeld media/leader.mp4.",
    }),
    muziek: tekst("Muziek", {
      help: "Achtergrondmuziek, bijvoorbeeld media/intro.mp3.",
    }),
    geluid: tekst("Geluid", {
      help: "Een geluidseffect bij de start, bijvoorbeeld media/gong.mp3.",
    }),
    volume: getal("Volume", { default: 70, min: 0, max: 100 }),
    ondertitels: tekst("Ondertitels", {
      help: "Een WebVTT-bestand, bijvoorbeeld media/leader.vtt.",
    }),
    sfeer: keuze(
      "Sfeer",
      ["donker", "neutraal", "fel", "rood", "groen"],
      "donker",
    ),
    duur: duur("Duur", {
      help: "Stopt de media vanzelf na deze tijd. Leeg betekent handmatig.",
    }),
    automatisch: jaNee("Automatisch", false),
    loop: jaNee("Loop", false),
    doel: keuze("Doel", ["Scherm", "Spelleider", "Beide"], "Scherm"),
  },
  records: {
    moment: record("Moment", "Moment", {
      soort: keuze(
        "Soort",
        ["Molbrief", "Fotomuur", "RoodGroen", "Countdown"],
        "Molbrief",
      ),
      beeld: tekst("Beeld", {
        help: "Een foto in de map media/, bijvoorbeeld media/foto/molbrief.webp.",
      }),
      video: tekst("Video", {
        help: "Een korte video in de map media/, bijvoorbeeld media/brief.mp4.",
      }),
      tekst: blok("Tekst"),
      alt: tekst("Alt", {
        help: "Korte beschrijving voor wie het beeld of de video niet ziet.",
      }),
      op: duur("Op", {
        help: "Opent automatisch na deze tijd vanaf de start. Leeg is handmatig.",
      }),
      duur: duur("Duur", {
        help: "Blijft staan tot de host sluit, tenzij je hier een tijd zet.",
      }),
    }),
  },
};

export const productie: ToolSchema = {
  sleutels: {
    naam: tekst("Naam"),
    locatie: tekst("Locatie"),
    binnen: jaNee("Binnen"),
    weer: tekst("Weer"),
    bereikbaarheid: tekst("Bereikbaarheid"),
    vergunning: jaNee("Vergunning"),
    ehbo: tekst("EHBO"),
    verzekering: jaNee("Verzekering"),
    noodplan: blok("Noodplan"),
    privacy: jaNee("Privacy", true),
    budget: getal("Budget", { default: 0, min: 0 }),
    leeftijd: keuze(
      "Leeftijd",
      ["8-12", "12-16", "16+", "18+", "familie"],
      "16+",
    ),
    groep: getal("Groep", { default: 0, min: 0 }),
    teams: getal("Teams", { default: 0, min: 0 }),
    presentatoren: getal("Presentatoren", { default: 1, min: 1 }),
    print: lijst("Print"),
    checklist: lijst("Checklist"),
    reserve: blok("Reserve"),
  },
  records: {
    taak: record("Taak", "Taak", {
      wie: tekst("Wie"),
      wanneer: tekst("Wanneer"),
      status: keuze("Status", ["Open", "Bezig", "Klaar"], "Open"),
    }),
    materiaal: record("Materiaal", "Materiaal", {
      aantal: getal("Aantal", { default: 1, min: 0 }),
      waar: tekst("Waar"),
      opdracht: tekst("Opdracht"),
      wie: tekst("Wie"),
      status: keuze("Status", ["Open", "Bezig", "Klaar"], "Open"),
    }),
    crew: record("Crew", "Crew", {
      rol: tekst("Rol"),
      telefoon: tekst("Telefoon"),
      status: keuze("Status", ["Open", "Bezig", "Klaar"], "Open"),
    }),
    locatie: record("Locatie", "Locatie", {
      adres: tekst("Adres"),
      binnen: jaNee("Binnen"),
      parkeren: jaNee("Parkeren"),
      ov: tekst("OV"),
      toegankelijk: jaNee("Toegankelijk"),
      vergunning: jaNee("Vergunning"),
      wie: tekst("Wie"),
      status: keuze("Status", ["Open", "Bezig", "Klaar"], "Open"),
    }),
    checklist: record("Checklist", "Checklist", {
      klaar: jaNee("Klaar"),
      wie: tekst("Wie"),
    }),
    budgetpost: record("Budgetpost", "Budgetpost", {
      bedrag: getal("Bedrag", { default: 0, min: 0 }),
      soort: keuze("Soort", ["Kost", "Dekking"], "Kost"),
      betaald: jaNee("Betaald"),
      status: keuze("Status", ["Open", "Bezig", "Klaar"], "Open"),
    }),
  },
};

export const spelleider: ToolSchema = {
  sleutels: {
    naam: tekst("Naam"),
    thema: tekst("Thema", {
      help: "Aanbeveling voor de hele app. Leeg betekent het thema van het pakket.",
    }),
    potdoel: getal("PotDoel", {
      default: 5000,
      min: 1,
      help: "Doelbedrag van de pot, in euro's.",
    }),
    potstap: keuze("PotStap", ["50", "100", "250"], "100"),
    geluid: jaNee("Geluid", true),
    noodknop: keuze("Noodknop", ["Direct", "Bevestigen"], "Bevestigen"),
    draaiboek: lijst("Draaiboek"),
  },
  records: {},
};

