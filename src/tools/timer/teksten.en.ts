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
  "timer.invoer.label": "Set the time",
  "timer.invoer.uitleg":
    "Type hours:minutes:seconds, for example 1:05:00. Scroll on the clock to change it by ten seconds.",
  "timer.invoer.zet": "Set the time",
  "timer.invoer.fout": "Type a time such as 20, 1:30 or 1:05:00.",
  "timer.modus": "Direction",
  "timer.modus.aftellen": "Count down",
  "timer.modus.opbouwen": "Count up",
  "timer.minuutTerug": "One minute less",
  "timer.minuutMeer": "One minute more",
  "timer.tienTerug": "Ten seconds less",
  "timer.tienMeer": "Ten seconds more",
  "timer.opbouwen": "The clock counts up from zero.",
} as const satisfies Record<string, Bericht>;

registreerTeksten(timerTekstenEn, "en");
