import type { WidmSessieBestand } from "../core/formaten/sessie";
import {
  leesProductieState,
  type ProductieState,
} from "../core/productie";
import { productieSessieVanSessie } from "./productie-sessie";
import { standaardOpslag } from "./opslag-lagen";

/** Leest de productiestand uit de sessie, met de losse opslag als terugval. */
export function laadProductieStand(
  basis: ProductieState,
  sessie: WidmSessieBestand | undefined,
  sleutel: string,
): ProductieState {
  try {
    const sessieStand = productieSessieVanSessie(sessie);
    if (sessieStand) return leesProductieState(basis, sessieStand.state);
    const ruw = standaardOpslag().lees(sleutel);
    if (ruw) return leesProductieState(basis, JSON.parse(ruw));
  } catch {
    // Een kapotte stand valt terug op de basis.
  }
  return basis;
}
