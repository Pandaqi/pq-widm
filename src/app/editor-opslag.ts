import type { WidmOpties } from "../core/widm";
import { maakBrowserOpslag } from "./opslag";

const opslag = maakBrowserOpslag();
const SLEUTEL = "concept";
const OPTIES_SLEUTEL = "concept-opties";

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
