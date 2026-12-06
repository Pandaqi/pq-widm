import type { WidmSessieBestand } from "../core/formaten/sessie";

/**
 * Sessies staan in localStorage, niet in IndexedDB: het zijn kleine
 * JSON-bestanden en de app moet ze synchroon kunnen lezen vóór de eerste
 * render. Grote thema-assets blijven in IndexedDB.
 */

const SLEUTEL = "sessies";
const PREFIX = "pqwidm:v1:";

export const SESSIE_OPSLAG_SLEUTEL = `${PREFIX}${SLEUTEL}`;
export const ACTIEVE_SESSIE_SLEUTEL = `${PREFIX}actieve-sessie`;

export interface SessieOpslag {
  versie: 1;
  sessies: WidmSessieBestand[];
  actief: string | null;
}

export function legeSessieOpslag(): SessieOpslag {
  return { versie: 1, sessies: [], actief: null };
}

function isSessie(waarde: unknown): waarde is WidmSessieBestand {
  if (!waarde || typeof waarde !== "object" || Array.isArray(waarde)) {
    return false;
  }
  const object = waarde as Record<string, unknown>;
  return (
    object.formaat === "widm-sessie" &&
    typeof object.id === "string" &&
    object.id.length > 0 &&
    typeof object.naam === "string" &&
    Array.isArray(object.spelers) &&
    typeof object.pakket === "object" &&
    object.pakket !== null
  );
}

/** Leest de bewaarde sessies. Een kapot bestand levert een lege lijst op. */
export function leesSessieOpslag(): SessieOpslag {
  try {
    const ruw = localStorage.getItem(SESSIE_OPSLAG_SLEUTEL);
    if (!ruw) return legeSessieOpslag();
    const gelezen: unknown = JSON.parse(ruw);
    if (!gelezen || typeof gelezen !== "object") return legeSessieOpslag();
    const object = gelezen as Record<string, unknown>;
    const sessies = Array.isArray(object.sessies)
      ? object.sessies.filter(isSessie)
      : [];
    const actief =
      typeof object.actief === "string" &&
      sessies.some((sessie) => sessie.id === object.actief)
        ? object.actief
        : null;
    return { versie: 1, sessies, actief };
  } catch {
    return legeSessieOpslag();
  }
}

/** Bewaart de sessies. Geeft `false` als de browseropslag vol of geblokkeerd is. */
export function bewaarSessieOpslag(opslag: SessieOpslag): boolean {
  try {
    localStorage.setItem(
      SESSIE_OPSLAG_SLEUTEL,
      JSON.stringify({ ...opslag, versie: 1 }),
    );
    return true;
  } catch {
    return false;
  }
}

export function wisSessies(): void {
  try {
    localStorage.removeItem(SESSIE_OPSLAG_SLEUTEL);
    localStorage.removeItem(ACTIEVE_SESSIE_SLEUTEL);
  } catch {
    // Zonder opslag werkt de app nog in dit tabblad.
  }
}
