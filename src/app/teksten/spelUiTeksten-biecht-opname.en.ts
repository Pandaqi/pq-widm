import { registreerTeksten } from "../../core/i18n";
import type { Bericht } from "../../core/i18n/types";

export const spelUiTekstenBiechtOpnameEn = {
  "spel.biechtopname.meta": "Confession",
  "spel.biechtopname.intro":
    "Speak for yourself. The group sees this only in the afterparty.",
  "spel.biechtopname.vraag": "The question",
  "spel.biechtopname.jouw": "Your confession",
  "spel.biechtopname.speler": "Player",
  "spel.biechtopname.tekst": "Your confession",
  "spel.biechtopname.tekst.placeholder": "Type what you want to tell.",
  "spel.biechtopname.tekst.bewaar": "Save this confession",
  "spel.biechtopname.opnemen.uitleg":
    "Record yourself. A recording lasts at most {duur} and stays on this device.",
  "spel.biechtopname.opnemen.video": "Record video",
  "spel.biechtopname.opnemen.audio": "Record audio",
  "spel.biechtopname.opnemen.stop": "Stop recording ({seconden}s)",
  "spel.biechtopname.opnemen.geen": "This browser cannot record.",
  "spel.biechtopname.opnemen.toegang":
    "The browser gives no access to your camera or microphone.",
  "spel.biechtopname.opnemen.leeg":
    "The recording is empty. Try again.",
  "spel.biechtopname.bewaar": "Save this confession",
  "spel.biechtopname.opnieuw": "Record again",
  "spel.biechtopname.bevestigd": "Your confession is saved.",
  "spel.biechtopname.anoniem":
    "Your name is shown to the group only at the reveal.",
  "spel.biechtopname.afterparty":
    "This confession returns in the afterparty.",
  "spel.biechtopname.lijst": "Your confessions",
  "spel.biechtopname.leeg": "You have not recorded a confession yet.",
  "spel.biechtopname.soort.video": "Video",
  "spel.biechtopname.soort.audio": "Audio",
  "spel.biechtopname.soort.tekst": "Text",
  "spel.biechtopname.verwijder": "Delete",
  "spel.biechtopname.verwijder.vraag":
    "Delete this confession? This cannot be undone.",
  "spel.biechtopname.verwijderd": "The confession is deleted.",
  "spel.biechtopname.fout.bewaren":
    "Saving the recording does not work in this browser.",
  "spel.biechtopname.fout.tekst": "Saving the confession does not work.",
  "spel.biechtopname.fout.verwijderen":
    "Deleting the confession does not work.",
} as const satisfies Record<string, Bericht>;

registreerTeksten(spelUiTekstenBiechtOpnameEn, "en");
