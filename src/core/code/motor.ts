/**
 * De codemotor. Elke actie is een pure functie van de definitie en de stand.
 * De host beoordeelt de antwoorden, de telefoon stuurt alleen wat de speler
 * typt. Zo kan niemand met een aangepaste client een slot forceren.
 */
import { zelfde } from "../widm/normaliseer";
import { beoordeelCode, normaliseerCode } from "./normalisatie";
import type {
  CodeDefinitie,
  CodeSlot,
  CodeSlotStand,
  CodeState,
} from "./types";

function legeStand(): CodeSlotStand {
  return { pogingen: 0, opgelost: false, mislukt: false };
}

function metRevisie(
  state: CodeState,
  wijziging: Partial<CodeState>,
): CodeState {
  return { ...state, ...wijziging, revisie: state.revisie + 1 };
}

export function maakCodeState(definitie: CodeDefinitie): CodeState {
  const slots: Record<string, CodeSlotStand> = {};
  for (const slot of definitie.slots) slots[slot.id] = legeStand();
  const actief = definitie.volgorde[0] ?? "";
  return {
    versie: 1,
    status: actief ? "bezig" : "klaar",
    fase: actief ? "invoer" : "klaar",
    actief,
    slots,
    laatsteUitslag: null,
    poging: 0,
    masterGebruikt: 0,
    stopTimer: null,
    stopTimerOp: null,
    revisie: 0,
  };
}

export function actiefSlot(
  definitie: CodeDefinitie,
  state: CodeState,
): CodeSlot | null {
  return (
    definitie.slots.find((slot) => slot.id === state.actief) ??
    definitie.slots[0] ??
    null
  );
}

function volgendeInReeks(
  definitie: CodeDefinitie,
  state: CodeState,
): string | null {
  const index = definitie.volgorde.indexOf(state.actief);
  if (index >= 0) return definitie.volgorde[index + 1] ?? null;
  const eigen = definitie.slots.findIndex((slot) => slot.id === state.actief);
  if (eigen >= 0) return definitie.slots[eigen + 1]?.id ?? null;
  return null;
}

/**
 * Beoordeelt één invoerpoging. Een leeg veld verandert niets: de UI vult dat
 * eerst zelf aan. Een goed antwoord telt niet als foutpoging.
 */
export function probeerCode(
  definitie: CodeDefinitie,
  state: CodeState,
  invoer: readonly string[],
  nu = Date.now(),
): CodeState {
  if (state.status !== "bezig" || state.fase !== "invoer") return state;
  const slot = actiefSlot(definitie, state);
  if (!slot) return state;

  const uitslag = beoordeelCode(slot, invoer);
  if (!uitslag.goed) {
    if (uitslag.reden === "leeg") return state;
    const stand = state.slots[slot.id] ?? legeStand();
    const pogingen = stand.pogingen + 1;
    const mislukt = slot.pogingen > 0 && pogingen >= slot.pogingen;
    return metRevisie(state, {
      slots: {
        ...state.slots,
        [slot.id]: { ...stand, pogingen, mislukt },
      },
      laatsteUitslag: mislukt ? "einde" : "fout",
      fase: mislukt ? "einde" : "invoer",
      poging: state.poging + 1,
    });
  }

  const stand = state.slots[slot.id] ?? legeStand();
  const stopTimer = slot.stopTimer;
  return metRevisie(state, {
    slots: {
      ...state.slots,
      [slot.id]: { ...stand, opgelost: true, mislukt: false },
    },
    fase: "vrijgave",
    laatsteUitslag: "goed",
    poging: state.poging + 1,
    stopTimer,
    stopTimerOp: stopTimer ? nu : null,
  });
}

/** Van de vrijgave naar het volgende slot, of naar het einde van de reeks. */
export function volgendeCode(
  definitie: CodeDefinitie,
  state: CodeState,
  _nu = Date.now(),
): CodeState {
  if (state.status !== "bezig" || state.fase !== "vrijgave") return state;
  const slot = actiefSlot(definitie, state);
  let doel: string | null = null;

  if (slot?.volgende) {
    const gevonden = definitie.slots.find((kandidaat) =>
      zelfde(kandidaat.naam, slot.volgende ?? ""),
    );
    if (gevonden && gevonden.id !== state.actief) doel = gevonden.id;
  }
  if (!doel) doel = volgendeInReeks(definitie, state);

  if (!doel) {
    return metRevisie(state, {
      status: "klaar",
      fase: "klaar",
      laatsteUitslag: null,
      stopTimer: null,
      stopTimerOp: null,
    });
  }

  return metRevisie(state, {
    actief: doel,
    fase: "invoer",
    laatsteUitslag: null,
    stopTimer: null,
    stopTimerOp: null,
  });
}

/** De spelleider opent het actieve slot zonder een poging te tellen. */
export function ontgrendelCode(
  definitie: CodeDefinitie,
  state: CodeState,
  _nu = Date.now(),
): CodeState {
  if (state.status !== "bezig" || state.fase !== "invoer") return state;
  const slot = actiefSlot(definitie, state);
  if (!slot) return state;
  const stand = state.slots[slot.id] ?? legeStand();
  const stopTimer = slot.stopTimer;
  return metRevisie(state, {
    slots: {
      ...state.slots,
      [slot.id]: { ...stand, opgelost: true, mislukt: false },
    },
    fase: "vrijgave",
    laatsteUitslag: "goed",
    poging: state.poging + 1,
    stopTimer,
    stopTimerOp: stopTimer ? _nu : null,
  });
}

export interface MasterUitkomst {
  state: CodeState;
  gelukt: boolean;
}

/** De noodcode van de spelleider. Zonder mastercode doet deze niets. */
export function gebruikMastercode(
  definitie: CodeDefinitie,
  state: CodeState,
  waarde: string,
  nu = Date.now(),
): MasterUitkomst {
  const norm = (tekst: string): string =>
    normaliseerCode(tekst, {
      spaties: "negeren",
      leestekens: true,
      type: "tekst",
    });

  if (!definitie.mastercode) return { state, gelukt: false };
  if (state.status !== "bezig" || state.fase !== "invoer") {
    return { state, gelukt: false };
  }
  if (!norm(waarde) || norm(waarde) !== norm(definitie.mastercode)) {
    return { state, gelukt: false };
  }

  const nieuw = ontgrendelCode(definitie, state, nu);
  return {
    state: {
      ...nieuw,
      masterGebruikt: nieuw.masterGebruikt + 1,
      revisie: nieuw.revisie + 1,
    },
    gelukt: true,
  };
}

/** Zet het actieve slot terug naar nul pogingen. */
export function resetCodeSlot(
  definitie: CodeDefinitie,
  state: CodeState,
): CodeState {
  const slot = actiefSlot(definitie, state);
  if (!slot) return state;
  return metRevisie(state, {
    status: "bezig",
    fase: "invoer",
    slots: { ...state.slots, [slot.id]: legeStand() },
    laatsteUitslag: null,
    stopTimer: null,
    stopTimerOp: null,
  });
}

/** Begin de hele reeks opnieuw. */
export function resetCode(definitie: CodeDefinitie): CodeState {
  return maakCodeState(definitie);
}
