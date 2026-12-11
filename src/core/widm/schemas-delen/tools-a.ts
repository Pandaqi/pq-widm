import type { RecordSchema, ToolSchema, VeldDef } from "../../types";
import { blok, duur, getal, jaNee, keuze, kleur, lijst, record, tekst } from "./basis";

export const timer: ToolSchema = {
  sleutels: {
    naam: tekst("Naam"),
    // De standaard geldt voor de editor. Een handmatig bestand zonder Duur
    // gebruikt de som van de fasen, zoals de specificatie van M09 vraagt.
    duur: duur("Duur", { default: 300000 }),
    aftellen: jaNee("Aftellen", true),
    interactief: keuze("Interactief", ["Nee", "Stop", "Ja"], "Stop"),
    alarm: jaNee("Alarm", true),
    waarschuwing: duur("Waarschuwing"),
    fases: lijst("Fases", {
      help: "Duur per fase, gescheiden door een pijp. De som is de totale duur.",
    }),
    fasenamen: lijst("FaseNamen", {
      help: "Naam per fase, in dezelfde volgorde als Fases.",
    }),
    start: keuze("Start", ["Handmatig", "Automatisch"], "Handmatig"),
    geluid: jaNee("Geluid", true),
    weergave: keuze("Weergave", ["Groot", "Compact"], "Groot"),
    verlengen: duur("Verlengen", { default: 60000 }),
    perspeler: jaNee("PerSpeler", false),
    modus: keuze(
      "Modus",
      ["Aftellen", "Opbouwen", "Knop", "Bom", "Veiling"],
      "Aftellen",
    ),
    bommin: duur("BomMin", { default: 30000 }),
    bommax: duur("BomMax", { default: 120000 }),
    bodstap: getal("BodStap", { default: 50, min: 0 }),
    synchroniseer: jaNee("Synchroniseer", false),
    verborgen: jaNee("Verborgen", false),
    tijdalsgeld: jaNee("TijdAlsGeld", false),
    straf: duur("Straf", { default: 0 }),
  },
  records: {},
};

export const test: ToolSchema = {
  sleutels: {
    naam: tekst("Naam"),
    modus: keuze("Modus", ["Live", "Los", "Gedeeld"], "Live"),
    punten: getal("Punten", { default: 1, min: 0 }),
    straf: getal("Straf", { default: 0, min: 0 }),
    winst: keuze(
      "Winst",
      ["MeesteGoed", "Snelste", "SnelsteTijd", "MinsteFouten", "HoogsteScore"],
      "MeesteGoed",
    ),
    troeven: lijst("Troeven", {
      help: "Joker, AntwoordWeg, Tijd of Overslaan, gescheiden door een pijp.",
    }),
    troefperspeler: getal("Troef per speler", { default: 1, min: 0 }),
    jokerpunten: getal("Jokerpunten", { default: 1, min: 0 }),
    troeftijd: duur("Troef tijd", { default: 30000 }),
    maximaletijd: duur("Maximale tijd"),
    onthul: keuze(
      "Onthul",
      ["Nooit", "NaElkeVraag", "AanHetEind"],
      "AanHetEind",
    ),
    feedback: jaNee("Feedback", false),
    terug: jaNee("Terug", true),
    schudantwoorden: jaNee("Schud antwoorden", false),
  },
  records: {
    vraag: record("Vraag", "Vraag", {
      antwoorden: lijst("Antwoorden"),
      correct: tekst("Correct", {
        help: "Meerdere goede antwoorden mogen, gescheiden door een pijp.",
      }),
      accepteer: lijst("Accepteer", {
        help: "Extra goede antwoorden bij een open vraag.",
      }),
      type: keuze(
        "Type",
        ["Meerkeuze", "Open", "Tekst", "Getal", "JaNee", "WaarNee"],
        "Meerkeuze",
      ),
      uitleg: blok("Uitleg"),
      punten: getal("Punten", { min: 0 }),
      marge: getal("Marge", { default: 0, min: 0 }),
    }),
  },
};

export const schermen: ToolSchema = {
  sleutels: {
    naam: tekst("Naam"),
    volgorde: lijst("Volgorde"),
    automatisch: jaNee("Automatisch", false),
    loop: jaNee("Loop", false),
    automatischdoor: jaNee("Automatisch door", false),
    tijdvertraging: duur("Tijd vertraging"),
    tijdzichtbaar: duur("Tijd zichtbaar", { default: 8000 }),
    overgang: keuze("Overgang", ["Hard", "Zacht", "Zwart"], "Zacht"),
    thema: tekst("Thema"),
  },
  records: {
    scherm: record("Scherm", "Scherm", {
      soort: keuze(
        "Soort",
        ["Kleur", "Tekst", "Beeld", "Timer", "Testuitslag", "Executie", "Vrij"],
        "Tekst",
      ),
      kleur: kleur("Kleur"),
      boodschap: blok("Boodschap"),
      beeld: tekst("Beeld", {
        help: "Een pad naar een afbeelding in het pakket.",
      }),
      alt: tekst("Alt", {
        help: "Korte beschrijving van het beeld voor wie het niet ziet.",
      }),
      geluid: keuze("Geluid", [
        "Spanning",
        "Goed",
        "Fout",
        "Alarm",
        "Gong",
        "Applaus",
      ]),
      tijdvertraging: duur("Tijd vertraging"),
      tijdzichtbaar: duur("Tijd zichtbaar"),
      overgang: keuze("Overgang", ["Hard", "Zacht", "Zwart"]),
      notitie: tekst("Notitie", {
        help: "Alleen voor de presentator, nooit op het scherm.",
      }),
    }),
  },
};

export const executie: ToolSchema = {
  sleutels: {
    naam: tekst("Naam"),
    weergave: keuze(
      "Weergave",
      ["Projector", "EigenScherm", "Handmatig"],
      "Projector",
    ),
    timing: keuze("Timing", ["Handmatig", "Automatisch"], "Handmatig"),
    afvallers: getal("Afvallers", { default: 1, min: 0 }),
    molregel: jaNee("Molregel", true),
    volgorde: keuze(
      "Volgorde",
      ["Ranglijst", "Willekeurig", "Handmatig"],
      "Ranglijst",
    ),
    onthulmol: keuze(
      "Onthul mol",
      ["AanHetEind", "Nooit", "Direct"],
      "AanHetEind",
    ),
    tijdperspeler: duur("Tijd per speler", { default: 3000 }),
    tijdonthulling: duur("Tijd onthulling", { default: 2000 }),
    geluid: jaNee("Geluid", true),
    bron: keuze("Bron", ["Test", "Handmatig"], "Test"),
    tiebreak: keuze(
      "TieBreak",
      ["Spelleider", "Snelste", "MinsteFouten"],
      "Spelleider",
    ),
    vrijstelling: keuze(
      "Vrijstelling",
      ["Geen", "Groen", "Zwart", "Groep"],
      "Geen",
    ),
    comeback: jaNee("Comeback", false),
    finale: jaNee("Finale", false),
    jury: keuze("Jury", ["Nee", "Afgevallen", "TienMollen"], "Nee"),
    molbrief: jaNee("Molbrief", false),
  },
  records: {},
};

export const code: ToolSchema = {
  sleutels: {
    naam: tekst("Naam"),
    volgorde: lijst("Volgorde", {
      help: "De sloten achter elkaar, gescheiden door een pijp. Leeg betekent de bestandsvolgorde.",
    }),
    mastercode: tekst("Mastercode", {
      help: "Noodcode voor de spelleider. Opent elk slot en staat in het log.",
    }),
    geluid: jaNee("Geluid", true),
    thema: tekst("Thema", {
      help: "Aanbeveling voor de hele app, geen lokaal thema.",
    }),
    afsluiten: keuze(
      "Afsluiten",
      ["Automatisch", "Handmatig"],
      "Automatisch",
    ),
  },
  records: {
    slot: record("Slot", "Slot", {
      kop: tekst("Kop", { default: "Code" }),
      tekst: blok("Tekst"),
      type: keuze("Type", ["Tekst", "Getal"], "Tekst"),
      code: tekst("Code", {
        verplicht: true,
        help: "Het juiste antwoord. Meerdere velden scheid je met een pijp.",
      }),
      velden: getal("Velden", { default: 1, min: 1 }),
      labels: lijst("Labels"),
      placeholders: lijst("Placeholders"),
      opmerkingen: lijst("Opmerkingen"),
      samenvoegen: jaNee("Samenvoegen", false),
      scheidingsteken: tekst("Scheidingsteken"),
      pogingen: getal("Pogingen", { default: 0, min: 0 }),
      hint: tekst("Hint"),
      hintna: getal("HintNa", { default: 1, min: 1 }),
      toonlengte: jaNee("ToonLengte", false),
      feedbackgoed: tekst("FeedbackGoed", { default: "Goed!" }),
      feedbackfout: tekst("FeedbackFout", {
        default: "Niet juist. Probeer opnieuw.",
      }),
      vrijgave: tekst("Vrijgave", { default: "Gefeliciteerd!" }),
      volgende: tekst("Volgende"),
      geluid: keuze("Geluid", ["Goed", "Fout", "Alarm", "Geen"]),
      stoptimer: tekst("StopTimer"),
      scherm: tekst("Scherm"),
      knop: tekst("Knop", { default: "Verstuur" }),
      einde: tekst("Einde", {
        default: "Gefaald. Je pogingen zijn op.",
      }),
      leestekens: jaNee("Leestekens", false),
      spaties: keuze("Spaties", ["Negeren", "Behouden"], "Negeren"),
    }),
  },
};

