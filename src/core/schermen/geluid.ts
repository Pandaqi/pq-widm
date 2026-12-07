/**
 * De geluidsaanwijzingen van scènes. Een cue is een klein plan van tonen en
 * ruis, geen extern audiobestand. De browser zet het plan om in Web Audio,
 * zodat alles offline werkt en er niets van het netwerk komt.
 *
 * Het plan is bewust data: zo kan een test controleren dat een alarm rustig
 * blijft en dat elke cue hoorbaar is zonder een echte geluidskaart.
 */
import type { SchermGeluid, SchermScène } from "./types";

export interface CueToon {
  /** Seconden na de start van de cue. */
  start: number;
  duur: number;
  frequentie: number;
  type: "sine" | "triangle" | "square" | "sawtooth";
  versterking: number;
}

export interface CueRuis {
  start: number;
  duur: number;
  versterking: number;
}

export interface CuePlan {
  cue: SchermGeluid;
  duur: number;
  tonen: CueToon[];
  ruis?: CueRuis;
}

const PLANNEN: Record<SchermGeluid, Omit<CuePlan, "cue">> = {
  spanning: {
    duur: 2.4,
    tonen: [
      {
        start: 0,
        duur: 2.4,
        frequentie: 55,
        type: "triangle",
        versterking: 0.16,
      },
      {
        start: 0,
        duur: 2.4,
        frequentie: 82.5,
        type: "sine",
        versterking: 0.08,
      },
    ],
  },
  goed: {
    duur: 0.7,
    tonen: [
      {
        start: 0,
        duur: 0.32,
        frequentie: 523.25,
        type: "sine",
        versterking: 0.22,
      },
      {
        start: 0.14,
        duur: 0.5,
        frequentie: 783.99,
        type: "sine",
        versterking: 0.18,
      },
    ],
  },
  fout: {
    duur: 0.8,
    tonen: [
      {
        start: 0,
        duur: 0.4,
        frequentie: 220,
        type: "square",
        versterking: 0.14,
      },
      {
        start: 0.22,
        duur: 0.5,
        frequentie: 174.61,
        type: "square",
        versterking: 0.12,
      },
    ],
  },
  alarm: {
    duur: 2,
    tonen: [
      {
        start: 0,
        duur: 0.42,
        frequentie: 880,
        type: "triangle",
        versterking: 0.24,
      },
      {
        start: 0.5,
        duur: 0.42,
        frequentie: 660,
        type: "triangle",
        versterking: 0.24,
      },
      {
        start: 1,
        duur: 0.42,
        frequentie: 880,
        type: "triangle",
        versterking: 0.24,
      },
      {
        start: 1.5,
        duur: 0.42,
        frequentie: 660,
        type: "triangle",
        versterking: 0.24,
      },
    ],
  },
  gong: {
    duur: 2.8,
    tonen: [
      {
        start: 0,
        duur: 2.8,
        frequentie: 196,
        type: "sine",
        versterking: 0.2,
      },
      {
        start: 0,
        duur: 1.8,
        frequentie: 392,
        type: "sine",
        versterking: 0.07,
      },
    ],
  },
  applaus: {
    duur: 2.2,
    tonen: [],
    ruis: { start: 0, duur: 2.2, versterking: 0.16 },
  },
};

export function maakCuePlan(cue: SchermGeluid): CuePlan {
  const plan = PLANNEN[cue];
  return {
    cue,
    duur: plan.duur,
    tonen: plan.tonen.map((toon) => ({ ...toon })),
    ...(plan.ruis ? { ruis: { ...plan.ruis } } : {}),
  };
}

/**
 * Het drukste secondevenster van een plan. Zo blijft een alarm onder de grens
 * van drie wisselingen per seconde, ook als er later een cue bij komt.
 */
export function wisselingenPerSeconde(plan: CuePlan): number {
  const starts = [
    ...plan.tonen.map((toon) => toon.start),
    ...(plan.ruis ? [plan.ruis.start] : []),
  ].sort((a, b) => a - b);
  let drukst = 0;
  for (const start of starts) {
    const inVenster = starts.filter(
      (moment) => moment >= start && moment < start + 1,
    ).length;
    if (inVenster > drukst) drukst = inVenster;
  }
  return drukst;
}

export function cueVoorScherm(scène: SchermScène): SchermGeluid | undefined {
  return scène.geluid;
}
