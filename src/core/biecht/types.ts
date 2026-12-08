export type BiechtModus = "WaarOnwaar" | "Tekst" | "Vrij";
export type BiechtLiegen = "Nee" | "Ja" | "Wissel" | "Vrij";
export type BiechtBetaal = "Gratis" | "Punten" | "Geld" | "Joker";

export interface BiechtVraag {
  id: string;
  naam: string;
  vraag: string;
  van: string;
  onderwerp: string;
  kosten: number;
  betaal: BiechtBetaal;
}

export interface BiechtDefinitie {
  toolId: string;
  naam: string;
  modus: BiechtModus;
  liegen: BiechtLiegen;
  kosten: number;
  betaal: BiechtBetaal;
  hint: string;
  maxVragen: number;
  vragen: BiechtVraag[];
}

export interface BiechtAntwoord {
  id: string;
  vraagId: string;
  vraag: string;
  speler: string;
  /** Null betekent: geen antwoord gegeven. */
  antwoord: string | null;
  tijd: number;
}

export interface BiechtActief {
  vraagId: string;
  vraag: string;
  gestart: number;
}

export interface BiechtState {
  versie: 1;
  toolId: string;
  modus: BiechtModus;
  actief: BiechtActief | null;
  antwoorden: BiechtAntwoord[];
  log: { tijd: number; tekst: string }[];
  revisie: number;
}

export interface BiechtUitkomst {
  state: BiechtState;
  ok: boolean;
  bericht?: string;
}

export interface BiechtSessie {
  versie: 1;
  toolId: string;
  state: BiechtState;
}

function isRecord(waarde: unknown): waarde is Record<string, unknown> {
  return Boolean(waarde) && typeof waarde === "object" && !Array.isArray(waarde);
}

export function isBiechtState(waarde: unknown): waarde is BiechtState {
  if (!isRecord(waarde)) return false;
  if (waarde.versie !== 1) return false;
  return Array.isArray(waarde.antwoorden) && Array.isArray(waarde.log);
}

export function isBiechtSessie(waarde: unknown): waarde is BiechtSessie {
  if (!isRecord(waarde)) return false;
  if (waarde.versie !== 1 || typeof waarde.toolId !== "string") return false;
  return isBiechtState(waarde.state);
}
