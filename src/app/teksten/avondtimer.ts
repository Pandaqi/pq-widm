import { registreerTeksten } from "../../core/i18n";
import type { Bericht } from "../../core/i18n/types";

export const avondtimerTeksten = {
  "avondtimer.meta": "Hele activiteit",
  "avondtimer.titel": "Activiteitstimer",
  "avondtimer.uitleg":
    "Een losse klok voor de hele avond. Hij staat los van de timers per opdracht.",
  "avondtimer.instellen": "Activiteitstimer instellen",
  "avondtimer.minuten": "Minuten",
  "avondtimer.minuten.uitleg": "Kies 1 tot 240 minuten.",
  "avondtimer.start": "Start",
  "avondtimer.pauze": "Pauzeer",
  "avondtimer.hervat": "Hervat",
  "avondtimer.opnieuw": "Start opnieuw",
  "avondtimer.reset": "Reset",
  "avondtimer.nieuweDuur": "Nieuwe duur",
  "avondtimer.klaar": "Klaar om te starten.",
  "avondtimer.loopt": "De klok loopt.",
  "avondtimer.gepauzeerd": "De klok staat stil.",
  "avondtimer.afgelopen": "De tijd is om.",
  "avondtimer.van": "van {tijd}",
  "avondtimer.label": "Timer voor de hele activiteit",
  "avondtimer.rest": "Nog {tijd}",
} as const satisfies Record<string, Bericht>;

registreerTeksten(avondtimerTeksten);
