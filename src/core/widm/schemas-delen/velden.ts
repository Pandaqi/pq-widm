import type { VeldDef } from "../../types";
import { blok, duur, getal, jaNee, kleur, lijst, tekst } from "./basis";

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
