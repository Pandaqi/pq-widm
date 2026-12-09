/**
 * De talen die de app kent. Een taal is een code, een naam in die taal zelf en
 * een schrijfrichting. De namen staan bewust in de eigen taal: iemand die
 * alleen Engels leest, herkent "English" eerder dan "Engels".
 */
import type { TaalInfo } from "./types";

export const STANDAARD_TAAL = "nl";

export const TALEN: Record<string, TaalInfo> = {
  nl: { naam: "Nederlands", richting: "ltr" },
  en: { naam: "English", richting: "ltr" },
};

export const TAAL_CODES: string[] = Object.keys(TALEN);

/** `en-GB` en `EN` worden `en`; een onbekende code geeft undefined. */
export function normaliseerTaalcode(waarde: string): string | undefined {
  const basis = waarde.trim().toLowerCase().split(/[-_]/)[0] ?? "";
  return basis && Object.prototype.hasOwnProperty.call(TALEN, basis)
    ? basis
    : undefined;
}

/**
 * De talen die dit apparaat prefereert, in volgorde. Een browser kan
 * bijvoorbeeld `["en-GB", "nl-NL"]` geven. Alleen bekende codes blijven over.
 */
export function apparaatTalen(): string[] {
  if (typeof navigator === "undefined") return [];
  const lijst =
    Array.isArray(navigator.languages) && navigator.languages.length > 0
      ? navigator.languages
      : [navigator.language];
  const uit: string[] = [];
  for (const ruw of lijst) {
    if (typeof ruw !== "string") continue;
    const code = normaliseerTaalcode(ruw);
    if (code && !uit.includes(code)) uit.push(code);
  }
  return uit;
}
