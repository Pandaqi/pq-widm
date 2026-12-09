/**
 * Groepen binnen één avond. De productie plant de teams, deze laag geeft elke
 * groep een eigen kanaal en een eigen stand. De stand van de ene groep raakt
 * de andere nooit, ook niet als twee groepen op hetzelfde apparaat staan.
 */

export type GroepUitslag =
  | "ok"
  | "vol"
  | "leeg"
  | "onbekend"
  | "kanaalDubbel";

export interface Groep {
  id: string;
  naam: string;
  /** Het kanaal waarop deze groep praat, bijvoorbeeld `4f7k2m-groep-1`. */
  kanaal: string;
  kleur: string;
  /** Een groep zonder verbinding gaat op papier verder. */
  opPapier: boolean;
}

export interface GroepenState {
  versie: 1;
  groepen: Groep[];
  /** Punten per groep, op groeps-id. Een andere groep raakt deze waarde niet. */
  standen: Record<string, number>;
  /** Spelersnaam naar groeps-id. Wie hier niet in staat, heeft geen groep. */
  leden?: Record<string, string>;
  revisie: number;
}

export interface GroepenSessie {
  versie: 1;
  state: GroepenState;
}

export interface GroepUitkomst {
  state: GroepenState;
  groep: Groep | null;
  uitslag: GroepUitslag;
}

export interface GroepStandRegel extends Groep {
  punten: number;
  plek: number;
}

export interface GroepKoploper extends GroepStandRegel {
  /** Waar: meer dan één groep heeft dit aantal punten. */
  gedeeld: boolean;
}

function isRecord(waarde: unknown): waarde is Record<string, unknown> {
  return Boolean(waarde) && typeof waarde === "object" && !Array.isArray(waarde);
}

function isGetal(waarde: unknown): waarde is number {
  return typeof waarde === "number" && Number.isFinite(waarde);
}

export function isGroepenState(waarde: unknown): waarde is GroepenState {
  if (!isRecord(waarde)) return false;
  if (waarde.versie !== 1) return false;
  if (!Array.isArray(waarde.groepen)) return false;
  if (!isRecord(waarde.standen)) return false;
  if (!isGetal(waarde.revisie)) return false;
  const ids = new Set<string>();
  for (const groep of waarde.groepen) {
    if (!isRecord(groep)) return false;
    if (
      typeof groep.id !== "string" ||
      typeof groep.naam !== "string" ||
      typeof groep.kanaal !== "string" ||
      typeof groep.kleur !== "string" ||
      typeof groep.opPapier !== "boolean"
    ) {
      return false;
    }
    if (ids.has(groep.id)) return false;
    ids.add(groep.id);
  }
  if (waarde.leden !== undefined) {
    if (!isRecord(waarde.leden)) return false;
    if (
      !Object.values(waarde.leden).every(
        (groepId) => typeof groepId === "string" && ids.has(groepId),
      )
    ) {
      return false;
    }
  }
  return Object.values(waarde.standen).every((punten) => isGetal(punten));
}

export function isGroepenSessie(waarde: unknown): waarde is GroepenSessie {
  if (!isRecord(waarde)) return false;
  return waarde.versie === 1 && isGroepenState(waarde.state);
}
