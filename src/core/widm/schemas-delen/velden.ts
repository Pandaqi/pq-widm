import type { VeldDef } from "../../types";
import { blok, duur, getal, jaNee, kleur, lijst, tekst } from "./basis";

export const SPELER_VELDEN: Record<string, VeldDef> = {
  kleur: kleur("Kleur", {
    help: "De kleur waarmee deze speler overal verschijnt.",
  }),
  team: tekst("Team", {
    help: "De groep waartoe deze speler hoort. Leeg betekent geen team.",
  }),
  code: tekst("Code", {
    help: "Een korte eigen code voor deze speler, bijvoorbeeld voor een rolcodelijst.",
  }),
  mol: jaNee("Mol", false, {
    help: "Zet aan als deze speler de mol is. Er kan er maar één de mol zijn.",
  }),
};

/** Velden van een opdracht. */
export const OPDRACHT_VELDEN: Record<string, VeldDef> = {
  intro: blok("Intro", {
    help: "De uitleg die spelers bovenaan de opdracht zien.",
  }),
  pot: getal("Pot", {
    min: 0,
    help: "Hoeveel geld deze opdracht maximaal aan de pot toevoegt.",
  }),
  tijd: duur("Tijd", {
    help: "Hoe lang de opdracht duurt, bijvoorbeeld 20m.",
  }),
  materiaal: lijst("Materiaal", {
    help: "Wat je nodig hebt, gescheiden door een pijp.",
  }),
  crew: lijst("Crew", {
    help: "Wie er bij deze opdracht helpt, gescheiden door een pijp.",
  }),
  opzet: blok("Opzet", {
    help: "Hoe de opdracht precies in zijn werk gaat.",
  }),
  reserve: blok("Reserve", {
    help: "Een plan B als de opdracht niet lukt.",
  }),
  checklist: lijst("Checklist", {
    help: "Wat je vooraf controleert, gescheiden door een pijp.",
  }),
  print: lijst("Print", {
    help: "Wat je voor deze opdracht print, gescheiden door een pijp.",
  }),
  binnen: jaNee("Binnen", false, {
    help: "Zet aan als de opdracht binnen is.",
  }),
};

/** Velden van het pakketblok. */
export const PAKKET_VELDEN: Record<string, VeldDef> = {
  naam: tekst("Naam", {
    verplicht: true,
    help: "De naam van je avond of activiteit.",
  }),
  versie: getal("Versie", {
    min: 1,
    help: "Een versienummer dat je ophoogt als je iets groots verandert.",
  }),
  thema: tekst("Thema", {
    help: "De naam van het thema, bijvoorbeeld basis of trol.",
  }),
  digitaletools: jaNee("Digitale tools", undefined, {
    help: "Zet aan voor de lobby, deelnemerslijst en verbinding. Laat uit voor een handmatige avond.",
  }),
  spelleider: tekst("Spelleider", {
    help: "De naam van de spelleider.",
  }),
  hostcode: tekst("Hostcode", {
    help: "Vier cijfers voor de hoststand en de verborgen knopuitslag.",
  }),
  beschrijving: blok("Beschrijving", {
    help: "Een korte beschrijving van je avond.",
  }),
  aantalspelers: getal("Aantal spelers", {
    min: 0,
    help: "Hoeveel spelers je verwacht. Het aantal echte spelers blijft leidend.",
  }),
  duur: duur("Duur", {
    help: "Hoe lang de hele activiteit duurt, bijvoorbeeld 3u.",
  }),
  bijgewerkt: tekst("Bijgewerkt", {
    help: "Een datum, bijvoorbeeld 2026-12-06.",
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
