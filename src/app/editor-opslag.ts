import type { WidmOpties } from "../core/widm";
import { maakBrowserOpslag } from "./opslag";

const opslag = maakBrowserOpslag();
const SLEUTEL = "concept";
const OPTIES_SLEUTEL = "concept-opties";
const VORM_SLEUTEL = "concept-vorm";

/**
 * De schema's van een geladen codepakket leven alleen in dit tabblad. Ze
 * hoeven niet in localStorage: na een reload moet de code opnieuw geladen
 * worden, en dan bouwt de import ze opnieuw.
 */
let conceptOpties: WidmOpties | undefined;

/** Bewaart het editorconcept zodat "Open in editor" en een reload niets verliezen. */
export function bewaarConcept(tekst: string, opties?: WidmOpties): void {
  opslag.schrijf(SLEUTEL, tekst);
  conceptOpties = opties;
  if (opties) {
    opslag.schrijf(OPTIES_SLEUTEL, JSON.stringify(opties));
  } else {
    opslag.verwijder(OPTIES_SLEUTEL);
  }
}

export function leesConcept(): string | null {
  return opslag.lees(SLEUTEL);
}

function geldigeOpties(waarde: unknown): waarde is WidmOpties {
  if (!waarde || typeof waarde !== "object") return false;
  const schemas = (waarde as WidmOpties).schemas;
  if (!schemas || typeof schemas !== "object") return false;
  for (const schema of Object.values(schemas)) {
    if (
      !schema ||
      typeof schema !== "object" ||
      !schema.sleutels ||
      typeof schema.sleutels !== "object" ||
      !schema.records ||
      typeof schema.records !== "object"
    ) {
      return false;
    }
  }
  return true;
}

export function leesConceptOpties(): WidmOpties | undefined {
  if (conceptOpties) return conceptOpties;
  const ruw = opslag.lees(OPTIES_SLEUTEL);
  if (!ruw) return undefined;
  try {
    const gelezen: unknown = JSON.parse(ruw);
    if (!geldigeOpties(gelezen)) return undefined;
    conceptOpties = gelezen;
    return gelezen;
  } catch {
    return undefined;
  }
}

/** Verwijdert de schema's van een pakket dat uit de sessie is gehaald. */
export function wisConceptOpties(): void {
  conceptOpties = undefined;
  opslag.verwijder(OPTIES_SLEUTEL);
}

export interface VormConcept {
  /** De tekst zoals die was toen de vormstand begon. */
  basis: string;
  /** De nog niet bevestigde vormuitvoer. */
  vorm: string;
}

/**
 * Bewaart de vormstand apart van het tekstconcept. Zo blijven wijzigingen
 * staan als de editor wordt verlaten, zonder dat de originele tekst (met
 * commentaar) al is vervangen.
 */
/** De opgeslagen waarde voor een vormconcept; `null` betekent: niets bewaren. */
export function vormConceptWaarde(
  basis: string,
  vorm: string,
): string | null {
  if (!vorm || basis === vorm) return null;
  return JSON.stringify({ basis, vorm });
}

export function leesVormConceptWaarde(
  ruw: string | null,
): VormConcept | null {
  if (!ruw) return null;
  try {
    const gelezen: unknown = JSON.parse(ruw);
    if (!gelezen || typeof gelezen !== "object") return null;
    const { basis, vorm } = gelezen as Partial<VormConcept>;
    if (typeof basis !== "string" || typeof vorm !== "string") return null;
    if (!vorm || basis === vorm) return null;
    return { basis, vorm };
  } catch {
    return null;
  }
}

export function bewaarVormConcept(basis: string, vorm: string): void {
  const waarde = vormConceptWaarde(basis, vorm);
  if (waarde === null) wisVormConcept();
  else opslag.schrijf(VORM_SLEUTEL, waarde);
}

export function leesVormConcept(): VormConcept | null {
  return leesVormConceptWaarde(opslag.lees(VORM_SLEUTEL));
}

export function wisVormConcept(): void {
  opslag.verwijder(VORM_SLEUTEL);
}
