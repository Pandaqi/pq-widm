import { registreerTeksten } from "../../core/i18n";
import type { Bericht } from "../../core/i18n/types";

export const spelUiTekstenBiechtEn = {
  "spel.biecht.betaal.gratis": "free",
  "spel.biecht.betaal.punten": "points",
  "spel.biecht.betaal.geld": "money",
  "spel.biecht.betaal.joker": "a joker",
  "spel.biecht.liegen.nee": "Everyone answers truthfully.",
  "spel.biecht.liegen.ja": "The mole may lie.",
  "spel.biecht.liegen.wissel": "The host alternates truth and lie.",
  "spel.biecht.liegen.vrij": "Answers are free.",
  "spel.biecht.fout.vraag": "The question cannot be asked.",
  "spel.biecht.fout.antwoord": "The answer cannot be saved.",
  "spel.biecht.fout.geen": "That cannot be done.",
  "spel.biecht.meta": "Interrogation",
  "spel.biecht.intro":
    "Ask the mole or a player a question. The app saves the answer and never says who lied.",
  "spel.biecht.nieuw": "New question",
  "spel.biecht.vraag": "Question",
  "spel.biecht.eigen": "Type your own question",
  "spel.biecht.jevraag": "Your question",
  "spel.biecht.placeholder": "What do you want to know?",
  "spel.biecht.stel": "Ask the question",
  "spel.biecht.voor": "For {naam}.",
  "spel.biecht.onderwerp": "Subject: {onderwerp}.",
  "spel.biecht.kost": "Costs {kosten} {middel}. The host settles this.",
  "spel.biecht.open": "Question is open",
  "spel.biecht.waar": "True",
  "spel.biecht.onwaar": "False",
  "spel.biecht.antwoord": "Answer",
  "spel.biecht.antwoord.placeholder": "Short answer",
  "spel.biecht.vastleggen": "Save answer",
  "spel.biecht.geen": "No answer",
  "spel.biecht.antwoorden": "Answers",
  "spel.biecht.leeg": "There are no answers yet.",
} as const satisfies Record<string, Bericht>;

registreerTeksten(spelUiTekstenBiechtEn, "en");
