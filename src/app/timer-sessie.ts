/**
 * De timer hoort bij de sessie, niet bij een tabblad. Zo herstelt de klok na
 * een herlaad en staat elke start en stop in het sessielog.
 */
import type { WidmSessieBestand } from "../core/formaten/sessie";
import {
  bedienTimer,
  isTimerSessie,
  maakTimerState,
  timersUitPakket,
  type TimerDefinitie,
  type TimerSessie,
  type TimerState,
} from "../core/timer";
import { parseWidm } from "../core/widm";

const TIMER_SLEUTEL = "timer";

/** Alle timers uit het pakket dat in de sessie bewaard is. */
export function timersVanSessie(
  sessie: WidmSessieBestand | null | undefined,
): TimerDefinitie[] {
  if (!sessie) return [];
  try {
    return timersUitPakket(parseWidm(sessie.pakket.tekst).pakket);
  } catch {
    return [];
  }
}

export function timerSessieVanSessie(
  sessie: WidmSessieBestand | null | undefined,
): TimerSessie | undefined {
  const waarde = sessie?.extra[TIMER_SLEUTEL];
  return isTimerSessie(waarde) ? waarde : undefined;
}

function metTimer(
  sessie: WidmSessieBestand,
  timer: TimerSessie,
): WidmSessieBestand {
  return {
    ...sessie,
    extra: { ...sessie.extra, [TIMER_SLEUTEL]: timer },
    bijgewerkt: new Date().toISOString(),
  };
}

function logRegel(sessie: WidmSessieBestand, regel: string): WidmSessieBestand {
  return {
    ...sessie,
    log: [...sessie.log, { tijd: new Date().toISOString(), regel }],
  };
}

export function startTimerSessie(
  sessie: WidmSessieBestand,
  toolId: string,
  nu = Date.now(),
  seed?: number,
): WidmSessieBestand {
  const definitie = timersVanSessie(sessie).find(
    (timer) => timer.toolId === toolId,
  );
  if (!definitie) return sessie;
  const spelers = sessie.spelers.map((speler) => speler.naam);
  const state = maakTimerState(definitie, nu, spelers, seed);
  const gestart = metTimer(sessie, { versie: 1, toolId, state });
  return logRegel(gestart, `Timer "${definitie.naam}" gestart.`);
}

/**
 * Maakt de timer en laat hem meteen lopen. De knop in het paneel heet niet
 * voor niets "Start de timer": één klik is genoeg.
 */
export function startTimerSessieDirect(
  sessie: WidmSessieBestand,
  toolId: string,
  nu = Date.now(),
): WidmSessieBestand {
  const gestart = startTimerSessie(sessie, toolId, nu);
  const timer = timerSessieVanSessie(gestart);
  const definitie = timersVanSessie(gestart).find(
    (item) => item.toolId === toolId,
  );
  if (!timer || !definitie) return gestart;
  return bewaarTimerState(
    gestart,
    bedienTimer(definitie, timer.state, "start", nu),
  );
}

export function bewaarTimerState(
  sessie: WidmSessieBestand,
  state: TimerState,
): WidmSessieBestand {
  const huidig = timerSessieVanSessie(sessie);
  if (!huidig) return sessie;
  return metTimer(sessie, { ...huidig, state });
}

export function stopTimerSessie(
  sessie: WidmSessieBestand,
): WidmSessieBestand {
  const huidig = timerSessieVanSessie(sessie);
  if (!huidig) return sessie;
  const naam =
    timersVanSessie(sessie).find(
      (timer) => timer.toolId === huidig.toolId,
    )?.naam ?? "Timer";
  const { [TIMER_SLEUTEL]: _timer, ...rest } = sessie.extra;
  return logRegel(
    { ...sessie, extra: rest, bijgewerkt: new Date().toISOString() },
    `Timer "${naam}" gestopt.`,
  );
}

export interface TimerSamenvatting {
  naam: string;
  status: TimerState["status"];
  revisie: number;
}

/** Het overzicht voor het draaiboek en de export. */
export function timerSamenvatting(
  sessie: WidmSessieBestand,
): TimerSamenvatting | undefined {
  const huidig = timerSessieVanSessie(sessie);
  if (!huidig) return undefined;
  const naam =
    timersVanSessie(sessie).find(
      (timer) => timer.toolId === huidig.toolId,
    )?.naam ?? "Timer";
  return {
    naam,
    status: huidig.state.status,
    revisie: huidig.state.revisie,
  };
}
