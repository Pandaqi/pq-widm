/**
 * De simpele speelstand voor pakketten zonder Spelleider-tool. Het dashboard
 * start en stopt hier een opdracht, en de activiteitstimer van de hele avond
 * hoort er ook bij. De functies zijn puur en geven een nieuwe sessie terug.
 */
import {
  leesAvondTimer,
  maakAvondTimer,
  metAvondTimer,
  pauzeerAvondTimer,
  resetAvondTimer,
  startAvondTimer,
  type AvondTimer,
} from "../core/avondtimer";
import type { WidmSessieBestand } from "../core/formaten/sessie";
import {
  leesSpeelVoortgang,
  maakSpeelVoortgang,
  metSpeelVoortgang,
  startVoortgang,
  stopVoortgang,
} from "../core/voortgang";

/** Start een opdracht zonder spelleider en sluit de vorige af. */
export function startOpdrachtZonderSpelleider(
  sessie: WidmSessieBestand,
  id: string,
  nu = Date.now(),
): WidmSessieBestand {
  const voortgang = leesSpeelVoortgang(sessie) ?? maakSpeelVoortgang();
  return metSpeelVoortgang(sessie, startVoortgang(voortgang, id, nu));
}

/** Stop een opdracht zonder spelleider. */
export function stopOpdrachtZonderSpelleider(
  sessie: WidmSessieBestand,
  id: string,
  nu = Date.now(),
): WidmSessieBestand {
  const voortgang = leesSpeelVoortgang(sessie);
  return voortgang
    ? metSpeelVoortgang(sessie, stopVoortgang(voortgang, id, nu))
    : sessie;
}

function wijzigTimer(
  sessie: WidmSessieBestand,
  wijzig: (timer: AvondTimer) => AvondTimer,
): WidmSessieBestand {
  const timer = leesAvondTimer(sessie);
  return timer ? metAvondTimer(sessie, wijzig(timer)) : sessie;
}

export function kiesAvondTimer(
  sessie: WidmSessieBestand,
  minuten: number,
  nu = Date.now(),
): WidmSessieBestand {
  return metAvondTimer(sessie, startAvondTimer(maakAvondTimer(minuten, nu), nu));
}

export function startAvondTimerInSessie(
  sessie: WidmSessieBestand,
  nu = Date.now(),
): WidmSessieBestand {
  return wijzigTimer(sessie, (timer) => startAvondTimer(timer, nu));
}

export function pauzeerAvondTimerInSessie(
  sessie: WidmSessieBestand,
  nu = Date.now(),
): WidmSessieBestand {
  return wijzigTimer(sessie, (timer) => pauzeerAvondTimer(timer, nu));
}

export function resetAvondTimerInSessie(
  sessie: WidmSessieBestand,
  nu = Date.now(),
): WidmSessieBestand {
  return wijzigTimer(sessie, (timer) => resetAvondTimer(timer, nu));
}
