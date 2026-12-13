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
  "spel.inzending.audio.meta": "Audio challenge",
  "spel.inzending.meta.alles": "Photo, video or audio challenge",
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
  "spel.inzending.soort": "Entry type",
  "spel.inzending.soort.foto": "Photo",
  "spel.inzending.soort.video": "Video",
  "spel.inzending.soort.audio": "Audio",
  "spel.inzending.opnemen.video": "Record video",
  "spel.inzending.opnemen.audio": "Record audio",
  "spel.inzending.opnemen.stop": "Stop recording ({seconden}s)",
  "spel.inzending.opnemen.uitleg":
    "You can also pick a file. A recording lasts at most {duur}.",
  "spel.inzending.opnemen.bewaar": "Save this recording",
  "spel.inzending.opnemen.opnieuw": "Record again",
  "spel.inzending.opnemen.geen":
    "This browser cannot record. Pick a file instead.",
  "spel.inzending.opnemen.toegang":
    "The browser gives no access to your camera or microphone. Pick a file instead.",
  "spel.inzending.opnemen.leeg":
    "The recording is empty. Try again.",
  "spel.inzending.galerij": "Gallery",
  "spel.inzending.leeg": "There are no entries yet.",
  "spel.inzending.van": "Entry by {naam}",
  "spel.inzending.inzending": "Entry",
  "spel.inzending.winnaar": "Winner",
  "spel.inzending.cijfer": "Score",
  "spel.inzending.kies.winnaar": "Choose as winner",
  "spel.inzending.verwijder": "Delete",
  "spel.inzending.beeld.laden": "Loading file…",
} as const satisfies Record<string, Bericht>;

registreerTeksten(spelUiTekstenInzendingEn, "en");
