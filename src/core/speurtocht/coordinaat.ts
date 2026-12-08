/** Coördinaten en afstanden voor de speurtocht. Puur en zonder browser. */

export interface Coordinaat {
  lat: number;
  lon: number;
}

function leesGetal(tekst: string): number | undefined {
  const waarde = Number(tekst.trim().replace(",", "."));
  return Number.isFinite(waarde) ? waarde : undefined;
}

/**
 * Leest `52.0907, 5.1214`. Een komma als decimaalteken en een puntkomma als
 * scheiding mogen ook, zodat een Nederlandse invoer niet stilletjes faalt.
 */
export function parseCoordinaat(tekst: string): Coordinaat | undefined {
  if (typeof tekst !== "string") return undefined;
  const match = tekst
    .trim()
    .match(/(-?\d+(?:[.,]\d+)?)\D+(-?\d+(?:[.,]\d+)?)/);
  if (!match) return undefined;
  const lat = leesGetal(match[1]!);
  const lon = leesGetal(match[2]!);
  if (lat === undefined || lon === undefined) return undefined;
  if (lat < -90 || lat > 90 || lon < -180 || lon > 180) return undefined;
  return { lat, lon };
}

/** De afstand in hele meters volgens de haversine-formule. */
export function afstandMeters(a: Coordinaat, b: Coordinaat): number {
  const straal = 6_371_000;
  const naarRad = (graden: number) => (graden * Math.PI) / 180;
  const dLat = naarRad(b.lat - a.lat);
  const dLon = naarRad(b.lon - a.lon);
  const lat1 = naarRad(a.lat);
  const lat2 = naarRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return Math.round(2 * straal * Math.asin(Math.min(1, Math.sqrt(h))));
}

/** Een leesbare coördinaat voor de UI en de export. */
export function coordinaatTekst(punt: Coordinaat): string {
  return `${punt.lat.toFixed(5)}, ${punt.lon.toFixed(5)}`;
}
