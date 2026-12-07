/**
 * Duur lezen uit een pakket en als klok tonen. Een kaal getal is minuten,
 * zoals de specificatie van M09 afspreekt. Ongeldige invoer geeft null, zodat
 * de aanroeper zelf een standaard kan kiezen.
 */

const EENHEID: Record<string, number> = {
  s: 1000,
  m: 60_000,
  u: 3_600_000,
  h: 3_600_000,
};

export function leesDuur(waarde: unknown): number | null {
  if (typeof waarde === "number") {
    return Number.isFinite(waarde) && waarde >= 0 ? Math.round(waarde) : null;
  }
  if (typeof waarde !== "string") return null;
  const tekst = waarde.trim().toLowerCase();
  if (!tekst) return null;

  const delen = [...tekst.matchAll(/(\d+(?:[.,]\d+)?)\s*([smuh]?)/g)].filter(
    (deel) => deel[0].trim() !== "",
  );
  if (delen.length === 0) return null;
  const zonderRuimte = tekst.replace(/\s+/g, "");
  const gelezen = delen
    .map((deel) => `${deel[1]}${deel[2] ?? ""}`)
    .join("")
    .replace(/h/g, "h");
  if (gelezen !== zonderRuimte) return null;

  let totaal = 0;
  let vorigeEenheid = "m";
  for (const deel of delen) {
    const aantal = Number(deel[1]!.replace(",", "."));
    if (!Number.isFinite(aantal) || aantal < 0) return null;
    const eenheid =
      deel[2] || (delen.length === 1 ? "m" : vorigeEenheid);
    const factor = EENHEID[eenheid];
    if (!factor) return null;
    totaal += aantal * factor;
    vorigeEenheid = eenheid;
  }
  return Math.round(totaal);
}

/** Een korte, leesbare duur voor documentatie en foutmeldingen. */
export function duurTekst(ms: number): string {
  const seconden = Math.max(0, Math.round(ms / 1000));
  if (seconden === 0) return "0s";
  const uren = Math.floor(seconden / 3600);
  const minuten = Math.floor((seconden % 3600) / 60);
  const rest = seconden % 60;
  const delen: string[] = [];
  if (uren > 0) delen.push(`${uren}u`);
  if (minuten > 0) delen.push(`${minuten}m`);
  if (rest > 0) delen.push(`${rest}s`);
  return delen.join(" ");
}

/** De klok op het scherm: MM:SS, of U:MM:SS boven een uur. */
export function klokTekst(ms: number): string {
  const seconden = Math.max(0, Math.floor(ms / 1000));
  const uren = Math.floor(seconden / 3600);
  const minuten = Math.floor((seconden % 3600) / 60);
  const rest = seconden % 60;
  if (uren > 0) {
    return `${uren}:${String(minuten).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
  }
  return `${String(minuten).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
}
