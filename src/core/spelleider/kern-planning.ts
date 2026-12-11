import { PREFLIGHT_IDS, voegLogToe } from "./kern-basis";
import type { SpelleiderDefinitie, SpelleiderState } from "./types";

export interface Planningsregel {
  id: string;
  start: number | null;
  duurMs: number | null;
}

/** De geplande kloktijd per opdracht, vanaf de start van de avond. */
export function planning(
  definitie: SpelleiderDefinitie,
  state: SpelleiderState,
): Planningsregel[] {
  const anker = state.avondGestartOp;
  let cursor = anker;
  const rijen: Planningsregel[] = [];
  for (const item of definitie.draaiboek) {
    rijen.push({ id: item.id, start: cursor, duurMs: item.duurMs });
    if (cursor !== null) cursor += item.duurMs ?? 0;
  }
  return rijen;
}

export function startAvond(
  state: SpelleiderState,
  nu = Date.now(),
): SpelleiderState {
  if (state.avondGestartOp !== null) return state;
  return voegLogToe(
    { ...state, avondGestartOp: nu },
    "sessie",
    "De avond is gestart.",
    nu,
  );
}

export function zetPreflight(
  state: SpelleiderState,
  id: string,
  aan: boolean,
): SpelleiderState {
  if (!PREFLIGHT_IDS.includes(id)) return state;
  const heeft = state.preflight.includes(id);
  if (heeft === aan) return state;
  const preflight = aan
    ? [...state.preflight, id]
    : state.preflight.filter((item) => item !== id);
  return voegLogToe(
    { ...state, preflight },
    "preflight",
    `Checklist: ${id} ${aan ? "afgevinkt" : "weer open"}.`,
  );
}

export function preflightSamenvatting(state: SpelleiderState): {
  klaar: number;
  totaal: number;
} {
  return {
    klaar: state.preflight.filter((id) => PREFLIGHT_IDS.includes(id)).length,
    totaal: PREFLIGHT_IDS.length,
  };
}
