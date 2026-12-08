export type HintsBetaal = "Gratis" | "Punten" | "Geld" | "Joker";

export interface HintsHint {
  id: string;
  naam: string;
  tekst: string;
  prijs: number;
  betaal: HintsBetaal;
  moment: string;
  voor: string;
  max: number;
  categorie: string;
}

export interface HintsDefinitie {
  toolId: string;
  naam: string;
  munteenheid: string;
  puntennaam: string;
  hints: HintsHint[];
}

export interface HintsAankoop {
  id: string;
  hintId: string;
  speler: string;
  betaal: HintsBetaal;
  prijs: number;
  tijd: number;
  terugbetaald: boolean;
  actor: string;
}

export interface HintsState {
  versie: 1;
  toolId: string;
  gekocht: HintsAankoop[];
  log: { tijd: number; tekst: string }[];
  revisie: number;
}

export interface HintsBetaalmiddelen {
  punten: number;
  geld: number;
  jokers: number;
}

export interface HintsBetaling {
  punten: number;
  geld: number;
  jokers: number;
}

export interface HintsUitkomst {
  state: HintsState;
  ok: boolean;
  bericht?: string;
  betaling?: HintsBetaling;
}

export interface HintsTerugbetaling {
  state: HintsState;
  ok: boolean;
  bericht?: string;
  terugbetaling?: HintsBetaling;
}

export interface HintsSessie {
  versie: 1;
  toolId: string;
  state: HintsState;
}

function isRecord(waarde: unknown): waarde is Record<string, unknown> {
  return Boolean(waarde) && typeof waarde === "object" && !Array.isArray(waarde);
}

export function isHintsState(waarde: unknown): waarde is HintsState {
  if (!isRecord(waarde)) return false;
  if (waarde.versie !== 1) return false;
  return Array.isArray(waarde.gekocht) && Array.isArray(waarde.log);
}

export function isHintsSessie(waarde: unknown): waarde is HintsSessie {
  if (!isRecord(waarde)) return false;
  if (waarde.versie !== 1 || typeof waarde.toolId !== "string") return false;
  return isHintsState(waarde.state);
}
