const SLEUTEL_UIT = "pqwidm:v1:panelen-uit";
const SLEUTEL_AAN = "pqwidm:v1:panelen-aan";

function leesLijst(sleutel: string): Set<string> {
  try {
    const ruw = localStorage.getItem(sleutel);
    if (!ruw) return new Set();
    const waarde: unknown = JSON.parse(ruw);
    if (!Array.isArray(waarde)) return new Set();
    return new Set(
      waarde.filter((item): item is string => typeof item === "string"),
    );
  } catch {
    return new Set();
  }
}

function bewaarLijst(sleutel: string, waarden: Set<string>): void {
  try {
    localStorage.setItem(sleutel, JSON.stringify([...waarden]));
  } catch {
    // Zonder opslag werkt inklappen nog steeds, alleen niet na een reload.
  }
}

/**
 * Bouwt een sleutel die uniek is binnen deze pagina. De paginapad voorkomt
 * botsingen tussen twee pagina's met dezelfde kop. Een tweede paneel met
 * dezelfde basis krijgt een nummer.
 */
export function maakPaneelSleutel(
  pad: string,
  basis: string,
  gebruikt: Set<string>,
): string {
  const schoonPad = pad.replace(/\/+$/, "") || "/";
  const schoneBasis = basis.trim().replace(/\s+/g, " ") || "paneel";
  let sleutel = `${schoonPad}::${schoneBasis}`;
  let nummer = 2;
  while (gebruikt.has(sleutel)) {
    sleutel = `${schoonPad}::${schoneBasis}#${nummer}`;
    nummer += 1;
  }
  gebruikt.add(sleutel);
  return sleutel;
}

/**
 * Vergelijkt een kleine kop met de grote titel. Tekens als `·`, streepjes en
 * dubbele spaties tellen niet mee, zodat `Test · resultaten` en `Test
 * resultaten` als hetzelfde gelden.
 */
export function schoneKoptekst(tekst: string | null | undefined): string {
  return (tekst ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

/** De sleutels die nu op de pagina staan, zodat een nieuw paneel uniek blijft. */
export function huidigePaneelSleutels(): Set<string> {
  const sleutels = new Set<string>();
  if (typeof document === "undefined") return sleutels;
  for (const sectie of document.querySelectorAll<HTMLElement>(
    "section[data-paneel-sleutel]",
  )) {
    const sleutel = sectie.dataset.paneelSleutel;
    if (sleutel) sleutels.add(sleutel);
  }
  return sleutels;
}

/** Leest de bewaarde stand. Een standaard dicht paneel opent pas na een klik. */
export function leesPaneelStand(
  sleutel: string,
  standaardDicht: boolean,
): boolean {
  const uit = leesLijst(SLEUTEL_UIT);
  const aan = leesLijst(SLEUTEL_AAN);
  return uit.has(sleutel) || (standaardDicht && !aan.has(sleutel));
}

/** Bewaart de stand in deze browser. */
export function bewaarPaneelStand(sleutel: string, dicht: boolean): void {
  const uit = leesLijst(SLEUTEL_UIT);
  const aan = leesLijst(SLEUTEL_AAN);
  if (dicht) {
    uit.add(sleutel);
    aan.delete(sleutel);
  } else {
    uit.delete(sleutel);
    aan.add(sleutel);
  }
  bewaarLijst(SLEUTEL_UIT, uit);
  bewaarLijst(SLEUTEL_AAN, aan);
}
