/**
 * De groepen horen bij de sessie. De host bewaart per groep een eigen kanaal
 * en een eigen stand. Een tweede apparaat leest dezelfde sessie en ziet
 * dezelfde indeling.
 */
import type { WidmSessieBestand } from "../core/formaten/sessie";
import {
  isGroepenSessie,
  maakGroepenState,
  type GroepenSessie,
  type GroepenState,
} from "../core/groepen";

const GROEPEN_SLEUTEL = "groepen";

export function groepenSessieVanSessie(
  sessie: WidmSessieBestand | null | undefined,
): GroepenSessie | undefined {
  const waarde = sessie?.extra[GROEPEN_SLEUTEL];
  return isGroepenSessie(waarde) ? waarde : undefined;
}

export function groepenStateVanSessie(
  sessie: WidmSessieBestand | null | undefined,
): GroepenState | undefined {
  return groepenSessieVanSessie(sessie)?.state;
}

function metGroepen(
  sessie: WidmSessieBestand,
  groepen: GroepenSessie,
  regel?: string,
): WidmSessieBestand {
  return {
    ...sessie,
    extra: { ...sessie.extra, [GROEPEN_SLEUTEL]: groepen },
    bijgewerkt: new Date().toISOString(),
    log: regel
      ? [...sessie.log, { tijd: new Date().toISOString(), regel }]
      : sessie.log,
  };
}

/**
 * Maakt de groepen aan met een kanaal per groep. De kamercode van de sessie is
 * de basis, zodat een kanaal op elk apparaat hetzelfde is.
 */
export function startGroepenSessie(
  sessie: WidmSessieBestand,
  aantal: number,
  nu = Date.now(),
): WidmSessieBestand {
  if (groepenSessieVanSessie(sessie)) return sessie;
  const basis = sessie.kamer ?? "pq-widm";
  const state = maakGroepenState(aantal, basis, nu);
  if (state.groepen.length === 0) return sessie;
  return metGroepen(
    sessie,
    { versie: 1, state },
    `Groepen gestart: ${state.groepen.length} groepen met een eigen kanaalnaam.`,
  );
}

/** Bewaart een gewijzigde stand en schrijft optioneel een logregel. */
export function bewaarGroepenState(
  sessie: WidmSessieBestand,
  state: GroepenState,
  regel?: string,
): WidmSessieBestand {
  const bestaand = groepenSessieVanSessie(sessie);
  if (!bestaand) return sessie;
  if (bestaand.state === state) return sessie;
  return metGroepen(sessie, { ...bestaand, state }, regel);
}

/** De kanalen van alle groepen, voor de koppeling en de projectie. */
export function groepenKanalen(
  sessie: WidmSessieBestand | null | undefined,
): Array<{ id: string; naam: string; kanaal: string }> {
  const state = groepenStateVanSessie(sessie);
  if (!state) return [];
  return state.groepen.map((groep) => ({
    id: groep.id,
    naam: groep.naam,
    kanaal: groep.kanaal,
  }));
}
