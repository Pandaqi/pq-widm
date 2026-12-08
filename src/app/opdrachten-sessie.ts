import type { WidmSessieBestand } from "../core/formaten/sessie";

export interface OpdrachtSessie<T> {
  versie: 1;
  toolId: string;
  state: T;
}

const SLEUTEL = "opdrachten";

function isRecord(waarde: unknown): waarde is Record<string, unknown> {
  return Boolean(waarde) && typeof waarde === "object" && !Array.isArray(waarde);
}

function metOpdrachten(
  sessie: WidmSessieBestand,
  slot: string,
  waarde: OpdrachtSessie<unknown>,
): WidmSessieBestand {
  const opdrachten = isRecord(sessie.extra[SLEUTEL])
    ? sessie.extra[SLEUTEL]
    : {};
  return {
    ...sessie,
    extra: {
      ...sessie.extra,
      [SLEUTEL]: { ...opdrachten, [slot]: waarde },
    },
    bijgewerkt: new Date().toISOString(),
  };
}

export function startOpdrachtSessie<T>(
  sessie: WidmSessieBestand,
  slot: string,
  toolId: string,
  state: T,
): WidmSessieBestand {
  return metOpdrachten(sessie, slot, { versie: 1, toolId, state });
}

export function bewaarOpdrachtState<T>(
  sessie: WidmSessieBestand,
  slot: string,
  toolId: string,
  state: T,
): WidmSessieBestand {
  return metOpdrachten(sessie, slot, { versie: 1, toolId, state });
}

export function leesOpdrachtSessie<T>(
  sessie: WidmSessieBestand | null | undefined,
  slot: string,
  isState: (waarde: unknown) => waarde is T,
): OpdrachtSessie<T> | undefined {
  if (!sessie) return undefined;
  const opdrachten = sessie.extra[SLEUTEL];
  if (!isRecord(opdrachten)) return undefined;
  const waarde = opdrachten[slot];
  if (!isRecord(waarde)) return undefined;
  if (waarde.versie !== 1 || typeof waarde.toolId !== "string") {
    return undefined;
  }
  if (!isState(waarde.state)) return undefined;
  return { versie: 1, toolId: waarde.toolId, state: waarde.state };
}
