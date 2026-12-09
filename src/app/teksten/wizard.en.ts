import { registreerTeksten } from "../../core/i18n";
/**
 * The wizard for a new evening.
 * English translation. Keys match `wizard.ts` exactly.
 */
import type { Bericht } from "../../core/i18n/types";

export const wizardTekstenEn = {
  "wizard.titel": "New evening",
  "wizard.intro": "Five short steps to a valid package. You can change everything later.",
  "wizard.stap.1": "Name and duration",
  "wizard.stap.2": "Players",
  "wizard.stap.3": "Challenges",
  "wizard.stap.4": "Theme",
  "wizard.stap.5": "Check",
  "wizard.naam": "Name of the evening",
  "wizard.naamHelp": "For example: The Missing Mayor.",
  "wizard.duur": "Duration in minutes",
  "wizard.duurHelp": "A rough estimate is enough.",
  "wizard.stap1Fout": "Enter a name and a duration of at least one minute.",
  "wizard.spelers": "Players",
  "wizard.spelersHelp": "One name per line. At least two players.",
  "wizard.spelersFout": "Enter at least two players.",
  "wizard.dubbeleSpelers": "These names appear twice: {namen}.",
  "wizard.opdrachten": "Challenges",
  "wizard.opdrachtenHelp": "Each challenge gets a name. Choose the tools you need.",
  "wizard.opdrachtNaam": "Name of the challenge",
  "wizard.opdrachtToevoegen": "Add challenge",
  "wizard.opdrachtVerwijderen": "Remove",
  "wizard.tools": "Tools",
  "wizard.eersteOpdracht": "The first challenge",
  "wizard.standaardNaam": "My mole evening",
  "wizard.opdrachtStandaard": "Challenge {nummer}",
  "wizard.thema": "Theme",
  "wizard.themaHelp": "Choose the mood of the app. You can always switch it later under Theme.",
  "wizard.controle": "Check",
  "wizard.controleHelp": "The app will receive this file. You can download it or open it right away.",
  "wizard.geenFouten": "No errors.",
  "wizard.fouten": "Resolve these messages first:",
  "wizard.terug": "Back",
  "wizard.volgende": "Next",
  "wizard.download": "Download .widm",
  "wizard.naarEditor": "Open in the editor",
  "wizard.start": "Open the evening",
  "wizard.startHelp": "The app opens the package in the package view. You can change it after that.",
  "wizard.stap3Fout": "Add at least one challenge with a name.",
} as const satisfies Record<string, Bericht>;

registreerTeksten(wizardTekstenEn, "en");
