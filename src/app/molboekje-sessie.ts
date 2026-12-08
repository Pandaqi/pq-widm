import type { WidmSessieBestand } from "../core/formaten/sessie";
import {
  exporteerMolboekje,
  finaleSamenvatting,
  maakMolboekjeState,
  mijnBoekje,
  molboekjeDefinitieVanWaarden,
  noteerVerdachte,
  type MolboekjeDefinitie,
  type MolboekjeFinale,
  type MolboekjeNotitie,
  type MolboekjeState,
} from "../core/molboekje";
import { isMolboekjeState } from "../core/molboekje/types";
import { parseWidm } from "../core/widm";
import { leesOpdrachtSessie, startOpdrachtSessie } from "./opdrachten-sessie";

const SLOT = "molboekje";

export function molboekjeDefinitieVanSessie(
  sessie: WidmSessieBestand | null | undefined,
): MolboekjeDefinitie | undefined {
  if (!sessie) return undefined;
  try {
    const pakket = parseWidm(sessie.pakket.tekst).pakket;
    for (const opdracht of pakket.opdrachten) {
      for (const tool of opdracht.tools) {
        if (tool.type !== "molboekje") continue;
        return molboekjeDefinitieVanWaarden(tool.waarden, tool.records, {
          toolId: tool.id,
          naam: tool.naam,
          spelers: sessie.spelers.map((speler) => speler.naam),
        });
      }
    }
  } catch {
    return undefined;
  }
  return undefined;
}

export function molboekjeSessieVanSessie(
  sessie: WidmSessieBestand | null | undefined,
): { versie: 1; toolId: string; state: MolboekjeState } | undefined {
  return leesOpdrachtSessie(sessie, SLOT, isMolboekjeState);
}

export function startMolboekjeSessie(
  sessie: WidmSessieBestand,
  definitie: MolboekjeDefinitie,
  nu = Date.now(),
): WidmSessieBestand {
  if (molboekjeSessieVanSessie(sessie)) return sessie;
  const state = maakMolboekjeState(
    definitie,
    sessie.spelers.map((speler) => speler.naam),
    nu,
  );
  return startOpdrachtSessie(sessie, SLOT, definitie.toolId, state);
}

export function bewaarMolboekjeState(
  sessie: WidmSessieBestand,
  state: MolboekjeState,
): WidmSessieBestand {
  const bestaand = molboekjeSessieVanSessie(sessie);
  return startOpdrachtSessie(
    sessie,
    SLOT,
    bestaand?.toolId ?? state.toolId,
    state,
  );
}

export interface MolboekjeUpdate {
  sessie: WidmSessieBestand;
  ok: boolean;
  bericht?: string;
}

export function noteerMolboekjeSessie(
  sessie: WidmSessieBestand,
  definitie: MolboekjeDefinitie,
  speler: string,
  verdachte: string,
  ronde: number,
  reden: string,
  nu = Date.now(),
): MolboekjeUpdate {
  const bestaand = molboekjeSessieVanSessie(sessie);
  const state =
    bestaand?.state ??
    maakMolboekjeState(
      definitie,
      sessie.spelers.map((item) => item.naam),
      nu,
    );
  const uitkomst = noteerVerdachte(
    state,
    definitie,
    speler,
    verdachte,
    ronde,
    reden,
    nu,
  );
  if (!uitkomst.ok) {
    return {
      sessie,
      ok: false,
      ...(uitkomst.bericht ? { bericht: uitkomst.bericht } : {}),
    };
  }
  return {
    sessie: bestaand
      ? bewaarMolboekjeState(sessie, uitkomst.state)
      : startOpdrachtSessie(sessie, SLOT, definitie.toolId, uitkomst.state),
    ok: true,
  };
}

/** Alleen het eigen boekje. De host gebruikt nooit deze functie voor een ander. */
export function mijnMolboekjeSessie(
  sessie: WidmSessieBestand,
  speler: string,
): MolboekjeNotitie[] {
  const state = molboekjeSessieVanSessie(sessie)?.state;
  return state ? mijnBoekje(state, speler) : [];
}

export function finaleVanSessie(
  sessie: WidmSessieBestand,
): MolboekjeFinale | undefined {
  const state = molboekjeSessieVanSessie(sessie)?.state;
  return state ? finaleSamenvatting(state) : undefined;
}

export function exporteerMolboekjeSessie(
  sessie: WidmSessieBestand,
  speler: string,
): string {
  const state = molboekjeSessieVanSessie(sessie)?.state;
  return state ? exporteerMolboekje(state, speler) : "";
}
