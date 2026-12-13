/**
 * De activiteitstimer staat los van de timers per opdracht. Hij hoort bij de
 * hele avond, is volledig optioneel en gebruikt dezelfde motor als de
 * timer-tool. De stand staat in de sessie, zodat een herlaad niets verliest.
 */
import type { WidmSessieBestand } from "./formaten/sessie";
import {
  isTimerState,
  maakTimerState,
  pauzeerTimer,
  resetTimer,
  startTimer,
  type TimerDefinitie,
  type TimerState,
} from "./timer";

export const AVOND_TIMER_SLEUTEL = "avondtimer";
export const AVOND_TIMER_MIN_MINUTEN = 1;
export const AVOND_TIMER_STANDAARD_MINUTEN = 15;

export interface AvondTimer {
  versie: 1;
  duurMs: number;
  state: TimerState;
}

function isRecord(waarde: unknown): waarde is Record<string, unknown> {
  return Boolean(waarde) && typeof waarde === "object" && !Array.isArray(waarde);
}

function minutenBinnenGrenzen(minuten: number): number {
  if (!Number.isFinite(minuten)) return AVOND_TIMER_STANDAARD_MINUTEN;
  // Er is geen bovengrens. Een langere avond mag ook.
  return Math.max(AVOND_TIMER_MIN_MINUTEN, Math.round(minuten));
}

/** De vaste definitie van de activiteitstimer. */
export function avondTimerDefinitie(timer: AvondTimer): TimerDefinitie {
  return {
    toolId: "avondtimer",
    toolNaam: "Activiteitstimer",
    naam: "Activiteitstimer",
    duurMs: timer.duurMs,
    aftellen: true,
    interactief: "nee",
    alarm: false,
    waarschuwingMs: null,
    fases: [],
    start: "handmatig",
    geluid: false,
    weergave: "groot",
    verlengMs: 60_000,
    perSpeler: false,
    modus: "aftellen",
    bomMinMs: 30_000,
    bomMaxMs: 120_000,
    bodStap: 50,
    synchroniseer: false,
    verborgen: false,
    tijdAlsGeld: false,
    strafMs: 0,
    problemen: [],
  };
}

export function maakAvondTimer(minuten: number, nu = Date.now()): AvondTimer {
  // Ook een absurde invoer mag geen oneindige duur opleveren.
  const duurMs = Math.min(
    minutenBinnenGrenzen(minuten) * 60_000,
    Number.MAX_SAFE_INTEGER,
  );
  const basis: AvondTimer = { versie: 1, duurMs, state: legeState() };
  return { ...basis, state: maakTimerState(avondTimerDefinitie(basis), nu) };
}

function legeState(): TimerState {
  return {
    versie: 1,
    status: "klaar",
    verstrekenMs: 0,
    startOp: null,
    correctieMs: 0,
    beurt: 0,
    spelers: [],
    bomDuurMs: null,
    winnaar: null,
    bod: null,
    alarmOp: null,
    vergrendeld: false,
    seed: 1,
    revisie: 0,
  };
}

/**
 * Start de klok. Een gepauzeerde timer hervat, een afgelopen timer begint
 * opnieuw. Zo werkt één knop voor starten en hervatten.
 */
export function startAvondTimer(timer: AvondTimer, nu = Date.now()): AvondTimer {
  const state = startTimer(avondTimerDefinitie(timer), timer.state, nu);
  return state === timer.state ? timer : { ...timer, state };
}

export function pauzeerAvondTimer(
  timer: AvondTimer,
  nu = Date.now(),
): AvondTimer {
  const state = pauzeerTimer(avondTimerDefinitie(timer), timer.state, nu);
  return state === timer.state ? timer : { ...timer, state };
}

export function resetAvondTimer(timer: AvondTimer, nu = Date.now()): AvondTimer {
  const state = resetTimer(avondTimerDefinitie(timer), timer.state, nu);
  return { ...timer, state };
}

export function isAvondTimer(waarde: unknown): waarde is AvondTimer {
  if (!isRecord(waarde)) return false;
  if (waarde.versie !== 1) return false;
  if (typeof waarde.duurMs !== "number" || !Number.isFinite(waarde.duurMs)) {
    return false;
  }
  if (waarde.duurMs < AVOND_TIMER_MIN_MINUTEN * 60_000) {
    return false;
  }
  return isTimerState(waarde.state);
}

export function leesAvondTimer(
  sessie: WidmSessieBestand | null | undefined,
): AvondTimer | null {
  if (!sessie) return null;
  const waarde = sessie.extra[AVOND_TIMER_SLEUTEL];
  return isAvondTimer(waarde) ? waarde : null;
}

/** Schrijft de timer in de sessie en werkt de wijzigingstijd bij. */
export function metAvondTimer(
  sessie: WidmSessieBestand,
  timer: AvondTimer,
  nu = new Date().toISOString(),
): WidmSessieBestand {
  return {
    ...sessie,
    bijgewerkt: nu,
    extra: { ...sessie.extra, [AVOND_TIMER_SLEUTEL]: timer },
  };
}
