import type { ToolSchema } from "../../types";
import { blok, duur, getal, jaNee, keuze, kleur, lijst, record, tekst } from "./basis";

export const portofoon: ToolSchema = {
  sleutels: {
    naam: tekst("Naam", { help: "De naam van deze chat, bijvoorbeeld Portofoon A." }),
    kanaal: tekst("Kanaal", {
      help: "Een lange, specifieke naam. De kamercode van de sessie blijft de echte toegang.",
    }),
    anoniem: jaNee("Anoniem", false, {
      help: "Verbergt de namen van spelers in de chat.",
    }),
    maximaleberichten: getal("Maximale berichten", {
      default: 0,
      min: 0,
      help: "Hoeveel berichten er in totaal mogen. Nul betekent onbeperkt.",
    }),
    geschiedenis: getal("Geschiedenis", {
      default: 10,
      min: 0,
      max: 50,
      help: "Aantal eerdere berichten dat een late deelnemer ziet.",
    }),
    afbeeldingen: jaNee("Afbeeldingen", false, {
      help: "Laat spelers foto's sturen.",
    }),
    video: jaNee("Video", false, {
      help: "Laat spelers video's sturen.",
    }),
    audio: jaNee("Audio", false, {
      help: "Laat spelers geluidsberichten sturen.",
    }),
    moderatie: jaNee("Moderatie", true, {
      help: "Laat de spelleider berichten verwijderen.",
    }),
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
    naam: tekst("Naam", { help: "De naam van dit hoofdkwartier." }),
    video: jaNee("Video", true, {
      help: "Laat spelers video sturen.",
    }),
    audio: jaNee("Audio", true, {
      help: "Laat spelers geluid sturen.",
    }),
    opnemen: jaNee("Opnemen", true, {
      help: "Laat de spelleider beelden opnemen.",
    }),
    maxduur: duur("MaxDuur", {
      help: "De maximale lengte van een opname. Nul betekent onbeperkt.",
    }),
    indicator: jaNee("Indicator", false, {
      help: "Toon een rode stip als er wordt opgenomen.",
    }),
    kwaliteit: keuze(
      "Kwaliteit",
      ["360p", "480p", "720p", "1080p", "eigen"],
      "480p",
      {
        help: "De beeldkwaliteit van de camera's.",
      },
    ),
    breedte: getal("Breedte", {
      default: 640,
      min: 1,
      help: "De breedte van het videobeeld in pixels.",
    }),
    hoogte: getal("Hoogte", {
      default: 480,
      min: 1,
      help: "De hoogte van het videobeeld in pixels.",
    }),
    fps: getal("Fps", {
      default: 15,
      min: 1,
      help: "Hoeveel beelden per seconde de camera stuurt.",
    }),
    kolommen: getal("Kolommen", {
      default: 0,
      min: 0,
      help: "Hoeveel camera's naast elkaar staan. Nul kiest automatisch.",
    }),
    tegel: keuze("Tegel", ["klein", "normaal", "groot", "vol"], "normaal", {
      help: "Hoe groot elke camera-tegel is.",
    }),
    toonlabels: jaNee("ToonLabels", true, {
      help: "Toon de naam van elk kanaal.",
    }),
    toonklok: jaNee("ToonKlok", true, {
      help: "Toon de tijd op het scherm.",
    }),
    toonstatus: jaNee("ToonStatus", true, {
      help: "Toon of een camera verbonden is.",
    }),
    chat: jaNee("Chat", true, {
      help: "Laat spelers met elkaar chatten.",
    }),
    notities: jaNee("Notities", true, {
      help: "Laat de spelleider notities bij een kanaal maken.",
    }),
    zelfkiezen: jaNee("ZelfKiezen", true, {
      help: "Laat spelers zelf een camera kiezen.",
    }),
    opslag: jaNee("Opslag", true, {
      help: "Bewaar opnames op dit apparaat.",
    }),
    raster: jaNee("Raster", true, {
      help: "Toon een raster over de beelden.",
    }),
    kanalen: getal("Kanalen", {
      default: 4,
      min: 0,
      help: "Aantal lege camerakanalen zonder Kanaal-records. Er is geen bovengrens.",
    }),
    maxtekens: getal("MaxTekens", {
      default: 500,
      min: 0,
      help: "Het maximale aantal tekens per chatbericht.",
    }),
    geschiedenis: getal("Geschiedenis", {
      default: 0,
      min: 0,
      help: "Hoeveel eerdere berichten een deelnemer ziet. Nul betekent alles.",
    }),
    maxopnames: getal("MaxOpnames", {
      default: 0,
      min: 0,
      help: "Hoeveel opnames er bewaard blijven. Nul betekent onbeperkt.",
    }),
    welkom: blok("Welkom", {
      help: "De tekst die spelers zien als ze het hoofdkwartier openen.",
    }),
    volgorde: lijst("Volgorde", {
      help: "De volgorde van de kanalen, gescheiden door een pijp.",
    }),
  },
  records: {
    kanaal: record("Kanaal", "Kanaal", {
      bron: keuze("Bron", ["Camera", "Scherm", "Beide"], "Camera", {
        help: "Camera toont een camera. Scherm toont het scherm van de speler. Beide laat de speler kiezen.",
      }),
      camera: jaNee("Camera", true, {
        help: "Laat dit kanaal een camera gebruiken.",
      }),
      audio: jaNee("Audio", true, {
        help: "Laat dit kanaal geluid sturen.",
      }),
      chat: jaNee("Chat", true, {
        help: "Laat spelers in dit kanaal chatten.",
      }),
      notitie: blok("Notitie", {
        help: "Een notitie die alleen de spelleider ziet.",
      }),
      status: lijst("Status", {
        help: "De statussen die de spelleider bij dit kanaal kan zetten, gescheiden door een pijp.",
      }),
      spelers: lijst("Spelers", {
        help: "De spelers die dit kanaal standaard zien, gescheiden door een pijp.",
      }),
      opnemen: jaNee("Opnemen", true, {
        help: "Laat dit kanaal opnemen.",
      }),
      kleur: kleur("Kleur", {
        help: "De kleur van deze tegel.",
      }),
      apparaten: getal("Apparaten", {
        default: 0,
        min: 0,
        help: "Hoeveel apparaten dit kanaal mogen bekijken. Nul betekent onbeperkt.",
      }),
    }),
  },
};

export const mol: ToolSchema = {
  sleutels: {
    naam: tekst("Naam", {
      help: "De naam van deze rollenlijst, bijvoorbeeld Rollen van de avond.",
    }),
    rolcheck: jaNee("Rolcheck", true, {
      help: "Laat spelers met een code hun eigen rol bekijken.",
    }),
    molpost: jaNee("Molpost", true, {
      help: "Laat spelers anoniem een vraag aan de mol stellen.",
    }),
    hints: jaNee("Hints", true, {
      help: "Laat hints op vaste momenten of met de hand vrijkomen.",
    }),
    hulpmiddelen: jaNee("Hulpmiddelen", true, {
      help: "Toon de jokers en vrijstellingen van een speler bij de rolcheck.",
    }),
    codes: getal("Codes", {
      default: 1,
      min: 0,
      help: "Hoeveel rolcodes elke speler krijgt. Nul betekent geen codes.",
    }),
    molpostlimiet: getal("MolpostLimiet", {
      default: 3,
      min: 1,
      help: "Hoeveel molpostvragen één speler per opdracht mag stellen.",
    }),
    molinfo: blok("Molinfo", {
      help: "Extra informatie die de mol meteen ziet zodra die de eigen rol opent. Denk aan wat de mol mag doen of moet weten om opdrachten te laten mislukken.",
    }),
  },
  records: {
    hint: record("Hint", "Hint", {
      hint: blok("Hint", {
        verplicht: true,
        help: "De hint die de speler te zien krijgt.",
      }),
      opdracht: tekst("Opdracht", {
        help: "De opdracht waarbij de hint hoort. Leeg betekent de huidige opdracht.",
      }),
      na: duur("Na", {
        help: "Laat de hint automatisch na deze tijd vrijkomen. Leeg betekent alleen met de hand.",
      }),
      voor: tekst("Voor", {
        default: "Iedereen",
        help: "Wie de hint krijgt. Iedereen of één spelernaam.",
      }),
      kosten: getal("Kosten", {
        default: 0,
        min: 0,
        help: "Hoeveel jokers de hint kost. Nul betekent gratis.",
      }),
      onthul: keuze("Onthul", ["Automatisch", "Handmatig"], "Automatisch", {
        help: "Automatisch geeft de hint op tijd. Handmatig wacht op de spelleider.",
      }),
      geluid: jaNee("Geluid", false, {
        help: "Laat een geluid horen als de hint verschijnt.",
      }),
    }),
    geheim: record("Geheim", "Geheim", {
      geheim: tekst("Geheim", {
        verplicht: true,
        help: "Een korte naam voor deze geheime opdracht.",
      }),
      voor: tekst("Voor", {
        verplicht: true,
        help: "De speler die deze geheime opdracht krijgt. Vul de mol in voor extra molinformatie, of een speler voor een geheime opdracht.",
      }),
      tekst: blok("Tekst", {
        verplicht: true,
        help: "Wat deze speler moet doen of weten.",
      }),
      beloning: tekst("Beloning", {
        help: "Wat de speler krijgt als het lukt, bijvoorbeeld een joker.",
      }),
      straf: tekst("Straf", {
        help: "Wat er gebeurt als het niet lukt.",
      }),
      onthul: keuze("Onthul", ["Handmatig", "BijStart"], "Handmatig", {
        help: "BijStart toont dit geheim meteen bij de rolcheck. Handmatig wacht op de spelleider.",
      }),
    }),
  },
};

export const speurtocht: ToolSchema = {
  sleutels: {
    naam: tekst("Naam", {
      help: "De naam van deze speurtocht.",
    }),
    start: tekst("Start", {
      help: "De coördinaten van het startpunt, bijvoorbeeld 52.0907, 5.1214. Leeg betekent geen startpunt.",
    }),
    eind: tekst("Eind", {
      help: "De coördinaten van het eindpunt, bijvoorbeeld 52.0907, 5.1214. Leeg betekent geen eindpunt.",
    }),
    radius: getal("Radius", {
      default: 25,
      min: 1,
      help: "Hoeveel meter een speler van een checkpoint mag staan om hem te openen.",
    }),
    volgorde: lijst("Volgorde", {
      help: "De checkpoints in deze volgorde, gescheiden door een pijp.",
    }),
    modus: keuze("Modus", ["QR", "GPS", "Code", "Foto"], "QR", {
      help: "Hoe spelers een checkpoint openen: met een QR-code, GPS, een code of een foto.",
    }),
    hintkosten: getal("HintKosten", {
      default: 0,
      min: 0,
      help: "Hoeveel jokers een hint kost.",
    }),
    timer: duur("Timer", {
      help: "De tijd die spelers voor de hele tocht hebben.",
    }),
    kaart: jaNee("Kaart", false, {
      help: "Toon een kaart met de checkpoints.",
    }),
  },
  records: {
    checkpoint: record("Checkpoint", "Checkpoint", {
      locatie: tekst("Locatie", {
        help: "De coördinaten van dit checkpoint, bijvoorbeeld 52.0907, 5.1214.",
      }),
      code: tekst("Code", {
        help: "De code die spelers moeten invullen of scannen.",
      }),
      tekst: blok("Tekst", {
        help: "De opdracht of uitleg bij dit checkpoint.",
      }),
      hint: blok("Hint", {
        help: "Een hint voor spelers die vastlopen.",
      }),
      hintkosten: getal("HintKosten", {
        min: 0,
        help: "Hoeveel jokers deze hint kost.",
      }),
      foto: jaNee("Foto", false, {
        help: "Laat spelers een foto maken bij dit checkpoint.",
      }),
    }),
  },
};
