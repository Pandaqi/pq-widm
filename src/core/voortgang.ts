import type { WidmSessieBestand } from "./formaten/sessie";

/**
 * De voortgang van de avond zonder dat er een Spelleider-tool in het pakket
 * zit. De host bewaart per opdracht of hij nog moet, bezig is of klaar is.
 * Zo kan het dashboard altijd starten en stoppen.
 */
export type VoortgangStatus = "teDoen" | "bezig" | "klaar";

export interface VoortgangOpdrachtStand {
  status: VoortgangStatus;
  gestartOp: number | null;
  gestoptOp: number | null;
}

export interface SpeelVoortgang {
  versie: 1;
  /** De opdracht die nu loopt, of null. */
  actief: string | null;
  statussen: Record<string, VoortgangOpdrachtStand>;
}

export const VOORTGANG_SLEUTEL = "voortgang";

function isRecord(waarde: unknown): waarde is Record<string, unknown> {
  return Boolean(waarde) && typeof waarde === "object" && !Array.isArray(waarde);
}

function isGetalOfNull(waarde: unknown): waarde is number | null {
  return (
    waarde === null ||
    (typeof waarde === "number" && Number.isFinite(waarde))
  );
}

function isStand(waarde: unknown): waarde is VoortgangOpdrachtStand {
  if (!isRecord(waarde)) return false;
  return (
    (waarde.status === "teDoen" ||
      waarde.status === "bezig" ||
      waarde.status === "klaar") &&
    isGetalOfNull(waarde.gestartOp) &&
    isGetalOfNull(waarde.gestoptOp)
  );
}

export function maakSpeelVoortgang(): SpeelVoortgang {
  return { versie: 1, actief: null, statussen: {} };
}

export function isSpeelVoortgang(waarde: unknown): waarde is SpeelVoortgang {
  if (!isRecord(waarde)) return false;
  if (waarde.versie !== 1) return false;
  if (waarde.actief !== null && typeof waarde.actief !== "string") return false;
  if (!isRecord(waarde.statussen)) return false;
  return Object.values(waarde.statussen).every(isStand);
}

function legeStand(): VoortgangOpdrachtStand {
  return { status: "teDoen", gestartOp: null, gestoptOp: null };
}

export function voortgangStand(
  voortgang: SpeelVoortgang | null | undefined,
  id: string,
): VoortgangOpdrachtStand {
  return voortgang?.statussen[id] ?? legeStand();
}

/** Start een opdracht en sluit de vorige bezige opdracht als klaar. */
export function startVoortgang(
  voortgang: SpeelVoortgang,
  id: string,
  nu = Date.now(),
): SpeelVoortgang {
  if (voortgang.actief === id) return voortgang;
  const statussen: Record<string, VoortgangOpdrachtStand> = {
    ...voortgang.statussen,
  };
  const vorigeId = voortgang.actief;
  const vorige = vorigeId ? statussen[vorigeId] : undefined;
  if (vorigeId && vorige && vorige.status === "bezig") {
    statussen[vorigeId] = {
      ...vorige,
      status: "klaar",
      gestoptOp: nu,
    };
  }
  statussen[id] = {
    status: "bezig",
    gestartOp: nu,
    gestoptOp: null,
  };
  return { ...voortgang, actief: id, statussen };
}

/** Stopt de opdracht en laat niemand actief achter. */
export function stopVoortgang(
  voortgang: SpeelVoortgang,
  id: string,
  nu = Date.now(),
): SpeelVoortgang {
  const stand = voortgang.statussen[id];
  if (!stand || stand.status !== "bezig") return voortgang;
  return {
    ...voortgang,
    actief: voortgang.actief === id ? null : voortgang.actief,
    statussen: {
      ...voortgang.statussen,
      [id]: { ...stand, status: "klaar", gestoptOp: nu },
    },
  };
}

/** Leest de voortgang uit de sessie. Onbekende of kapotte waarden geven null. */
export function leesSpeelVoortgang(
  sessie: WidmSessieBestand | null | undefined,
): SpeelVoortgang | null {
  const waarde = sessie?.extra[VOORTGANG_SLEUTEL];
  return isSpeelVoortgang(waarde) ? waarde : null;
}

/** Schrijft de voortgang in de sessie en werkt de wijzigingstijd bij. */
export function metSpeelVoortgang(
  sessie: WidmSessieBestand,
  voortgang: SpeelVoortgang,
  nu = new Date().toISOString(),
): WidmSessieBestand {
  return {
    ...sessie,
    bijgewerkt: nu,
    extra: { ...sessie.extra, [VOORTGANG_SLEUTEL]: voortgang },
  };
}
