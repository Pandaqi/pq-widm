/**
 * De showstand hoort bij de sessie, niet bij een tabblad. Zo komt de
 * presentator na een herlaad terug op dezelfde scène en ziet het projectie-
 * venster meteen het juiste beeld.
 */
import type { WidmSessieBestand } from "../core/formaten/sessie";
import {
  beginShow,
  isSchermenSessie,
  schermenUitPakket,
  type SchermenDefinitie,
  type SchermenSessie,
  type ShowState,
} from "../core/schermen";
import { parseWidm } from "../core/widm";

const SCHERMEN_SLEUTEL = "schermen";

/** Alle schermen uit het pakket dat in de sessie bewaard is. */
export function schermenVanSessie(
  sessie: WidmSessieBestand | null | undefined,
): SchermenDefinitie[] {
  if (!sessie) return [];
  try {
    return schermenUitPakket(parseWidm(sessie.pakket.tekst).pakket);
  } catch {
    return [];
  }
}

export function schermenSessieVanSessie(
  sessie: WidmSessieBestand | null | undefined,
): SchermenSessie | undefined {
  const waarde = sessie?.extra[SCHERMEN_SLEUTEL];
  return isSchermenSessie(waarde) ? waarde : undefined;
}

function metSchermen(
  sessie: WidmSessieBestand,
  schermen: SchermenSessie,
): WidmSessieBestand {
  return {
    ...sessie,
    extra: { ...sessie.extra, [SCHERMEN_SLEUTEL]: schermen },
    bijgewerkt: new Date().toISOString(),
  };
}

export function startSchermenSessie(
  sessie: WidmSessieBestand,
  toolId: string,
): WidmSessieBestand {
  const definitie = schermenVanSessie(sessie).find(
    (schermen) => schermen.toolId === toolId,
  );
  if (!definitie || definitie.scenes.length === 0) return sessie;
  const state = beginShow(definitie, Date.now());
  return metSchermen(sessie, { versie: 1, toolId, state });
}

export function bewaarShowState(
  sessie: WidmSessieBestand,
  state: ShowState,
): WidmSessieBestand {
  const huidig = schermenSessieVanSessie(sessie);
  if (!huidig) return sessie;
  return metSchermen(sessie, { ...huidig, state });
}

export function stopSchermenSessie(
  sessie: WidmSessieBestand,
): WidmSessieBestand {
  const { [SCHERMEN_SLEUTEL]: _schermen, ...rest } = sessie.extra;
  return {
    ...sessie,
    extra: rest,
    bijgewerkt: new Date().toISOString(),
  };
}
