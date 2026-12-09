/**
 * De timer-tool. Elke tool draagt zo zijn eigen teksten.
 *
 * Deze module registreert zichzelf. Wordt het onderdeel niet gebouwd, dan
 * wordt deze module nooit geladen en blijven de teksten uit de bundel.
 */
import { registreerTeksten } from "../../core/i18n";
import type { Bericht } from "../../core/i18n/types";

export const timerTeksten = {
  "timer.meta": "Ingebouwd hulpmiddel · tijd",
  "timer.titel": "Timer",
  "timer.intro": "Een grote klok voor een opdracht.",
  "timer.presets": "Duur",
  "timer.minuten": "{aantal} min",
  "timer.start": "Start",
  "timer.pauze": "Pauzeer",
  "timer.reset": "Reset",
} as const satisfies Record<string, Bericht>;

registreerTeksten(timerTeksten);
