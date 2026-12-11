import { registreerTeksten } from "../../core/i18n";
import type { Bericht } from "../../core/i18n/types";

export const spelUiTekstenInzendingEn = {
  "spel.inzending.fout.bestand": "This file cannot be used.",
  "spel.inzending.fout.bewaren": "Saving the file does not work in this browser.",
  "spel.inzending.toegevoegd": "Entry added.",
  "spel.inzending.fout.cijfer": "That score cannot be used.",
  "spel.inzending.verwijderd": "Entry deleted.",
  "spel.inzending.foto.meta": "Photo challenge",
  "spel.inzending.video.meta": "Video challenge",
  "spel.inzending.intro": "Send in your best entry.",
  "spel.inzending.telling": "{aantal} of {maximum} entries · at most {mb} MB per file",
  "spel.inzending.max.duur": " · at most {duur}",
  "spel.inzending.opdrachten": "Challenges",
  "spel.inzending.punten": "{punten} points · {voor}",
  "spel.inzending.insturen": "Submit",
  "spel.inzending.speler": "Player",
  "spel.inzending.opdracht": "Challenge",
  "spel.inzending.geen.opdracht": "This player has no challenge in this round.",
  "spel.inzending.bestand": "File",
  "spel.inzending.galerij": "Gallery",
  "spel.inzending.leeg": "There are no entries yet.",
  "spel.inzending.van": "Entry by {naam}",
  "spel.inzending.inzending": "Entry",
  "spel.inzending.winnaar": "Winner",
  "spel.inzending.cijfer": "Score",
  "spel.inzending.kies.winnaar": "Choose as winner",
  "spel.inzending.verwijder": "Delete",
  "spel.inzending.beeld.laden": "Loading image…",
} as const satisfies Record<string, Bericht>;

registreerTeksten(spelUiTekstenInzendingEn, "en");
