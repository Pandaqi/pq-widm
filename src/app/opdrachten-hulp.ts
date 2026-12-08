import type { WidmSessieBestand } from "../core/formaten/sessie";
import type { WidmRecord } from "../core/widm";
import { parseWidm } from "../core/widm";
import {
  bewaarSessieOpslag,
  leesSessieOpslag,
} from "./sessie-opslag";

/** De sessie die de gebruiker nu vasthoudt, of undefined. */
export function actieveSessie(): WidmSessieBestand | undefined {
  const opslag = leesSessieOpslag();
  return (
    opslag.sessies.find((sessie) => sessie.id === opslag.actief) ??
    opslag.sessies[0]
  );
}

/** Bewaart één sessie en maakt hem actief. Geeft dezelfde sessie terug. */
export function bewaarSessie(
  sessie: WidmSessieBestand,
): WidmSessieBestand {
  const opslag = leesSessieOpslag();
  const bestaat = opslag.sessies.some((item) => item.id === sessie.id);
  const sessies = bestaat
    ? opslag.sessies.map((item) => (item.id === sessie.id ? sessie : item))
    : [...opslag.sessies, sessie];
  bewaarSessieOpslag({ ...opslag, sessies, actief: sessie.id });
  return sessie;
}

export interface ToolBron {
  waarden: Record<string, unknown>;
  records: readonly WidmRecord[];
}

/** De vaste hostcode uit het pakket, als die geldig is. */
export function hostcodeUitSessie(
  sessie: WidmSessieBestand | null | undefined,
): string | undefined {
  if (!sessie) return undefined;
  try {
    const pakket = parseWidm(sessie.pakket.tekst).pakket;
    const code = pakket.hostcode?.trim();
    return code && /^\d{4}$/.test(code) ? code : undefined;
  } catch {
    return undefined;
  }
}

/** De waarden en records van één tool uit het pakket van de sessie. */
export function toolUitSessie(
  sessie: WidmSessieBestand | null | undefined,
  type: string,
): ToolBron | undefined {
  if (!sessie) return undefined;
  try {
    const pakket = parseWidm(sessie.pakket.tekst).pakket;
    for (const opdracht of pakket.opdrachten) {
      for (const tool of opdracht.tools) {
        if (tool.type !== type) continue;
        return { waarden: tool.waarden, records: tool.records };
      }
    }
  } catch {
    return undefined;
  }
  return undefined;
}

/**
 * De view krijgt waarden van de route. Zijn die leeg, dan komt de tool uit het
 * pakket van de actieve sessie. Zo werkt dezelfde view ook na een herlaad.
 */
export function bronVoor(
  sessie: WidmSessieBestand | null | undefined,
  type: string,
  waarden: Record<string, unknown>,
  records: readonly WidmRecord[],
): ToolBron {
  if (Object.keys(waarden).length > 0 || records.length > 0) {
    return { waarden, records };
  }
  return toolUitSessie(sessie, type) ?? { waarden: {}, records: [] };
}

export function tekst(
  waarden: Record<string, unknown>,
  sleutel: string,
  standaard = "",
): string {
  const waarde = waarden[sleutel];
  return typeof waarde === "string" && waarde.trim()
    ? waarde.trim()
    : standaard;
}

export function getal(
  waarden: Record<string, unknown>,
  sleutel: string,
  standaard = 0,
): number {
  const waarde = waarden[sleutel];
  return typeof waarde === "number" && Number.isFinite(waarde)
    ? Math.trunc(waarde)
    : standaard;
}

export function jaNee(
  waarden: Record<string, unknown>,
  sleutel: string,
  standaard = false,
): boolean {
  const waarde = waarden[sleutel];
  return typeof waarde === "boolean" ? waarde : standaard;
}

export function formaatDuur(milliseconden: number): string {
  if (!Number.isFinite(milliseconden) || milliseconden <= 0) return "geen";
  const seconden = Math.round(milliseconden / 1000);
  const minuten = Math.floor(seconden / 60);
  const rest = seconden % 60;
  if (minuten === 0) return `${rest}s`;
  return rest === 0 ? `${minuten}m` : `${minuten}m ${rest}s`;
}

export function formaatBedrag(bedrag: number): string {
  return new Intl.NumberFormat("nl-NL", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(bedrag);
}
