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
  "timer.invoer.label": "Stel de tijd in",
  "timer.invoer.uitleg":
    "Typ uren:minuten:seconden, bijvoorbeeld 1:05:00. Scroll op de klok om tien seconden bij te stellen.",
  "timer.invoer.zet": "Zet de tijd",
  "timer.invoer.fout": "Typ een tijd zoals 20, 1:30 of 1:05:00.",
  "timer.modus": "Richting",
  "timer.modus.aftellen": "Aftellen",
  "timer.modus.opbouwen": "Oplopen",
  "timer.minuutTerug": "Een minuut minder",
  "timer.minuutMeer": "Een minuut meer",
  "timer.tienTerug": "Tien seconden minder",
  "timer.tienMeer": "Tien seconden meer",
  "timer.opbouwen": "De klok telt op vanaf nul.",
} as const satisfies Record<string, Bericht>;

registreerTeksten(timerTeksten);
