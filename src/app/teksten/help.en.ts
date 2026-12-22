import { registreerTeksten } from "../../core/i18n";
/**
 * The built-in help page.
 * English translation. Keys match `help.ts` exactly.
 */
import type { Bericht } from "../../core/i18n/types";

export const helpTekstenEn = {
  "app.help.titel": "Help",
  "app.help.tekst": "Everything you need to host an evening. This page also works offline.",
  "app.help.avond": "How to play an evening",
  "app.help.stap.1.titel": "Pick or make an evening",
  "app.help.stap.1.tekst": "Try the demo, take one from the gallery or make your own.",
  "app.help.stap.2.titel": "Start the evening",
  "app.help.stap.2.tekst": "Enter the names and pick the mole. Joining with phones is optional.",
  "app.help.stap.3.titel": "Play the challenges",
  "app.help.stap.3.tekst": "Press Start on a challenge. The right tools appear by themselves.",
  "app.help.stap.4.titel": "Take the quiz",
  "app.help.stap.4.tekst": "Start the quiz, reveal the result and play the elimination. Green stays, red is out.",
  "app.help.stap.5.titel": "Talk it over",
  "app.help.stap.5.tekst": "Press Finish the evening. Then look back together.",
  "app.help.mis": "Something goes wrong",
  "app.help.vraag.telefoon": "A phone cannot join",
  "app.help.antwoord.telefoon": "Put both devices on the same wifi. Let the player type the room code again. Turn off Local only in Settings.",
  "app.help.vraag.scherm": "The second screen does not open",
  "app.help.antwoord.scherm": "Your browser blocks new windows. Allow pop-ups, or type the link under the QR code on the other device.",
  "app.help.vraag.geluid": "I hear no sound",
  "app.help.antwoord.geluid": "Click once in the app first. Then test the sound in Settings.",
  "app.help.vraag.internet": "There is no internet",
  "app.help.antwoord.internet": "Keep playing. Players can hand in their result as a file under No connection.",
  "app.help.vraag.kwijt": "My evening is gone",
  "app.help.antwoord.kwijt": "Everything lives in this browser. Restore your backup in Settings. Make one after every evening.",
  "app.help.vraag.gelijk": "Two players are tied",
  "app.help.antwoord.gelijk": "The app never picks silently. You choose who is out and then reveal the result.",
  "app.help.toetsen": "Shortcuts during the show",
  "app.help.toets.spatie": "Next",
  "app.help.toets.terug": "Previous",
  "app.help.toets.zwart": "Black screen on or off",
  "app.help.toets.pauze": "Pause",
  "app.help.toets.stop": "Stop the elimination",
  "app.help.docs": "All guides online",
} as const satisfies Record<string, Bericht>;

registreerTeksten(helpTekstenEn, "en");
