import type { WidmSessieBestand } from "../core/formaten/sessie";
import {
  standaardOpslag,
  type OpslagLaag,
  type OpslagLagen,
} from "./opslag-lagen";

/**
 * Sessies staan in de lokale opslag, niet in IndexedDB: het zijn kleine
 * JSON-bestanden en de app moet ze synchroon kunnen lezen vóór de eerste
 * render. Grote thema-assets blijven in IndexedDB.
 *
 * De keten lokaal, tabblad, geheugen staat in `opslag-lagen.ts`. Deze module
 * kiest niets zelf, zodat een test elke laag kan nabootsen.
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

/** Welke laag de app nu gebruikt. De hub laat dit zien als het niet lokaal is. */
export function sessieOpslagLaag(): OpslagLaag {
  return standaardOpslag().laag;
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
export function leesSessieOpslag(
  lagen: OpslagLagen = standaardOpslag(),
): SessieOpslag {
  try {
    const ruw = lagen.lees(SESSIE_OPSLAG_SLEUTEL);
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
export function bewaarSessieOpslag(
  opslag: SessieOpslag,
  lagen: OpslagLagen = standaardOpslag(),
): boolean {
  return lagen.schrijf(
    SESSIE_OPSLAG_SLEUTEL,
    JSON.stringify({ ...opslag, versie: 1 }),
  );
}

export function wisSessies(lagen: OpslagLagen = standaardOpslag()): void {
  lagen.verwijder(SESSIE_OPSLAG_SLEUTEL);
  lagen.verwijder(ACTIEVE_SESSIE_SLEUTEL);
}
