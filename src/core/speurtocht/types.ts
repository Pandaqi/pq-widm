import type { Coordinaat } from "./coordinaat";

export type SpeurtochtModus = "QR" | "GPS" | "Code" | "Foto";
export type SpeurtochtVia = "qr" | "gps" | "code" | "foto" | "host";

export interface SpeurtochtCheckpoint {
  id: string;
  naam: string;
  locatie?: Coordinaat;
  code: string;
  tekst: string;
  hint: string;
  hintKosten: number;
  foto: boolean;
}

export interface SpeurtochtDefinitie {
  toolId: string;
  naam: string;
  start?: Coordinaat;
  eind?: Coordinaat;
  radius: number;
  volgorde: string[];
  modus: SpeurtochtModus;
  hintKosten: number;
  /** Totale tijd in milliseconden. Nul betekent geen klok. */
  timer: number;
  kaart: boolean;
  checkpoints: SpeurtochtCheckpoint[];
}

export interface SpeurtochtGehaald {
  tijd: number;
  via: SpeurtochtVia;
  /** Sleutel van het fotobewijs in de inzendingenopslag. */
  foto?: string;
}

export interface SpeurtochtHint {
  checkpointId: string;
  tijd: number;
  speler: string;
  betaald: number;
}

export interface SpeurtochtLogregel {
  tijd: number;
  tekst: string;
}

export interface SpeurtochtState {
  versie: 1;
  gestart: number;
  gehaald: Record<string, SpeurtochtGehaald>;
  hints: SpeurtochtHint[];
  log: SpeurtochtLogregel[];
  revisie: number;
}

export interface SpeurtochtUitkomst {
  state: SpeurtochtState;
  ok: boolean;
  bericht?: string;
}

export interface SpeurtochtSessie {
  versie: 1;
  toolId: string;
  state: SpeurtochtState;
}

function isRecord(waarde: unknown): waarde is Record<string, unknown> {
  return Boolean(waarde) && typeof waarde === "object" && !Array.isArray(waarde);
}

export function isSpeurtochtState(
  waarde: unknown,
): waarde is SpeurtochtState {
  if (!isRecord(waarde)) return false;
  if (waarde.versie !== 1) return false;
  if (!isRecord(waarde.gehaald)) return false;
  return Array.isArray(waarde.hints) && Array.isArray(waarde.log);
}

export function isSpeurtochtSessie(
  waarde: unknown,
): waarde is SpeurtochtSessie {
  if (!isRecord(waarde)) return false;
  if (waarde.versie !== 1 || typeof waarde.toolId !== "string") return false;
  return isSpeurtochtState(waarde.state);
}
