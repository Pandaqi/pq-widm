import { registreerTeksten } from "../../core/i18n";
import type { Bericht } from "../../core/i18n/types";

export const spelUiTekstenOpdrachtenEn = {
  "spel.opdrachten.moeilijkheid.1": "Easy",
  "spel.opdrachten.moeilijkheid.2": "Medium",
  "spel.opdrachten.moeilijkheid.3": "Challenging",
  "spel.opdrachten.gekopieerd": "{label} copied.",
  "spel.opdrachten.kopieer.fout": "Copying does not work. Select the text and copy it yourself.",
  "spel.opdrachten.meta": "Challenge library",
  "spel.opdrachten.titel": "Ready-made challenges",
  "spel.opdrachten.intro": "{kaarten} cards in {categorieen} categories. Each card has an explanation and a fragment you can paste into a package.",
  "spel.opdrachten.zoeken": "Search",
  "spel.opdrachten.zoek.placeholder": "Search by title, tag or explanation",
  "spel.opdrachten.categorie": "Category",
  "spel.opdrachten.alle.categorieen": "All categories",
  "spel.opdrachten.leeftijd": "Age",
  "spel.opdrachten.alle.leeftijden": "All ages",
  "spel.opdrachten.zichtbaar": "{aantal} cards visible.",
  "spel.opdrachten.leeg": "No cards found. Try another search term.",
  "spel.opdrachten.duur": "{categorie} · {duur} minutes",
  "spel.opdrachten.spelers": "Players",
  "spel.opdrachten.moeilijkheid": "Difficulty",
  "spel.opdrachten.begeleiding": "Supervision",
  "spel.opdrachten.licentie": "Licence",
  "spel.opdrachten.nodig": "Needed: {materiaal}",
  "spel.opdrachten.verberg": "Hide fragment",
  "spel.opdrachten.bekijk": "View fragment",
  "spel.opdrachten.fragment": "Fragment",
  "spel.opdrachten.kopieer": "Copy fragment",
  "spel.opdrachten.kopieer.pakket": "Copy whole package",
  "spel.opdrachten.bron": "The cards are original examples. A maker can add a card later without changing the core. {aantal} cards in the library.",
  "spel.opdrachten.fragment.label": "Fragment",
  "spel.opdrachten.pakket.label": "Example package",
  "spel.opdrachten.leeftijd.8": "8 to 12",
  "spel.opdrachten.leeftijd.12": "12 to 16",
  "spel.opdrachten.leeftijd.16": "16 plus",
  "spel.opdrachten.leeftijd.18": "18 plus",
  "spel.opdrachten.leeftijd.familie": "Family",

  // Entries
} as const satisfies Record<string, Bericht>;

registreerTeksten(spelUiTekstenOpdrachtenEn, "en");
