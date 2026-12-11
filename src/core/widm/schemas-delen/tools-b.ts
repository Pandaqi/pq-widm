import type { RecordSchema, ToolSchema, VeldDef } from "../../types";
import { blok, duur, getal, jaNee, keuze, kleur, lijst, record, tekst } from "./basis";

export const portofoon: ToolSchema = {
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

export const hoofdkwartier: ToolSchema = {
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

export const mol: ToolSchema = {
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

export const spellen: ToolSchema = {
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

export const speurtocht: ToolSchema = {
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

export const foto = inzendingSchema("Foto");
export const video = inzendingSchema("Video");

