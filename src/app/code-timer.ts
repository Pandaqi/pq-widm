/**
 * De brug tussen een code en de timer. De code bewaart alleen de naam uit
 * StopTimer. Pas hier, in de app, wordt die naam een echte timer. Zo blijft de
 * code-tool los van de timer-tool en werkt hij ook zonder timer.
 */
import type { WidmSessieBestand } from "../core/formaten/sessie";
import { bedienTimer } from "../core/timer";
import { normaliseer } from "../core/widm/normaliseer";
import { codeSessieVanSessie } from "./code-sessie";
import {
  bewaarTimerState,
  timersVanSessie,
  timerSessieVanSessie,
} from "./timer-sessie";

export function stopTimerNaCode(
  sessie: WidmSessieBestand,
  nu = Date.now(),
): WidmSessieBestand {
  const code = codeSessieVanSessie(sessie);
  if (!code || code.state.fase !== "vrijgave" || !code.state.stopTimer) {
    return sessie;
  }

  const timer = timerSessieVanSessie(sessie);
  const definitie = timer
    ? timersVanSessie(sessie).find((item) => item.toolId === timer.toolId)
    : undefined;
  if (!timer || !definitie) return sessie;
  if (normaliseer(definitie.naam) !== normaliseer(code.state.stopTimer)) {
    return sessie;
  }
  if (timer.state.status === "afgelopen" || timer.state.status === "klaar") {
    return sessie;
  }

  return bewaarTimerState(
    sessie,
    bedienTimer(definitie, timer.state, "stop", nu),
  );
}
