import { normaliseer } from "../core/widm/normaliseer";
import {
  HOOFDKWARTIER_SLEUTEL,
  actieveMap,
  hoofdkwartierenVanSessie,
} from "./hoofdkwartier-sessie-lezen";
import type { WidmSessieBestand } from "../core/formaten/sessie";
import type {
  HoofdkwartierDefinitie,
  HoofdkwartierSessie,
} from "../core/hoofdkwartier";

export function metSessie(
  sessie: WidmSessieBestand,
  map: Record<string, HoofdkwartierSessie>,
): WidmSessieBestand {
  return {
    ...sessie,
    extra: { ...sessie.extra, [HOOFDKWARTIER_SLEUTEL]: map },
    bijgewerkt: new Date().toISOString(),
  };
}

export function logRegel(
  sessie: WidmSessieBestand,
  regel: string,
): WidmSessieBestand {
  return {
    ...sessie,
    log: [...sessie.log, { tijd: new Date().toISOString(), regel }],
  };
}

export function definitieVoor(
  sessie: WidmSessieBestand,
  toolId: string,
): HoofdkwartierDefinitie | undefined {
  return hoofdkwartierenVanSessie(sessie).find((def) => def.toolId === toolId);
}

export function canoniekeNaam(
  sessie: WidmSessieBestand,
  naam: string,
): string {
  const schoon = naam.trim();
  if (!schoon) return "";
  return (
    sessie.spelers.find(
      (speler) => normaliseer(speler.naam) === normaliseer(schoon),
    )?.naam ?? schoon
  );
}

export function pasToe(
  sessie: WidmSessieBestand,
  toolId: string,
  wijzig: (item: HoofdkwartierSessie) => HoofdkwartierSessie | null,
): { sessie: WidmSessieBestand; volgende: HoofdkwartierSessie | null } {
  const map = actieveMap(sessie);
  const huidig = map[toolId];
  if (!huidig) return { sessie, volgende: null };
  const volgende = wijzig(huidig);
  if (!volgende) return { sessie, volgende: null };
  if (volgende === huidig) return { sessie, volgende: huidig };
  return {
    sessie: metSessie(sessie, { ...map, [toolId]: volgende }),
    volgende,
  };
}

