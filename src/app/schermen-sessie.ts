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
    const schermen = schermenUitPakket(parseWidm(sessie.pakket.tekst).pakket);
    const beelden = schermenSessieVanSessie(sessie)?.beelden;
    if (!beelden) return schermen;
    return schermen.map((item) => ({
      ...item,
      scenes: item.scenes.map((scène) =>
        scène.beeld && beelden[scène.beeld]
          ? { ...scène, beeld: beelden[scène.beeld] }
          : scène,
      ),
    }));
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
  beeldUrls: Readonly<Record<string, string>> = {},
): WidmSessieBestand {
  const gevonden = schermenVanSessie(sessie).find(
    (schermen) => schermen.toolId === toolId,
  );
  if (!gevonden || gevonden.scenes.length === 0) return sessie;
  // Een beeld uit het pakket gaat als opgelost adres mee de projectie in.
  const definitie = {
    ...gevonden,
    scenes: gevonden.scenes.map((scène) =>
      scène.beeld && beeldUrls[scène.beeld]
        ? { ...scène, beeld: beeldUrls[scène.beeld] }
        : scène,
    ),
  };
  const state = beginShow(definitie, Date.now());
  const beelden = Object.fromEntries(
    Object.entries(beeldUrls).filter(([, url]) => Boolean(url)),
  );
  return metSchermen(sessie, {
    versie: 1,
    toolId,
    state,
    ...(Object.keys(beelden).length > 0 ? { beelden } : {}),
  });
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
