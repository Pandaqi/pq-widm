/**
 * Leest de controlekamers uit de sessie. Actieve en gestopte kamers blijven
 * gescheiden, zodat het archief nooit per ongeluk opnieuw start.
 */
import {
  isHoofdkwartierSessie,
  hoofdkwartierenUitPakket,
  type HoofdkwartierDefinitie,
  type HoofdkwartierOpname,
  type HoofdkwartierSessie,
} from "../core/hoofdkwartier";
import { parseWidm } from "../core/widm";
import type { WidmSessieBestand } from "../core/formaten/sessie";

export const HOOFDKWARTIER_SLEUTEL = "hoofdkwartier";
export const HOOFDKWARTIER_ARCHIEF_SLEUTEL = "hoofdkwartierArchief";

export function hoofdkwartierenVanSessie(
  sessie: WidmSessieBestand | null | undefined,
): HoofdkwartierDefinitie[] {
  if (!sessie) return [];
  try {
    return hoofdkwartierenUitPakket(parseWidm(sessie.pakket.tekst).pakket);
  } catch {
    return [];
  }
}

export function actieveMap(
  sessie: WidmSessieBestand | null | undefined,
): Record<string, HoofdkwartierSessie> {
  const waarde = sessie?.extra[HOOFDKWARTIER_SLEUTEL];
  if (!waarde || typeof waarde !== "object") return {};
  if (Array.isArray(waarde)) {
    const map: Record<string, HoofdkwartierSessie> = {};
    for (const item of waarde.filter(isHoofdkwartierSessie)) {
      map[item.toolId] = item;
    }
    return map;
  }
  return Object.fromEntries(
    Object.entries(waarde).filter(
      ([, item]) => isHoofdkwartierSessie(item),
    ),
  ) as Record<string, HoofdkwartierSessie>;
}

export function hoofdkwartierSessiesVanSessie(
  sessie: WidmSessieBestand | null | undefined,
): HoofdkwartierSessie[] {
  return Object.values(actieveMap(sessie)).sort(
    (a, b) => a.state.gestartOp - b.state.gestartOp,
  );
}

export function hoofdkwartierSessieVanSessie(
  sessie: WidmSessieBestand | null | undefined,
  toolId: string,
): HoofdkwartierSessie | undefined {
  return actieveMap(sessie)[toolId];
}

/** Gestopte controlekamers blijven bewaard als herinnering. */
export function hoofdkwartierArchiefVanSessie(
  sessie: WidmSessieBestand | null | undefined,
): HoofdkwartierSessie[] {
  const waarde = sessie?.extra[HOOFDKWARTIER_ARCHIEF_SLEUTEL];
  return Array.isArray(waarde) ? waarde.filter(isHoofdkwartierSessie) : [];
}

export interface HoofdkwartierOpnameHerinnering {
  toolId: string;
  toolNaam: string;
  kanaalNaam: string | null;
  opname: HoofdkwartierOpname;
}

/** Alle opnames van alle controlekamers, ook de gestopte. */
export function hoofdkwartierOpnamesVanSessie(
  sessie: WidmSessieBestand | null | undefined,
): HoofdkwartierOpnameHerinnering[] {
  const definities = new Map(
    hoofdkwartierenVanSessie(sessie).map((def) => [def.toolId, def]),
  );
  const alle = [
    ...hoofdkwartierSessiesVanSessie(sessie),
    ...hoofdkwartierArchiefVanSessie(sessie),
  ];
  const resultaat: HoofdkwartierOpnameHerinnering[] = [];
  for (const item of alle) {
    const definitie = definities.get(item.toolId);
    for (const opname of item.state.opnames) {
      resultaat.push({
        toolId: item.toolId,
        toolNaam: definitie?.naam ?? item.state.naam,
        kanaalNaam: opname.kanaalId
          ? (item.state.kanalen[opname.kanaalId]?.naam ?? opname.kanaalId)
          : null,
        opname,
      });
    }
  }
  return resultaat.sort(
    (a, b) => a.opname.gestartOp - b.opname.gestartOp,
  );
}

