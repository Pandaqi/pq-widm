import { registreerTeksten } from "../../core/i18n";
import type { Bericht } from "../../core/i18n/types";

export const avondtimerTekstenEn = {
  "avondtimer.meta": "Whole event",
  "avondtimer.titel": "Event timer",
  "avondtimer.uitleg":
    "A separate clock for the whole evening. It is not tied to the timers per challenge.",
  "avondtimer.instellen": "Set the event timer",
  "avondtimer.minuten": "Minutes",
  "avondtimer.minuten.uitleg": "Choose how long the clock runs.",
  "avondtimer.start": "Start",
  "avondtimer.startTitel": "Start with {tijd}.",
  "avondtimer.annuleer": "Cancel",
  "avondtimer.pauze": "Pause",
  "avondtimer.hervat": "Resume",
  "avondtimer.opnieuw": "Start again",
  "avondtimer.reset": "Reset",
  "avondtimer.nieuweDuur": "New length",
  "avondtimer.klaar": "Ready to start.",
  "avondtimer.loopt": "The clock is running.",
  "avondtimer.gepauzeerd": "The clock is paused.",
  "avondtimer.afgelopen": "Time is up.",
  "avondtimer.van": "of {tijd}",
  "avondtimer.label": "Timer for the whole event",
  "avondtimer.rest": "{tijd} left",
} as const satisfies Record<string, Bericht>;

registreerTeksten(avondtimerTekstenEn, "en");
