import type { RecordSchema, ToolSchema, VeldDef } from "../types";
import { normaliseer } from "./normaliseer";

const tekst = (label: string, extra: Partial<VeldDef> = {}): VeldDef => ({
  type: "tekst",
  label,
  ...extra,
});

const blok = (label: string, extra: Partial<VeldDef> = {}): VeldDef => ({
  type: "tekstblok",
  label,
  ...extra,
});

const getal = (label: string, extra: Partial<VeldDef> = {}): VeldDef => ({
  type: "getal",
  label,
  ...extra,
});

const duur = (label: string, extra: Partial<VeldDef> = {}): VeldDef => ({
  type: "duur",
  label,
  ...extra,
});

const jaNee = (label: string, standaard?: boolean): VeldDef => ({
  type: "jaNee",
  label,
  ...(standaard === undefined ? {} : { default: standaard }),
});

const keuze = (
  label: string,
  waarden: readonly string[],
  standaard?: string,
): VeldDef => ({
  type: "keuze",
  label,
  waarden,
  ...(standaard === undefined ? {} : { default: standaard }),
});

const lijst = (label: string, extra: Partial<VeldDef> = {}): VeldDef => ({
  type: "lijst",
  label,
  ...extra,
});

const kleur = (label: string): VeldDef => ({ type: "kleur", label });

const record = (
  starter: string,
  label: string,
  velden: Record<string, VeldDef>,
): RecordSchema => ({ starter, label, velden });

/**
 * De canonieke tools van het formaat. Deze schema's zijn de enige bron voor
 * validatie, de instellingen-UI, de documentatie en de serialisatie. Een tool
 * die nog geen eigen logica heeft, heeft hier al wel zijn formaat.
 */
export type FormaatToolId =
  | "timer"
  | "test"
  | "schermen"
  | "executie"
  | "code"
  | "portofoon"
  | "hoofdkwartier"
  | "mol"
  | "spelleider"
  | "spellen"
  | "speurtocht"
  | "foto"
  | "video"
  | "knop"
  | "biecht"
  | "molboekje"
  | "hints"
  | "media"
  | "productie";

export interface FormaatTool {
  id: FormaatToolId;
  naam: string;
  schema: ToolSchema;
}

const timer: ToolSchema = {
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

const test: ToolSchema = {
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

const schermen: ToolSchema = {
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

const executie: ToolSchema = {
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

const code: ToolSchema = {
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

const portofoon: ToolSchema = {
  sleutels: {
    naam: tekst("Naam"),
    kanaal: tekst("Kanaal", {
      help: "Een lange, specifieke naam. De kamercode van de sessie blijft de echte toegang.",
    }),
    anoniem: jaNee("Anoniem", false),
    maximaleberichten: getal("Maximale berichten", { default: 0, min: 0 }),
    geschiedenis: getal("Geschiedenis", {
      default: 10,
      min: 0,
      max: 50,
      help: "Aantal eerdere berichten dat een late joiner ziet.",
    }),
    afbeeldingen: jaNee("Afbeeldingen", false),
    video: jaNee("Video", false),
    audio: jaNee("Audio", false),
    moderatie: jaNee("Moderatie", true),
    snelheid: getal("Snelheid", {
      default: 10,
      min: 1,
      help: "Maximaal aantal berichten per minuut per speler.",
    }),
  },
  records: {},
};

const hoofdkwartier: ToolSchema = {
  sleutels: {
    naam: tekst("Naam"),
    video: jaNee("Video", true),
    audio: jaNee("Audio", true),
    opnemen: jaNee("Opnemen", true),
    maxduur: duur("MaxDuur", {
      help: "0s betekent onbeperkt.",
    }),
    indicator: jaNee("Indicator", false),
    kwaliteit: keuze(
      "Kwaliteit",
      ["360p", "480p", "720p", "1080p", "eigen"],
      "480p",
    ),
    breedte: getal("Breedte", { default: 640, min: 1 }),
    hoogte: getal("Hoogte", { default: 480, min: 1 }),
    fps: getal("Fps", { default: 15, min: 1 }),
    kolommen: getal("Kolommen", {
      default: 0,
      min: 0,
      help: "0 betekent automatisch passend maken.",
    }),
    tegel: keuze("Tegel", ["klein", "normaal", "groot", "vol"], "normaal"),
    toonlabels: jaNee("ToonLabels", true),
    toonklok: jaNee("ToonKlok", true),
    toonstatus: jaNee("ToonStatus", true),
    chat: jaNee("Chat", true),
    notities: jaNee("Notities", true),
    zelfkiezen: jaNee("ZelfKiezen", true),
    opslag: jaNee("Opslag", true),
    raster: jaNee("Raster", true),
    kanalen: getal("Kanalen", {
      default: 4,
      min: 0,
      help: "Aantal lege camerakanalen zonder Kanaal-records. Er is geen bovengrens.",
    }),
    maxtekens: getal("MaxTekens", { default: 500, min: 0 }),
    geschiedenis: getal("Geschiedenis", {
      default: 0,
      min: 0,
      help: "0 betekent alle berichten tonen.",
    }),
    maxopnames: getal("MaxOpnames", { default: 0, min: 0 }),
    welkom: blok("Welkom"),
    volgorde: lijst("Volgorde"),
  },
  records: {
    kanaal: record("Kanaal", "Kanaal", {
      bron: keuze("Bron", ["Camera", "Scherm", "Beide"], "Camera"),
      camera: jaNee("Camera", true),
      audio: jaNee("Audio", true),
      chat: jaNee("Chat", true),
      notitie: blok("Notitie"),
      status: lijst("Status"),
      spelers: lijst("Spelers"),
      opnemen: jaNee("Opnemen", true),
      kleur: kleur("Kleur"),
      apparaten: getal("Apparaten", {
        default: 0,
        min: 0,
        help: "0 betekent onbeperkt.",
      }),
    }),
  },
};

const mol: ToolSchema = {
  sleutels: {
    naam: tekst("Naam"),
    rolcheck: jaNee("Rolcheck", true),
    molpost: jaNee("Molpost", true),
    hints: jaNee("Hints", true),
    hulpmiddelen: jaNee("Hulpmiddelen", true),
    codes: getal("Codes", {
      default: 1,
      min: 0,
      help: "Aantal rolcodes per speler.",
    }),
    molpostlimiet: getal("MolpostLimiet", {
      default: 3,
      min: 1,
      help: "Maximum aantal molpostvragen per speler per opdracht.",
    }),
  },
  records: {
    hint: record("Hint", "Hint", {
      hint: blok("Hint", { verplicht: true }),
      opdracht: tekst("Opdracht", {
        help: "De opdracht waarbij de hint hoort. Leeg betekent de huidige.",
      }),
      na: duur("Na", {
        help: "Automatisch na deze tijd. Leeg betekent alleen handmatig.",
      }),
      voor: tekst("Voor", { default: "Iedereen" }),
      kosten: getal("Kosten", { default: 0, min: 0 }),
      onthul: keuze(
        "Onthul",
        ["Automatisch", "Handmatig"],
        "Automatisch",
      ),
      geluid: jaNee("Geluid", false),
    }),
    geheim: record("Geheim", "Geheim", {
      geheim: tekst("Geheim", { verplicht: true }),
      voor: tekst("Voor", { verplicht: true }),
      tekst: blok("Tekst", { verplicht: true }),
      beloning: tekst("Beloning"),
      straf: tekst("Straf"),
      onthul: keuze("Onthul", ["Handmatig", "BijStart"], "Handmatig"),
    }),
  },
};

const spellen: ToolSchema = {
  sleutels: {
    naam: tekst("Naam"),
    munteenheid: tekst("Munteenheid", { default: "euro" }),
    kas: {
      ...keuze("Pot", ["groep", "team", "speler"], "groep"),
      aliassen: ["Kas"],
    },
    potdoel: getal("PotDoel", { default: 0, min: 0 }),
    jokers: jaNee("Jokers", false),
    vrijstellingen: lijst("Vrijstellingen", {
      help: "Groen, Zwart en Groep, gescheiden door een pijp.",
    }),
    pasvragen: jaNee("Pasvragen", false),
    verdubbelaars: jaNee("Verdubbelaars", false),
    inzet: getal("Inzet", { default: 0, min: 0 }),
    veiling: jaNee("Veiling", false),
    koffers: jaNee("Koffers", false),
    bommen: jaNee("Bommen", false),
    dilemmas: jaNee("Dilemmas", false),
    penningmeester: tekst("Penningmeester"),
    jury: keuze("Jury", ["Nee", "Afgevallen", "TienMollen"], "Nee"),
    finale: jaNee("Finale", false),
  },
  records: {
    joker: record("Joker", "Joker", {
      aantal: getal("Aantal", { default: 1, min: 1 }),
      waarde: tekst("Waarde", { default: "1 punt" }),
      verhandelbaar: jaNee("Verhandelbaar", false),
    }),
    vrijstelling: record("Vrijstelling", "Vrijstelling", {
      soort: keuze("Soort", ["Groen", "Zwart", "Groep"], "Groen"),
      voor: tekst("Voor"),
      verloopt: jaNee("Verloopt", true),
    }),
    koffer: record("Koffer", "Koffer", {
      bedrag: getal("Bedrag", { default: 0, min: 0 }),
      open: jaNee("Open", false),
    }),
    veiling: record("Veiling", "Veiling", {
      kavel: tekst("Kavel", { default: "Joker" }),
      startbod: getal("Startbod", { default: 0, min: 0 }),
      stap: getal("Stap", { default: 50, min: 1 }),
      gesloten: jaNee("Gesloten", false),
    }),
    bom: record("Bom", "Bom", {
      tijd: duur("Tijd", { default: 60_000 }),
      geld: getal("Geld", { default: 0, min: 0 }),
      zichtbaar: jaNee("Zichtbaar", false),
    }),
    dilemma: record("Dilemma", "Dilemma", {
      optiea: tekst("OptieA", { default: "Optie A" }),
      optieb: tekst("OptieB", { default: "Optie B" }),
      gevolga: blok("GevolgA"),
      gevolgb: blok("GevolgB"),
    }),
    schuld: record("Schuld", "Schuld", {
      speler: tekst("Speler"),
      bedrag: getal("Bedrag", { default: 0, min: 0 }),
    }),
    transactie: record("Transactie", "Transactie", {
      van: tekst("Van"),
      naar: tekst("Naar"),
      bedrag: getal("Bedrag", { default: 0, min: 0 }),
      reden: tekst("Reden"),
    }),
  },
};

const speurtocht: ToolSchema = {
  sleutels: {
    naam: tekst("Naam"),
    start: tekst("Start", {
      help: "Coördinaten als 52.0907, 5.1214. Leeg betekent geen startpunt.",
    }),
    eind: tekst("Eind", {
      help: "Coördinaten als 52.0907, 5.1214. Leeg betekent geen eindpunt.",
    }),
    radius: getal("Radius", {
      default: 25,
      min: 1,
      help: "Toegestane afstand in meters bij GPS.",
    }),
    volgorde: lijst("Volgorde", {
      help: "Checkpoints in deze volgorde, gescheiden door een pijp.",
    }),
    modus: keuze("Modus", ["QR", "GPS", "Code", "Foto"], "QR"),
    hintkosten: getal("HintKosten", { default: 0, min: 0 }),
    timer: duur("Timer"),
    kaart: jaNee("Kaart", false),
  },
  records: {
    checkpoint: record("Checkpoint", "Checkpoint", {
      locatie: tekst("Locatie", {
        help: "Coördinaten als 52.0907, 5.1214.",
      }),
      code: tekst("Code"),
      tekst: blok("Tekst"),
      hint: blok("Hint"),
      hintkosten: getal("HintKosten", { min: 0 }),
      foto: jaNee("Foto", false),
    }),
  },
};

function inzendingSchema(soort: "Foto" | "Video"): ToolSchema {
  const sleutels: Record<string, VeldDef> = {
    naam: tekst("Naam"),
    opdracht: blok("Opdracht"),
    beoordeling: keuze(
      "Beoordeling",
      ["Cijfers", "Winnaar", "Beide"],
      "Cijfers",
    ),
    maxinzendingen: getal("MaxInzendingen", {
      default: 100,
      min: 1,
      help: "Maximaal 100.",
    }),
    maxgrootte: getal("MaxGrootte", {
      default: 20,
      min: 1,
      help: "In MB, maximaal 20.",
    }),
    toonnamen: jaNee("ToonNamen", true),
  };
  if (soort === "Video") {
    sleutels.maxduur = duur("MaxDuur", { default: 30_000 });
  }
  return {
    sleutels,
    records: {
      opdracht: record("Opdracht", "Opdracht", {
        tekst: blok("Tekst"),
        punten: getal("Punten", { default: 1, min: 0 }),
        voor: tekst("Voor", { default: "Iedereen" }),
        verplicht: jaNee("Verplicht", false),
      }),
    },
  };
}

const foto = inzendingSchema("Foto");
const video = inzendingSchema("Video");

const knop: ToolSchema = {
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

const biecht: ToolSchema = {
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

const molboekje: ToolSchema = {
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

const hints: ToolSchema = {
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

const media: ToolSchema = {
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

const productie: ToolSchema = {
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

const spelleider: ToolSchema = {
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

export const FORMAAT_TOOLS: readonly FormaatTool[] = [
  { id: "timer", naam: "Timer", schema: timer },
  { id: "test", naam: "Test", schema: test },
  { id: "schermen", naam: "Schermen", schema: schermen },
  { id: "executie", naam: "Executie", schema: executie },
  { id: "code", naam: "Code", schema: code },
  { id: "portofoon", naam: "Portofoon", schema: portofoon },
  { id: "hoofdkwartier", naam: "Hoofdkwartier", schema: hoofdkwartier },
  { id: "mol", naam: "Mol", schema: mol },
  { id: "spelleider", naam: "Spelleider", schema: spelleider },
  { id: "spellen", naam: "Spellen", schema: spellen },
  { id: "speurtocht", naam: "Speurtocht", schema: speurtocht },
  { id: "foto", naam: "Foto", schema: foto },
  { id: "video", naam: "Video", schema: video },
  { id: "knop", naam: "Knop", schema: knop },
  { id: "biecht", naam: "Biecht", schema: biecht },
  { id: "molboekje", naam: "Molboekje", schema: molboekje },
  { id: "hints", naam: "Hints", schema: hints },
  { id: "media", naam: "Media", schema: media },
  { id: "productie", naam: "Productie", schema: productie },
];

export const FORMAAT_SCHEMAS: Record<FormaatToolId, ToolSchema> = {
  timer,
  test,
  schermen,
  executie,
  code,
  portofoon,
  hoofdkwartier,
  mol,
  spelleider,
  spellen,
  speurtocht,
  foto,
  video,
  knop,
  biecht,
  molboekje,
  hints,
  media,
  productie,
};

export const FORMAAT_NAMEN: Record<FormaatToolId, string> = {
  timer: "Timer",
  test: "Test",
  schermen: "Schermen",
  executie: "Executie",
  code: "Code",
  portofoon: "Portofoon",
  hoofdkwartier: "Hoofdkwartier",
  mol: "Mol",
  spelleider: "Spelleider",
  spellen: "Spellen",
  speurtocht: "Speurtocht",
  foto: "Foto",
  video: "Video",
  knop: "Knop",
  biecht: "Biecht",
  molboekje: "Molboekje",
  hints: "Hints",
  media: "Media",
  productie: "Productie",
};

/** Genormaliseerde weergavenaam → tool-id. */
export const TOOLNAMEN: Readonly<Record<string, FormaatToolId>> =
  Object.fromEntries(
    FORMAAT_TOOLS.map((tool) => [normaliseer(tool.naam), tool.id]),
  );

export function formaatSchema(id: string): ToolSchema | undefined {
  return (FORMAAT_SCHEMAS as Record<string, ToolSchema | undefined>)[id];
}

export function formaatNaam(id: string): string | undefined {
  return (FORMAAT_NAMEN as Record<string, string | undefined>)[id];
}

/** Velden van een spelerrecord. */
export const SPELER_VELDEN: Record<string, VeldDef> = {
  kleur: kleur("Kleur"),
  team: tekst("Team"),
  code: tekst("Code"),
  mol: jaNee("Mol"),
};

/** Velden van een opdracht. */
export const OPDRACHT_VELDEN: Record<string, VeldDef> = {
  intro: blok("Intro"),
  pot: getal("Pot", { min: 0 }),
  tijd: duur("Tijd"),
  materiaal: lijst("Materiaal"),
  crew: lijst("Crew"),
  opzet: blok("Opzet"),
  reserve: blok("Reserve"),
  checklist: lijst("Checklist"),
  print: lijst("Print"),
  binnen: jaNee("Binnen"),
};

/** Velden van het pakketblok. */
export const PAKKET_VELDEN: Record<string, VeldDef> = {
  naam: tekst("Naam", { verplicht: true }),
  versie: getal("Versie", { min: 1 }),
  thema: tekst("Thema"),
  spelleider: tekst("Spelleider"),
  hostcode: tekst("Hostcode", {
    help: "Vier cijfers voor de hoststand en de verborgen knopuitslag.",
  }),
  beschrijving: blok("Beschrijving"),
  aantalspelers: getal("Aantal spelers", { min: 0 }),
  duur: duur("Duur"),
  bijgewerkt: tekst("Bijgewerkt", {
    help: "ISO-datum, bijvoorbeeld 2026-12-06.",
  }),
  taal: tekst("Taal", {
    help: "De taal van dit pakket, bijvoorbeeld nl of en. Leeg betekent de taal van de app.",
  }),
  groep: tekst("Groep", {
    help: "Pakketten met dezelfde groep en een andere taal horen bij elkaar.",
  }),
  spelers: lijst("Spelers", {
    help: "Een korte spelerslijst, gescheiden door een pijp. Naast # Spelers.",
  }),
  mol: tekst("Mol", {
    help: "De naam van de mol. Naast # Mol of Mol => Ja bij een speler.",
  }),
};
