import type { WidmSessieBestand } from "../core/formaten/sessie";
import { parseWidm } from "../core/widm";
import {
  isProductieSessie,
  maakProductieState,
  productieDefinitieVanPakket,
  type ProductieDefinitie,
  type ProductieSessie,
  type ProductieState,
} from "../core/productie";

const PRODUCTIE_SLEUTEL = "productie";

export function productieSessieVanSessie(
  sessie: WidmSessieBestand | null | undefined,
): ProductieSessie | undefined {
  const waarde = sessie?.extra[PRODUCTIE_SLEUTEL];
  return isProductieSessie(waarde) ? waarde : undefined;
}

/** De productiedefinitie uit het pakket van de sessie. */
export function productieDefinitieVanSessie(
  sessie: WidmSessieBestand | null | undefined,
): ProductieDefinitie | undefined {
  if (!sessie) return undefined;
  try {
    const pakket = parseWidm(sessie.pakket.tekst).pakket;
    return productieDefinitieVanPakket(pakket);
  } catch {
    return undefined;
  }
}

function metProductie(
  sessie: WidmSessieBestand,
  productie: ProductieSessie,
): WidmSessieBestand {
  return {
    ...sessie,
    extra: { ...sessie.extra, [PRODUCTIE_SLEUTEL]: productie },
    bijgewerkt: new Date().toISOString(),
  };
}

export function startProductieSessie(
  sessie: WidmSessieBestand,
  definitie: ProductieDefinitie,
  nu = Date.now(),
): WidmSessieBestand {
  if (productieSessieVanSessie(sessie)) return sessie;
  const state = maakProductieState(definitie, {
    sessieId: sessie.id,
    nu,
  });
  return metProductie(sessie, {
    versie: 1,
    toolId: definitie.toolId,
    state,
  });
}

export function bewaarProductieState(
  sessie: WidmSessieBestand,
  state: ProductieState,
): WidmSessieBestand {
  const bestaand = productieSessieVanSessie(sessie);
  if (!bestaand) return sessie;
  return metProductie(sessie, { ...bestaand, state });
}
