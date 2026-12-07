/**
 * Sleutels, koppen en schemawoorden zijn hoofdletterongevoelig en negeren
 * spaties, streepjes en underscores. Zo zijn `AantalSpelers`, `aantal spelers`
 * en `aantal-spelers` hetzelfde veld.
 */
const normaliseerCache = new Map<string, string>();

export function normaliseer(tekst: string): string {
  const bewaard = normaliseerCache.get(tekst);
  if (bewaard !== undefined) return bewaard;
  const resultaat = tekst
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[\s_-]+/g, "");
  if (normaliseerCache.size >= 5_000) normaliseerCache.clear();
  normaliseerCache.set(tekst, resultaat);
  return resultaat;
}

export function zelfde(a: string, b: string): boolean {
  return normaliseer(a) === normaliseer(b);
}

/** Maakt een stabiele, leesbare id van een naam. */
export function maakId(tekst: string): string {
  const basis = tekst
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return basis || "item";
}

export function uniekId(basis: string, bestaand: ReadonlySet<string>): string {
  if (!bestaand.has(basis)) return basis;
  let nummer = 2;
  while (bestaand.has(`${basis}-${nummer}`)) nummer += 1;
  return `${basis}-${nummer}`;
}

/**
 * Splitst `Timer: hoofdklok` in een type en een instantienaam. Alleen de
 * eerste dubbele punt telt; de rest hoort bij de naam.
 */
export function splitsType(tekst: string): {
  type: string;
  naam?: string;
} {
  const positie = tekst.indexOf(":");
  if (positie < 0) return { type: tekst.trim() };
  const type = tekst.slice(0, positie).trim();
  const naam = tekst.slice(positie + 1).trim();
  return naam ? { type, naam } : { type };
}

function afstandTot(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  let vorige = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    const huidige = [i];
    for (let j = 1; j <= b.length; j += 1) {
      const kosten = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1;
      huidige[j] = Math.min(
        (huidige[j - 1] ?? 0) + 1,
        (vorige[j] ?? 0) + 1,
        (vorige[j - 1] ?? 0) + kosten,
      );
    }
    vorige = huidige;
  }
  return vorige[b.length] ?? a.length;
}

/**
 * Geeft de dichtstbijzijnde optie als die dicht genoeg bij de invoer ligt.
 * Gebruikt voor "Bedoelde je …?"-hints.
 */
export function suggereer(
  waarde: string,
  opties: readonly string[],
): string | undefined {
  const doel = normaliseer(waarde);
  if (!doel) return undefined;
  let beste: { optie: string; afstand: number } | undefined;

  for (const optie of opties) {
    const afstand = afstandTot(doel, normaliseer(optie));
    if (!beste || afstand < beste.afstand) beste = { optie, afstand };
  }

  if (!beste) return undefined;
  const grens = Math.max(2, Math.floor(doel.length / 3));
  return beste.afstand <= grens ? beste.optie : undefined;
}
