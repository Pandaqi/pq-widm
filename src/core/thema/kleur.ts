/**
 * Kleurhulpen voor de themamotor. Thema's mogen hexkleuren en Nederlandse
 * kleurnamen gebruiken; CSS kent alleen hex, dus alles gaat hier langs.
 */

export const NEDERLANDSE_KLEUREN: Readonly<Record<string, string>> = {
  rood: "#c0392b",
  groen: "#1f7a3f",
  blauw: "#1565c0",
  geel: "#f2c14e",
  wit: "#ffffff",
  zwart: "#111111",
  grijs: "#8a8a8a",
  oranje: "#e67e22",
  paars: "#7b3fa0",
  turquoise: "#1abc9c",
};

export interface Rgb {
  r: number;
  g: number;
  b: number;
}

/** Zet een hexkleur of Nederlandse kleurnaam om naar `#rrggbb`. */
export function kleurNaarHex(waarde: string | number): string | null {
  if (typeof waarde !== "string") return null;
  const schoon = waarde.trim().toLowerCase();
  const naam = NEDERLANDSE_KLEUREN[schoon];
  if (naam) return naam;

  const hex = schoon.replace(/^#/, "");
  if (/^[0-9a-f]{3}$/.test(hex)) {
    return `#${hex
      .split("")
      .map((teken) => teken + teken)
      .join("")}`;
  }
  if (/^[0-9a-f]{6}$/.test(hex)) return `#${hex}`;
  return null;
}

export function hexNaarRgb(waarde: string | number): Rgb | null {
  const hex = kleurNaarHex(waarde);
  if (!hex) return null;
  return {
    r: Number.parseInt(hex.slice(1, 3), 16),
    g: Number.parseInt(hex.slice(3, 5), 16),
    b: Number.parseInt(hex.slice(5, 7), 16),
  };
}

export function rgbNaarHex(rgb: Rgb): string {
  const deel = (waarde: number) =>
    Math.max(0, Math.min(255, Math.round(waarde)))
      .toString(16)
      .padStart(2, "0");
  return `#${deel(rgb.r)}${deel(rgb.g)}${deel(rgb.b)}`;
}

function kanaal(waarde: number): number {
  const deel = waarde / 255;
  return deel <= 0.03928 ? deel / 12.92 : ((deel + 0.055) / 1.055) ** 2.4;
}

/** WCAG-relatieve luminantie, tussen 0 en 1. */
export function relatieveLuminantie(rgb: Rgb): number {
  return (
    0.2126 * kanaal(rgb.r) + 0.7152 * kanaal(rgb.g) + 0.0722 * kanaal(rgb.b)
  );
}

/** Contrastverhouding tussen twee kleuren, of `null` als een kleur ongeldig is. */
export function contrastVerhouding(
  voor: string | number,
  achter: string | number,
): number | null {
  const a = hexNaarRgb(voor);
  const b = hexNaarRgb(achter);
  if (!a || !b) return null;

  const licht = Math.max(relatieveLuminantie(a), relatieveLuminantie(b));
  const donker = Math.min(relatieveLuminantie(a), relatieveLuminantie(b));
  return (licht + 0.05) / (donker + 0.05);
}

/** Bepaalt of een achtergrond donker genoeg is voor het lichte kleurenschema. */
export function isDonker(waarde: string | number): boolean {
  const rgb = hexNaarRgb(waarde);
  if (!rgb) return true;
  return relatieveLuminantie(rgb) < 0.45;
}
