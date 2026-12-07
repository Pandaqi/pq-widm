/**
 * Wat mag een scherm of een speler zien? De projector krijgt één kandidaat per
 * keer en kent de mol pas na de onthulknop. Een eigen scherm krijgt alleen
 * "wacht", "blijft" of "eruit" en nooit de kleur van iemand anders.
 */
import type {
  ExecutieDefinitie,
  ExecutieProjectie,
  ExecutieState,
} from "./types";

function naamOpIndex(state: ExecutieState): string | null {
  if (state.index < 0 || state.index >= state.volgorde.length) return null;
  return state.volgorde[state.index] ?? null;
}

export function executieProjectie(
  definitie: ExecutieDefinitie,
  state: ExecutieState,
): ExecutieProjectie {
  const naam = state.stap === "kandidaat" ? naamOpIndex(state) : null;
  const naAfvaller =
    state.stap === "afvaller" ||
    state.stap === "jury" ||
    state.stap === "mol" ||
    state.stap === "terugblik";
  const kleur = naam && state.onthuld ? (state.kleuren[naam] ?? "open") : "open";

  return {
    versie: 1,
    id: definitie.toolId,
    naam: definitie.naam,
    stap: state.stap,
    weergave: definitie.weergave,
    kandidaat: naam,
    kleur,
    nummer: state.index + 1,
    totaal: state.volgorde.length,
    kandidaten: state.stap === "intro" ? [] : [...state.volgorde],
    afvallers: naAfvaller ? [...state.afvallers] : [],
    mol: state.molOnthuld ? (state.mol ?? null) : null,
    zwart: state.zwart,
    pauze: state.pauze,
    jury: definitie.jury !== "nee" && state.stap === "jury",
    revisie: state.revisie,
  };
}

/**
 * Het eigen scherm van één speler. Iemand ziet pas iets zodra zijn eigen
 * onthulling is geweest, en de mol ziet nooit rood.
 */
export function eigenUitslag(
  _definitie: ExecutieDefinitie,
  state: ExecutieState,
  speler: string,
): "wacht" | "blijft" | "eruit" {
  if (!speler) return "wacht";
  if (speler === state.mol && state.afvallers.includes(speler)) {
    return "blijft";
  }
  if (
    state.stap === "afvaller" ||
    state.stap === "jury" ||
    state.stap === "mol" ||
    state.stap === "terugblik"
  ) {
    if (state.afvallers.includes(speler)) return "eruit";
    if (state.terugkomers.includes(speler)) return "blijft";
    if (state.volgorde.includes(speler)) return "blijft";
    return "wacht";
  }

  const kleur = state.kleuren[speler];
  if (kleur === "rood") return "eruit";
  if (kleur === "groen") return "blijft";
  return "wacht";
}
