/**
 * De timermotor. Elke actie is een pure functie van de stand en de klok.
 * De rest wordt berekend uit een starttijdstempel, nooit uit opgetelde ticks.
 * Daardoor klopt de klok na een slapende tab, een herlaad en een drukke render.
 */
import type {
  TimerActie,
  TimerDefinitie,
  TimerInteractie,
  TimerState,
} from "./types";

const STANDAARD_SEED = 1;

function kiesBomDuur(definitie: TimerDefinitie, seed: number): number {
  const min = Math.max(1000, definitie.bomMinMs);
  const max = Math.max(min + 1, definitie.bomMaxMs);
  const bereik = max - min + 1;
  return min + (Math.abs(Math.floor(seed)) % bereik);
}

export function maakTimerState(
  definitie: TimerDefinitie,
  _nu: number,
  spelers: string[] = [],
  seed = STANDAARD_SEED,
): TimerState {
  return {
    versie: 1,
    status: "klaar",
    verstrekenMs: 0,
    startOp: null,
    correctieMs: 0,
    beurt: 0,
    spelers: [...spelers],
    bomDuurMs:
      definitie.modus === "bom" ? kiesBomDuur(definitie, seed) : null,
    winnaar: null,
    bod: null,
    alarmOp: null,
    vergrendeld: false,
    seed,
    revisie: 0,
  };
}

export function verstrekenMs(state: TimerState, nu: number): number {
  const lopend = state.startOp === null ? 0 : Math.max(0, nu - state.startOp);
  return Math.max(0, state.verstrekenMs + lopend);
}

/** De volledige duur, inclusief verlengen, bieden en straf. */
export function totaleDuur(definitie: TimerDefinitie, state: TimerState): number {
  const basis =
    definitie.modus === "bom" && state.bomDuurMs !== null
      ? state.bomDuurMs
      : definitie.duurMs;
  return Math.max(0, basis + state.correctieMs);
}

export function restMs(
  definitie: TimerDefinitie,
  state: TimerState,
  nu: number,
): number {
  const totaal = totaleDuur(definitie, state);
  const verstreken = verstrekenMs(state, nu);
  if (definitie.modus === "opbouwen") {
    return Math.min(verstreken, totaal);
  }
  return Math.max(0, totaal - verstreken);
}

export interface FaseStand {
  index: number;
  totaal: number;
  naam: string;
  startMs: number;
  eindMs: number;
}

/** De fase die bij deze verstreken tijd hoort. Zonder fasen is er één fase. */
export function actieveFase(
  definitie: TimerDefinitie,
  state: TimerState,
  nu: number,
): FaseStand {
  const verstreken = verstrekenMs(state, nu);
  if (definitie.fases.length === 0) {
    return {
      index: 0,
      totaal: 1,
      naam: "",
      startMs: 0,
      eindMs: definitie.duurMs,
    };
  }

  let startMs = 0;
  for (const [index, fase] of definitie.fases.entries()) {
    const eindMs = startMs + fase.duurMs;
    const laatste = index === definitie.fases.length - 1;
    if (verstreken < eindMs || laatste) {
      return {
        index,
        totaal: definitie.fases.length,
        naam: fase.naam?.trim() || `Fase ${index + 1}`,
        startMs,
        eindMs,
      };
    }
    startMs = eindMs;
  }

  const laatste = definitie.fases.length - 1;
  return {
    index: laatste,
    totaal: definitie.fases.length,
    naam: definitie.fases[laatste]?.naam?.trim() || `Fase ${laatste + 1}`,
    startMs: 0,
    eindMs: definitie.duurMs,
  };
}

function metRevisie(state: TimerState, wijziging: Partial<TimerState>): TimerState {
  return { ...state, ...wijziging, revisie: state.revisie + 1 };
}

export function startTimer(
  definitie: TimerDefinitie,
  state: TimerState,
  nu: number,
): TimerState {
  if (state.status === "loopt") return state;
  const basis =
    state.status === "afgelopen"
      ? maakTimerState(definitie, nu, state.spelers, state.seed)
      : state;
  return metRevisie(basis, { status: "loopt", startOp: nu });
}

export function pauzeerTimer(
  _definitie: TimerDefinitie,
  state: TimerState,
  nu: number,
): TimerState {
  if (state.status !== "loopt") return state;
  return metRevisie(state, {
    status: "gepauzeerd",
    verstrekenMs: verstrekenMs(state, nu),
    startOp: null,
  });
}

/** Handmatig stoppen hoort geen alarm te geven. */
export function stopTimer(
  _definitie: TimerDefinitie,
  state: TimerState,
  nu: number,
): TimerState {
  if (state.status === "klaar" || state.status === "afgelopen") return state;
  return metRevisie(state, {
    status: "afgelopen",
    verstrekenMs: verstrekenMs(state, nu),
    startOp: null,
  });
}

export function resetTimer(
  definitie: TimerDefinitie,
  state: TimerState,
  nu: number,
): TimerState {
  const vers = maakTimerState(definitie, nu, state.spelers, state.seed);
  return { ...vers, revisie: state.revisie + 1 };
}

export function verlengTimer(
  _definitie: TimerDefinitie,
  state: TimerState,
  seconden: number = 0,
): TimerState {
  const extra =
    Math.abs(seconden) > 0 ? seconden : 60_000;
  return metRevisie(state, { correctieMs: state.correctieMs + extra });
}

export function verkortTimer(
  _definitie: TimerDefinitie,
  state: TimerState,
  seconden: number = 0,
): TimerState {
  const minder = Math.abs(seconden) > 0 ? Math.abs(seconden) : 60_000;
  return metRevisie(state, { correctieMs: state.correctieMs - minder });
}

export function strafTimer(
  _definitie: TimerDefinitie,
  state: TimerState,
  _nu: number,
  strafMs = 0,
): TimerState {
  return metRevisie(state, {
    correctieMs: state.correctieMs - Math.abs(strafMs),
  });
}

export function volgendeFase(
  definitie: TimerDefinitie,
  state: TimerState,
  nu: number,
): TimerState {
  if (definitie.fases.length === 0) return state;
  const fase = actieveFase(definitie, state, nu);
  if (fase.index >= definitie.fases.length - 1) return state;
  return metRevisie(state, {
    verstrekenMs: fase.eindMs,
    startOp: state.status === "loopt" ? nu : null,
  });
}

export function volgendeBeurt(
  definitie: TimerDefinitie,
  state: TimerState,
  nu: number,
): TimerState {
  if (!state.spelers.length) return state;
  if (state.beurt + 1 >= state.spelers.length) {
    return metRevisie(state, {
      beurt: state.spelers.length,
      status: "afgelopen",
      startOp: null,
      verstrekenMs: 0,
    });
  }
  const vers = maakTimerState(definitie, nu, state.spelers, state.seed);
  return {
    ...vers,
    beurt: state.beurt + 1,
    revisie: state.revisie + 1,
  };
}

export function drukKnop(
  definitie: TimerDefinitie,
  state: TimerState,
  speler: string,
  nu: number,
): TimerState {
  if (definitie.modus !== "knop") return state;
  if (state.status !== "loopt" || state.winnaar) return state;
  const naam = speler.trim();
  if (!naam) return state;
  return metRevisie(state, {
    winnaar: naam,
    status: "afgelopen",
    verstrekenMs: verstrekenMs(state, nu),
    startOp: null,
  });
}

export function biedTimer(
  definitie: TimerDefinitie,
  state: TimerState,
  _nu: number,
): TimerState {
  if (definitie.modus !== "veiling") return state;
  const stappen = Math.max(1, Math.round(definitie.bodStap));
  return metRevisie(state, {
    bod: (state.bod ?? 0) + stappen,
    correctieMs: state.correctieMs + stappen * 1000,
  });
}

export function vergrendelTimer(
  _definitie: TimerDefinitie,
  state: TimerState,
): TimerState {
  return metRevisie(state, { vergrendeld: !state.vergrendeld });
}

function beeindig(
  definitie: TimerDefinitie,
  state: TimerState,
  nu: number,
): TimerState {
  return metRevisie(state, {
    status: "afgelopen",
    verstrekenMs: totaleDuur(definitie, state),
    startOp: null,
    alarmOp: state.alarmOp ?? (definitie.alarm ? nu : null),
  });
}

/**
 * Eén tik van de klok. Alleen `loopt` verandert iets. De waarde komt altijd
 * uit de tijdstempels, dus een gemiste tik haalt zichzelf in.
 */
export function tikTimer(
  definitie: TimerDefinitie,
  state: TimerState,
  nu: number,
): TimerState {
  if (state.status !== "loopt") return state;
  if (definitie.modus === "knop") return state;
  const klaar =
    definitie.modus === "opbouwen"
      ? verstrekenMs(state, nu) >= totaleDuur(definitie, state)
      : restMs(definitie, state, nu) <= 0;
  return klaar ? beeindig(definitie, state, nu) : state;
}

export function bedienTimer(
  definitie: TimerDefinitie,
  state: TimerState,
  actie: TimerActie,
  nu: number,
  speler = "",
): TimerState {
  switch (actie) {
    case "start":
      return startTimer(definitie, state, nu);
    case "pauze":
      return pauzeerTimer(definitie, state, nu);
    case "reset":
      return resetTimer(definitie, state, nu);
    case "stop":
      return stopTimer(definitie, state, nu);
    case "verleng":
      return verlengTimer(definitie, state, definitie.verlengMs);
    case "verkort":
      return verkortTimer(definitie, state, definitie.verlengMs);
    case "straf":
      return strafTimer(definitie, state, nu, definitie.strafMs);
    case "fase":
      return volgendeFase(definitie, state, nu);
    case "beurt":
      return volgendeBeurt(definitie, state, nu);
    case "vergrendel":
      return vergrendelTimer(definitie, state);
    case "bied":
      return biedTimer(definitie, state, nu);
    case "druk":
      return drukKnop(definitie, state, speler, nu);
  }
}

const SPELER_ACTIES: readonly TimerActie[] = [
  "start",
  "pauze",
  "reset",
  "stop",
  "verleng",
  "verkort",
];

/**
 * Wie mag deze knop indrukken? De spelleider altijd, een speler volgens
 * `Interactief`. Een vergrendelde timer verbergt de spelersknoppen maar loopt
 * gewoon door.
 */
export function magBedienen(
  definitie: TimerDefinitie,
  rol: "spelleider" | "speler",
  actie: TimerActie,
  state?: TimerState,
): boolean {
  if (rol === "spelleider") return true;
  if (state?.vergrendeld) return false;
  // De knop en de veiling zijn spellen. Die werken ook als `Interactief`
  // dicht staat, want anders is er niets te spelen. Vergrendelen is de rem.
  if (definitie.modus === "knop" && actie === "druk") return true;
  if (definitie.modus === "veiling" && actie === "bied") return true;
  const niveau: TimerInteractie = definitie.interactief;
  if (niveau === "nee") return false;
  if (niveau === "stop") return actie === "stop";
  return SPELER_ACTIES.includes(actie);
}
