/**
 * Antwoorden vergelijken is bewust voorspelbaar. We trimmen, negeren
 * hoofdletters en diakritische tekens, en standaard ook spaties en
 * leestekens. Een speler die " 4711 " typt hoort niet te falen.
 */
import type { CodeSlot, CodeSpaties, CodeType } from "./types";

export interface NormalisatieOpties {
  spaties: CodeSpaties;
  leestekens: boolean;
  type: CodeType;
}

export type CodeAntwoord =
  | { goed: true }
  | { goed: false; reden: "leeg"; veld: number }
  | { goed: false; reden: "fout" };

const RAND_LEESTEKENS = /^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu;
const GEEN_LEESTEKENS = /[^\p{L}\p{N}\s]/gu;

function basis(waarde: unknown): string {
  return String(waarde ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

/**
 * Leest een getal met komma of punt als decimaalteken en negeert
 * duizendtallen. Geeft null als de invoer geen getal is.
 */
function leesGetal(waarde: string): string | null {
  let schoon = waarde.replace(/\s+/g, "");
  schoon = schoon.replace(/^["'“”‘’]+|["'“”‘’]+$/g, "");
  schoon = schoon.replace(/([.,])(?=\d{3}(?:\D|$))/g, "");
  schoon = schoon.replace(",", ".");
  if (!/^[+-]?\d+(?:\.\d+)?$/.test(schoon)) return null;
  const getal = Number(schoon);
  return Number.isFinite(getal) ? String(getal) : null;
}

export function normaliseerCode(
  waarde: unknown,
  opties: NormalisatieOpties,
): string {
  const schoon = basis(waarde);
  if (!schoon) return "";

  if (opties.type === "getal") {
    const getal = leesGetal(schoon);
    if (getal !== null) return getal;
  }

  let tekst = schoon.replace(RAND_LEESTEKENS, "");
  if (opties.spaties === "negeren") tekst = tekst.replace(/\s+/g, "");
  if (!opties.leestekens) tekst = tekst.replace(GEEN_LEESTEKENS, "");
  return tekst.trim();
}

function optiesVan(slot: CodeSlot, type: CodeType = slot.type): NormalisatieOpties {
  return { spaties: slot.spaties, leestekens: slot.leestekens, type };
}

/** De verwachte lengte voor ToonLengte, zonder getallen te herschrijven. */
export function codeLengte(
  waarde: string,
  spaties: CodeSpaties,
  leestekens: boolean,
): number {
  return normaliseerCode(waarde, { spaties, leestekens, type: "tekst" })
    .length;
}

/**
 * Beoordeelt de invoer van één slot. Een leeg veld is geen fout antwoord maar
 * een aparte uitkomst, zodat de UI naar dat veld kan springen.
 */
export function beoordeelCode(
  slot: CodeSlot,
  invoer: readonly string[],
): CodeAntwoord {
  if (slot.samenvoegen) {
    const waarde = String(invoer[0] ?? "").trim();
    if (!waarde) return { goed: false, reden: "leeg", veld: 0 };
    // Het scheidingsteken is een leeshulp. De speler mag het weglaten of
    // gedeeltelijk typen, dus vergelijken we zonder het teken.
    const zonderScheiding = normaliseerCode(
      slot.delen.join(""),
      optiesVan(slot, "tekst"),
    );
    const gegeven = normaliseerCode(
      slot.scheidingsteken
        ? waarde.split(slot.scheidingsteken).join("")
        : waarde,
      optiesVan(slot, "tekst"),
    );
    return gegeven === zonderScheiding
      ? { goed: true }
      : { goed: false, reden: "fout" };
  }

  const waarden = Array.from({ length: slot.velden }, (_, index) =>
    String(invoer[index] ?? "").trim(),
  );
  for (let index = 0; index < slot.velden; index += 1) {
    if (!waarden[index]) return { goed: false, reden: "leeg", veld: index };
  }

  for (let index = 0; index < slot.velden; index += 1) {
    const verwacht = normaliseerCode(
      slot.delen[index] ?? "",
      optiesVan(slot),
    );
    const gegeven = normaliseerCode(waarden[index]!, optiesVan(slot));
    if (gegeven !== verwacht) return { goed: false, reden: "fout" };
  }

  return { goed: true };
}

export function isCodeGoed(
  slot: CodeSlot,
  invoer: readonly string[],
): boolean {
  return beoordeelCode(slot, invoer).goed;
}
