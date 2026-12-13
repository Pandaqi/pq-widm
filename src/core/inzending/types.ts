export type InzendingSoort = "foto" | "video" | "audio";
export type InzendingBeoordeling = "Cijfers" | "Winnaar" | "Beide";

export interface InzendingOpdracht {
  id: string;
  naam: string;
  tekst: string;
  punten: number;
  voor: string;
  verplicht: boolean;
}

export interface InzendingDefinitie {
  toolId: string;
  naam: string;
  /** De eerste toegestane soort. Blijft staan voor oude aanroepen. */
  soort: InzendingSoort;
  /** Alle soorten die dit hulpmiddel toestaat. Leeg betekent alleen `soort`. */
  soorten?: InzendingSoort[];
  opdracht: string;
  beoordeling: InzendingBeoordeling;
  maxBytes: number;
  maxInzendingen: number;
  toonNamen: boolean;
  /** Maximale duur van een video in milliseconden. */
  maxDuur: number;
  opdrachten: InzendingOpdracht[];
}

export interface Inzending {
  id: string;
  opdrachtId: string;
  speler: string;
  bestandsnaam: string;
  type: string;
  bytes: number;
  duur?: number;
  tijd: number;
  cijfer: number | null;
  winnaar: boolean;
  notitie: string;
}

export interface InzendingLogregel {
  tijd: number;
  tekst: string;
}

export interface InzendingState {
  versie: 1;
  toolId: string;
  inzendingen: Inzending[];
  log: InzendingLogregel[];
  revisie: number;
}

export interface InzendingUitkomst {
  state: InzendingState;
  ok: boolean;
  bericht?: string;
}

export interface InzendingSessie {
  versie: 1;
  toolId: string;
  state: InzendingState;
}

function isRecord(waarde: unknown): waarde is Record<string, unknown> {
  return Boolean(waarde) && typeof waarde === "object" && !Array.isArray(waarde);
}

export function isInzendingState(waarde: unknown): waarde is InzendingState {
  if (!isRecord(waarde)) return false;
  if (waarde.versie !== 1) return false;
  return Array.isArray(waarde.inzendingen) && Array.isArray(waarde.log);
}

export function isInzendingSessie(waarde: unknown): waarde is InzendingSessie {
  if (!isRecord(waarde)) return false;
  if (waarde.versie !== 1 || typeof waarde.toolId !== "string") return false;
  return isInzendingState(waarde.state);
}
