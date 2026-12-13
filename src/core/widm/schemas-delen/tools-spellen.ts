import type { ToolSchema } from "../../types";
import { blok, duur, getal, jaNee, keuze, lijst, record, tekst } from "./basis";

/**
 * De spellenlaag is opgesplitst in losse hulpmiddelen. Elk hulpmiddel heeft
 * zijn eigen instellingen en records, maar de administratie (pot, bezit,
 * afvallers) blijft één gedeelde stand per sessie. Zo zie je overal dezelfde
 * cijfers en kun je niets dubbel instellen.
 */

export const pot: ToolSchema = {
  sleutels: {
    naam: tekst("Naam", {
      help: "De naam van dit hulpmiddel, zodat je het in de editor herkent.",
    }),
    munteenheid: tekst("Munteenheid", {
      default: "euro",
      help: "Het woord achter een bedrag, bijvoorbeeld euro.",
    }),
    potdoel: getal("PotDoel", {
      default: 0,
      min: 0,
      help: "Het bedrag dat jullie willen halen. Nul verbergt de voortgangsbalk.",
    }),
    penningmeester: tekst("Penningmeester", {
      help: "De speler die het geld beheert. De naam staat ook op het dashboard.",
    }),
  },
  records: {
    schuld: record("Schuld", "Schuld", {
      speler: tekst("Speler", {
        help: "De speler die geld schuldig is aan de pot.",
      }),
      bedrag: getal("Bedrag", {
        min: 0,
        help: "Hoeveel deze speler nog moet betalen.",
      }),
    }),
    transactie: record("Transactie", "Transactie", {
      van: tekst("Van", {
        help: "Waar het geld vandaan komt, bijvoorbeeld pot of een spelernaam.",
      }),
      naar: tekst("Naar", {
        help: "Waar het geld naartoe gaat, bijvoorbeeld een spelernaam.",
      }),
      bedrag: getal("Bedrag", {
        min: 0,
        help: "Hoeveel geld er verplaatst.",
      }),
      reden: tekst("Reden", {
        help: "Korte uitleg, bijvoorbeeld Opdracht 3 of Boete.",
      }),
    }),
  },
};

export const troeven: ToolSchema = {
  sleutels: {
    naam: tekst("Naam", {
      help: "De naam van dit hulpmiddel, zodat je het in de editor herkent.",
    }),
    jokers: jaNee("Jokers", false, {
      help: "Zet aan als spelers jokers kunnen verdienen en inzetten.",
    }),
    vrijstellingen: lijst("Vrijstellingen", {
      help: "Kies Groen, Zwart en Groep, gescheiden door een pijp. Laat leeg voor geen vrijstellingen.",
    }),
    pasvragen: jaNee("Pasvragen", false, {
      help: "Zet aan als spelers een testvraag mogen overslaan.",
    }),
    verdubbelaars: jaNee("Verdubbelaars", false, {
      help: "Zet aan als spelers hun punten op één vraag kunnen verdubbelen.",
    }),
    inzet: getal("Inzet", {
      default: 0,
      min: 0,
      help: "Standaardbedrag dat iemand op een testvraag inzet. Nul betekent uit.",
    }),
  },
  records: {
    joker: record("Joker", "Joker", {
      aantal: getal("Aantal", {
        default: 1,
        min: 1,
        help: "Hoeveel jokers er van deze soort bestaan.",
      }),
      waarde: tekst("Waarde", {
        default: "1 punt",
        help: "Wat een joker waard is, bijvoorbeeld 1 punt of 500 euro.",
      }),
      verhandelbaar: jaNee("Verhandelbaar", false, {
        help: "Zet aan als spelers deze joker aan elkaar mogen verkopen.",
      }),
    }),
    vrijstelling: record("Vrijstelling", "Vrijstelling", {
      soort: keuze("Soort", ["Groen", "Zwart", "Groep"], "Groen", {
        help: "Groen beschermt jezelf, Zwart wijst iemand anders aan, Groep beschermt een team.",
      }),
      voor: tekst("Voor", {
        help: "De speler of het team dat deze vrijstelling bezit. Leeg betekent nog niemand.",
      }),
      verloopt: jaNee("Verloopt", true, {
        help: "Zet aan als de vrijstelling na één ronde vervalt.",
      }),
    }),
  },
};

export const veiling: ToolSchema = {
  sleutels: {
    naam: tekst("Naam", {
      help: "De naam van dit hulpmiddel, zodat je het in de editor herkent.",
    }),
    munteenheid: tekst("Munteenheid", {
      default: "euro",
      help: "Het woord achter een bedrag, bijvoorbeeld euro.",
    }),
  },
  records: {
    veiling: record("Veiling", "Veiling", {
      kavel: tekst("Kavel", {
        default: "Joker",
        help: "Wat er geveild wordt, bijvoorbeeld een joker of een vrijstelling.",
      }),
      startbod: getal("Startbod", {
        min: 0,
        help: "Het eerste bod. Nul betekent dat iedereen gratis mag beginnen.",
      }),
      stap: getal("Stap", {
        default: 50,
        min: 1,
        help: "Hoeveel elk volgend bod hoger moet zijn.",
      }),
      gesloten: jaNee("Gesloten", false, {
        help: "Zet aan als deze veiling al voorbij is.",
      }),
    }),
  },
};

export const koffers: ToolSchema = {
  sleutels: {
    naam: tekst("Naam", {
      help: "De naam van dit hulpmiddel, zodat je het in de editor herkent.",
    }),
    munteenheid: tekst("Munteenheid", {
      default: "euro",
      help: "Het woord achter een bedrag, bijvoorbeeld euro.",
    }),
  },
  records: {
    koffer: record("Koffer", "Koffer", {
      bedrag: getal("Bedrag", {
        min: 0,
        help: "Hoeveel geld er in deze koffer zit. Een negatief bedrag mag via een schuldrecord.",
      }),
      open: jaNee("Open", false, {
        help: "Zet aan als de koffer al geopend is.",
      }),
    }),
  },
};

export const bommen: ToolSchema = {
  sleutels: {
    naam: tekst("Naam", {
      help: "De naam van dit hulpmiddel, zodat je het in de editor herkent.",
    }),
    munteenheid: tekst("Munteenheid", {
      default: "euro",
      help: "Het woord achter een bedrag, bijvoorbeeld euro.",
    }),
  },
  records: {
    bom: record("Bom", "Bom", {
      tijd: duur("Tijd", {
        default: 60_000,
        help: "Hoe lang de bom loopt voordat hij ontploft, bijvoorbeeld 1m.",
      }),
      geld: getal("Geld", {
        min: 0,
        help: "Hoeveel geld er uit de pot gaat bij een ontploffing.",
      }),
      zichtbaar: jaNee("Zichtbaar", false, {
        help: "Zet aan als spelers de aftellende klok mogen zien.",
      }),
    }),
  },
};

export const dilemma: ToolSchema = {
  sleutels: {
    naam: tekst("Naam", {
      help: "De naam van dit hulpmiddel, zodat je het in de editor herkent.",
    }),
  },
  records: {
    dilemma: record("Dilemma", "Dilemma", {
      optiea: tekst("OptieA", {
        default: "Optie A",
        help: "De eerste keuze die de groep krijgt.",
      }),
      optieb: tekst("OptieB", {
        default: "Optie B",
        help: "De tweede keuze die de groep krijgt.",
      }),
      gevolga: blok("GevolgA", {
        help: "Wat er gebeurt als de groep voor A kiest.",
      }),
      gevolgb: blok("GevolgB", {
        help: "Wat er gebeurt als de groep voor B kiest.",
      }),
    }),
  },
};

export const afvallers: ToolSchema = {
  sleutels: {
    naam: tekst("Naam", {
      help: "De naam van dit hulpmiddel, zodat je het in de editor herkent.",
    }),
    afvallers: lijst("Afvallers", {
      help: "Spelers die al afgevallen zijn, gescheiden door een pijp. Je kunt ze later nog aanpassen.",
    }),
  },
  records: {},
};

export const jury: ToolSchema = {
  sleutels: {
    naam: tekst("Naam", {
      help: "De naam van dit hulpmiddel, zodat je het in de editor herkent.",
    }),
    jury: keuze("Jury", ["Nee", "Afgevallen", "TienMollen"], "Afgevallen", {
      help: "Kies wie er stemt: de afgevallen spelers of de laatste tien mollen.",
    }),
    finale: jaNee("Finale", false, {
      help: "Zet aan als deze stemming bij de finale hoort.",
    }),
  },
  records: {},
};

/** De oude alles-in-één-tool blijft bestaan voor bestaande pakketten. */
export const spellen: ToolSchema = {
  sleutels: {
    naam: tekst("Naam", {
      help: "De naam van dit hulpmiddel, zodat je het in de editor herkent.",
    }),
    munteenheid: tekst("Munteenheid", {
      default: "euro",
      help: "Het woord achter een bedrag, bijvoorbeeld euro.",
    }),
    kas: {
      ...keuze("Pot", ["groep", "team", "speler"], "groep"),
      aliassen: ["Kas"],
      help: "Waar het geld staat: bij de groep, bij een team of bij één speler.",
    },
    potdoel: getal("PotDoel", {
      default: 0,
      min: 0,
      help: "Het bedrag dat jullie willen halen. Nul verbergt de voortgangsbalk.",
    }),
    jokers: jaNee("Jokers", false, {
      help: "Zet aan als spelers jokers kunnen verdienen en inzetten.",
    }),
    vrijstellingen: lijst("Vrijstellingen", {
      help: "Kies Groen, Zwart en Groep, gescheiden door een pijp.",
    }),
    pasvragen: jaNee("Pasvragen", false, {
      help: "Zet aan als spelers een testvraag mogen overslaan.",
    }),
    verdubbelaars: jaNee("Verdubbelaars", false, {
      help: "Zet aan als spelers hun punten kunnen verdubbelen.",
    }),
    inzet: getal("Inzet", {
      default: 0,
      min: 0,
      help: "Standaardbedrag voor een geldinzet op één testvraag. Nul betekent uit.",
    }),
    veiling: jaNee("Veiling", false, {
      help: "Zet aan als je spullen wilt veilen.",
    }),
    koffers: jaNee("Koffers", false, {
      help: "Zet aan als spelers koffers kiezen.",
    }),
    bommen: jaNee("Bommen", false, {
      help: "Zet aan als je een tikkende bom met geld gebruikt.",
    }),
    dilemmas: jaNee("Dilemmas", false, {
      help: "Zet aan als de groep dilemma's krijgt.",
    }),
    penningmeester: tekst("Penningmeester", {
      help: "De speler die het geld beheert.",
    }),
    jury: keuze("Jury", ["Nee", "Afgevallen", "TienMollen"], "Nee", {
      help: "Kies wie er stemt in de jury, of zet de jury uit.",
    }),
    finale: jaNee("Finale", false, {
      help: "Zet aan als dit onderdeel bij de finale hoort.",
    }),
  },
  records: {
    joker: record("Joker", "Joker", {
      aantal: getal("Aantal", {
        default: 1,
        min: 1,
        help: "Hoeveel jokers er van deze soort bestaan.",
      }),
      waarde: tekst("Waarde", {
        default: "1 punt",
        help: "Wat een joker waard is.",
      }),
      verhandelbaar: jaNee("Verhandelbaar", false, {
        help: "Zet aan als spelers deze joker mogen verkopen.",
      }),
    }),
    vrijstelling: record("Vrijstelling", "Vrijstelling", {
      soort: keuze("Soort", ["Groen", "Zwart", "Groep"], "Groen", {
        help: "Groen beschermt jezelf, Zwart wijst iemand aan, Groep beschermt een team.",
      }),
      voor: tekst("Voor", { help: "De speler of het team dat de vrijstelling bezit." }),
      verloopt: jaNee("Verloopt", true, {
        help: "Zet aan als de vrijstelling na één ronde vervalt.",
      }),
    }),
    koffer: record("Koffer", "Koffer", {
      bedrag: getal("Bedrag", { min: 0, help: "Hoeveel geld er in de koffer zit." }),
      open: jaNee("Open", false, { help: "Zet aan als de koffer al open is." }),
    }),
    veiling: record("Veiling", "Veiling", {
      kavel: tekst("Kavel", { default: "Joker", help: "Wat er geveild wordt." }),
      startbod: getal("Startbod", { min: 0, help: "Het eerste bod." }),
      stap: getal("Stap", { default: 50, min: 1, help: "Hoeveel elk bod hoger moet zijn." }),
      gesloten: jaNee("Gesloten", false, { help: "Zet aan als de veiling voorbij is." }),
    }),
    bom: record("Bom", "Bom", {
      tijd: duur("Tijd", { default: 60_000, help: "Hoe lang de bom loopt." }),
      geld: getal("Geld", { min: 0, help: "Geld dat bij ontploffing weggaat." }),
      zichtbaar: jaNee("Zichtbaar", false, { help: "Toon de klok aan de spelers." }),
    }),
    dilemma: record("Dilemma", "Dilemma", {
      optiea: tekst("OptieA", { default: "Optie A", help: "De eerste keuze." }),
      optieb: tekst("OptieB", { default: "Optie B", help: "De tweede keuze." }),
      gevolga: blok("GevolgA", { help: "Wat er gebeurt bij keuze A." }),
      gevolgb: blok("GevolgB", { help: "Wat er gebeurt bij keuze B." }),
    }),
    schuld: record("Schuld", "Schuld", {
      speler: tekst("Speler", { help: "Wie er geld schuldig is." }),
      bedrag: getal("Bedrag", { min: 0, help: "Hoeveel er nog betaald moet worden." }),
    }),
    transactie: record("Transactie", "Transactie", {
      van: tekst("Van", { help: "Waar het geld vandaan komt." }),
      naar: tekst("Naar", { help: "Waar het geld naartoe gaat." }),
      bedrag: getal("Bedrag", { min: 0, help: "Hoeveel geld er verplaatst." }),
      reden: tekst("Reden", { help: "Korte uitleg bij de boeking." }),
    }),
  },
};
