import { maakCuePlan, type CueRuis, type CueToon } from "../schermen";
import type {
  DraaiboekStand,
  SpelleiderCue,
  SpelleiderDefinitie,
  SpelleiderLogSoort,
  SpelleiderState,
  SpelleiderUitkomst,
  SpelleiderUitslag,
} from "./types";

export const PREFLIGHT_IDS: readonly string[] = [
  "thema",
  "projectie",
  "geluid",
  "lobby",
  "mol",
  "timers",
  "backup",
  "stroom",
  "netwerk",
  "noodknop",
];

export interface SpelleiderCuePlan {
  cue: SpelleiderCue;
  duur: number;
  tonen: CueToon[];
  ruis?: CueRuis;
}

/** Zeven vaste cues. `tik` is een korte klik voor het aftellen. */
export function maakSpelleiderCuePlan(cue: SpelleiderCue): SpelleiderCuePlan {
  if (cue === "tik") {
    return {
      cue,
      duur: 0.1,
      tonen: [
        {
          start: 0,
          duur: 0.08,
          frequentie: 1200,
          type: "square",
          versterking: 0.1,
        },
      ],
    };
  }
  const plan = maakCuePlan(cue);
  return {
    cue,
    duur: plan.duur,
    tonen: plan.tonen.map((toon) => ({ ...toon })),
    ...(plan.ruis ? { ruis: { ...plan.ruis } } : {}),
  };
}

export function formatteerBedrag(waarde: number): string {
  const bedrag = Math.round(Math.abs(waarde));
  const tekst = String(bedrag).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${waarde < 0 ? "-" : ""}€ ${tekst}`;
}

export function formatteerDuur(ms: number): string {
  const minuten = Math.max(0, Math.round(ms / 60_000));
  if (minuten < 1) return "0 min";
  const uren = Math.floor(minuten / 60);
  const rest = minuten % 60;
  if (uren > 0) return rest > 0 ? `${uren} u ${rest} min` : `${uren} u`;
  return `${minuten} min`;
}

/** De klok op het spelleiderscherm, bijvoorbeeld 18:30. */
export function formatteerKlok(ms: number): string {
  const datum = new Date(ms);
  return `${String(datum.getHours()).padStart(2, "0")}:${String(
    datum.getMinutes(),
  ).padStart(2, "0")}`;
}

function nieuweStand(naam: string): DraaiboekStand {
  return {
    naam,
    status: "teDoen",
    gestartOp: null,
    gestoptOp: null,
    notitie: "",
    reden: "",
  };
}

export interface SpelleiderStateOpties {
  sessieId: string;
  pot?: number;
  nu?: number;
}

export function maakSpelleiderState(
  definitie: SpelleiderDefinitie,
  opties: SpelleiderStateOpties,
): SpelleiderState {
  const nu = opties.nu ?? Date.now();
  const pot = Math.max(0, Math.floor(opties.pot ?? 0));
  const draaiboek: Record<string, DraaiboekStand> = {};
  for (const item of definitie.draaiboek) {
    draaiboek[item.id] = nieuweStand(item.naam);
  }
  return {
    versie: 1,
    toolId: definitie.toolId,
    sessieId: opties.sessieId,
    gestartOp: nu,
    pot,
    potDoel: definitie.potDoel,
    potStap: definitie.potStap,
    overDeTop: false,
    potRegels:
      pot > 0
        ? [
            {
              id: "pot-1",
              tijd: nu,
              bedrag: pot,
              stand: pot,
              reden: "Beginsaldo",
              soort: "start",
              ongedaan: false,
            },
          ]
        : [],
    avondGestartOp: null,
    actief: null,
    draaiboek,
    geluidAan: definitie.geluid,
    noodstop: null,
    preflight: [],
    projectie: null,
    log: [],
    revisie: 1,
  };
}

export function voegLogToe(
  state: SpelleiderState,
  soort: SpelleiderLogSoort,
  tekst: string,
  nu = Date.now(),
): SpelleiderState {
  return {
    ...state,
    log: [
      ...state.log,
      {
        id: `log-${state.log.length + 1}`,
        tijd: nu,
        soort,
        tekst,
      },
    ],
    revisie: state.revisie + 1,
  };
}

export function resultaat(
  state: SpelleiderState,
  uitslag: SpelleiderUitslag,
  bericht?: string,
): SpelleiderUitkomst {
  return {
    state,
    uitslag,
    ...(bericht ? { bericht } : {}),
  };
}
