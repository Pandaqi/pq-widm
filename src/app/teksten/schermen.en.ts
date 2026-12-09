import { registreerTeksten } from "../../core/i18n";
/**
 * The screens on the host page and in the projection window.
 */
import type { Bericht } from "../../core/i18n/types";

export const schermenTekstenEn = {
  "schermen.meta": "Screens · projection",
  "schermen.titel": "Screens",
  "schermen.intro":
    "Put scenes on the big screen and run the evening from your laptop.",
  "schermen.geen.titel": "No screens in this package",
  "schermen.geen.tekst":
    "Add a Schermen block to a challenge. Your scenes then appear here.",
  "schermen.kies.titel": "Choose your show",
  "schermen.kies.uitleg":
    "This package has more than one Schermen block. Choose the one you want to run now.",
  "schermen.kies.start": "Start this show",
  "schermen.start": "Start the show",
  "schermen.start.uitleg":
    "The first scene is ready. Then open the projection on your second screen.",
  "schermen.problemen.titel": "Check this",
  "schermen.problemen.uitleg":
    "The show can start, but these scenes need attention.",
  "schermen.status.nu": "Now",
  "schermen.status.hierna": "Next",
  "schermen.status.einde": "End of the show",
  "schermen.status.zwart": "Black screen",
  "schermen.status.pauze": "Pause",
  "schermen.status.auto": "Automatic in {seconden}s",
  "schermen.status.wacht": "Waiting for you",
  "schermen.knop.volgende": "Next",
  "schermen.knop.vorige": "Previous",
  "schermen.knop.zwart": "Black",
  "schermen.knop.herstel": "Show again",
  "schermen.knop.pauze": "Pause",
  "schermen.knop.hervat": "Resume",
  "schermen.knop.projectie": "Open projection",
  "schermen.knop.stop": "Stop the show",
  "schermen.stop.bevestig":
    "Stop the show? The screen stays on the last scene.",
  "schermen.projectie.verbonden": "Projection connected",
  "schermen.projectie.geen": "Projection not found",
  "schermen.popup.titel": "The second window was blocked",
  "schermen.popup.tekst":
    "Your browser blocks new windows. Allow pop-ups for this site, or use one of the routes below.",
  "schermen.popup.knop": "Open in a new tab",
  "schermen.popup.qr": "Or open this link on another device.",
  "schermen.popup.kopieer": "Copy the link",
  "schermen.popup.gekopieerd": "Link copied.",
  "schermen.notitie": "Note",
  "schermen.notitie.geen": "No note for this scene.",
  "schermen.lijst.titel": "Scenes",
  "schermen.lijst.uitleg":
    "Choose a scene to show it at once. Scenes without a show order are manual.",
  "schermen.lijst.handmatig": "manual",
  "schermen.geluid.titel": "Sound",
  "schermen.geluid.aan": "Sound on",
  "schermen.geluid.uit": "Sound off",
  "schermen.geluid.test": "Test sound",
  "schermen.geluid.geblokkeerd":
    "Sound starts only after a click. Click on the screen or on Test sound.",
  "schermen.geluid.klaar": "Sound works.",
  "schermen.auto.titel": "Automatic",
  "schermen.auto.door": "Also continue after a result or execution",
  "schermen.auto.uit": "The presenter chooses every next scene.",
  "schermen.wakker.tip":
    "This browser cannot keep the screen awake. Set the screen to stay on yourself.",
  "schermen.toetsen":
    "Space or right arrow is next, left arrow is previous, B is black.",
  "schermen.scherm.link": "Link for the projection screen",
  "schermen.scherm.uitleg":
    "Open this link on another device on the same wifi. The host lets the screen in.",
  "schermen.leeg": "This scene has no content yet.",
  "schermen.beeld.fout": "Image missing: {naam}",
  "schermen.scene.timer": "Timer",
  "schermen.scene.timer.uitleg": "The clock from M09 comes here.",
  "schermen.scene.executie": "The execution",
  "schermen.scene.uitslag": "The result",
  "schermen.scene.uitslagWacht": "The result has not been revealed yet.",
  "schermen.scene.rang": "Rank",
  "schermen.scene.speler": "Player",
  "schermen.scene.score": "Score",
  "schermen.wacht": "One moment...",
  "schermen.volledig": "Full screen",
  "schermen.volledig.hint":
    "Click the screen for full screen. It stays that way.",
  "schermen.voet": "The presenter is in control.",

  "schermen.soort.kleur": "Colour",
  "schermen.soort.tekst": "Text",
  "schermen.soort.beeld": "Image",
  "schermen.soort.timer": "Timer",
  "schermen.soort.testuitslag": "Test result",
  "schermen.soort.executie": "Execution",
  "schermen.soort.vrij": "Free",
} as const satisfies Record<string, Bericht>;

registreerTeksten(schermenTekstenEn, "en");
