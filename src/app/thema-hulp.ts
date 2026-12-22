import { THEMA_TOKEN_DEFINITIES } from "../core/formaten/thema";
import { kleurNaarHex } from "../core/thema";

export const SYSTEEMKEUZE = "__systeem";

/** De letter van het standaardthema, als keuze in de thema-editor. */
export const SPEELSE_LETTER = "PQ Recursive, system-ui, sans-serif";

const THEMA_UITLEG = {
  basis: "thema.uitleg.basis",
  widm: "thema.uitleg.widm",
  "trol-ontwaakt": "thema.uitleg.trol-ontwaakt",
} as const;

export type ThemaUitlegSleutel = keyof typeof THEMA_UITLEG;

export const kleurTokens = THEMA_TOKEN_DEFINITIES.filter(
  (definitie) => definitie.type === "kleur",
);
export const fontTokens = THEMA_TOKEN_DEFINITIES.filter(
  (definitie) => definitie.type === "font",
);
export const lengteTokens = THEMA_TOKEN_DEFINITIES.filter(
  (definitie) => definitie.type === "lengte",
);

const THEMA_NAAM: Record<string, string> = {
  basis: "Basis",
  widm: "Klassiek",
  "trol-ontwaakt": "Trol Ontwaakt",
};

/** De naam die een mens herkent. Een eigen thema houdt zijn eigen naam. */
export function themaNaam(id: string): string {
  return THEMA_NAAM[id.toLowerCase()] ?? id;
}

export function uitlegVoor(id: string): string {
  return THEMA_UITLEG[id as ThemaUitlegSleutel] ?? "";
}

export function isSysteemFont(waarde: string): boolean {
  return (
    waarde.includes(",") ||
    /^(system-ui|sans-serif|serif|monospace|cursive|fantasy)$/i.test(
      waarde.trim(),
    )
  );
}

export function kleurWaarde(
  waarden: Record<string, unknown>,
  sleutel: string,
): string {
  return (
    kleurNaarHex(String(waarden[sleutel] ?? "")) ??
    kleurNaarHex("zwart") ??
    ""
  );
}

export function lengteWaarde(
  waarden: Record<string, unknown>,
  sleutel: string,
): string {
  return String(
    Number.parseFloat(String(waarden[sleutel] ?? "0")) || 0,
  );
}

export function zetLengteWaarde(waarde: number): string {
  const veilig = Math.max(0, Number.isFinite(waarde) ? waarde : 0);
  return `${Number(veilig.toFixed(2))}rem`;
}

export function fontWaarde(
  waarden: Record<string, unknown>,
  sleutel: string,
): string {
  const waarde = String(waarden[sleutel] ?? "");
  if (waarde === SPEELSE_LETTER) return waarde;
  return isSysteemFont(waarde) ? SYSTEEMKEUZE : waarde;
}

export function zetFontWaarde(waarde: string): string {
  return waarde === SYSTEEMKEUZE ? "system-ui, sans-serif" : waarde;
}

export function tekstuurWaarde(waarden: Record<string, unknown>): string {
  const waarde = String(waarden.tekstuur ?? "geen");
  return waarde || "geen";
}

export function logoWaarde(waarden: Record<string, unknown>): string {
  const waarde = String(waarden.logo ?? "geen");
  return waarde || "geen";
}
