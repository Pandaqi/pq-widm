import { maakVeiling, type SpellenState } from "../core/spellen";

export function formateerGeld(waarde: number): string {
  return new Intl.NumberFormat("nl-NL", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(waarde);
}

export function nieuweVeilingState(
  stand: SpellenState,
  naam: string,
): SpellenState {
  return maakVeiling(stand, {
    naam,
    kavel: "Joker",
    startbod: 100,
    stap: 50,
    gesloten: false,
  });
}
