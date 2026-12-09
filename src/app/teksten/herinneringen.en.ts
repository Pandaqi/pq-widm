import { registreerTeksten } from "../../core/i18n";
/**
 * The memory timeline and the afterparty.
 */
import type { Bericht } from "../../core/i18n/types";

export const herinneringenTekstenEn = {
  "herinneringen.meta": "Session · memories",
  "herinneringen.titel": "Memories",
  "herinneringen.intro":
    "Everything that happened during the evening, gathered on one timeline. Chat, results and key moments stay in this session.",
  "herinneringen.leeg":
    "There is nothing to look back on yet. Start a tool or let players chat.",
  "herinneringen.start": "Start afterparty",
  "herinneringen.export": "Export timeline",
  "herinneringen.bekijk": "View this moment",
  "herinneringen.chat": "Chat",
  "herinneringen.log": "Log",
  "herinneringen.resultaat": "Result",
  "herinneringen.test": "Test",
  "herinneringen.opname": "Recording",
  "herinneringen.afterparty.titel": "Afterparty",
  "herinneringen.afterparty.hint":
    "Arrows switch, space pauses, Escape closes.",
  "herinneringen.afterparty.vorige": "Previous",
  "herinneringen.afterparty.volgende": "Next",
  "herinneringen.afterparty.pauze": "Pause",
  "herinneringen.afterparty.speel": "Play",
  "herinneringen.afterparty.sluit": "Close",
  "herinneringen.afterparty.teller": "{huidig} of {totaal}",
  "herinneringen.afterparty.klaar": "That was the evening.",
  "herinneringen.export.klaar": "The timeline has been downloaded.",
} as const satisfies Record<string, Bericht>;

registreerTeksten(herinneringenTekstenEn, "en");
