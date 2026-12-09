import { registreerTeksten } from "../../core/i18n";
/**
 * English texts for the timer tool. The keys match the Dutch module one to one.
 */
import type { Bericht } from "../../core/i18n/types";

export const timerTekstenEn = {
  "timer.meta": "Built-in tool · time",
  "timer.titel": "Timer",
  "timer.intro": "A big clock for a challenge.",
  "timer.presets": "Duration",
  "timer.minuten": "{aantal} min",
  "timer.start": "Start",
  "timer.pauze": "Pause",
  "timer.reset": "Reset",
} as const satisfies Record<string, Bericht>;

registreerTeksten(timerTekstenEn, "en");
