import {
  THEMA_TOKEN_DEFINITIES,
  type WidmThemaBestand,
} from "../formaten/thema";
import { kleurNaarHex } from "./kleur";

/**
 * Vertaalt thematokens naar CSS-variabelen. Dit is de enige plek waar een
 * tokennaam aan een CSS-naam wordt gekoppeld; views gebruiken alleen
 * `var(--thema-…)` en nooit een eigen kleur of fontnaam.
 */

export const TEKSTUUR_MODUS: Readonly<Record<string, string>> = {
  bedekken: "normal",
  vermenigvuldigen: "multiply",
  scherm: "screen",
  "zacht-licht": "soft-light",
};

export const SCHADUW: Readonly<Record<string, string>> = {
  geen: "none",
  klein: "0 1px 2px rgb(0 0 0 / 0.35)",
  midden: "0 6px 18px rgb(0 0 0 / 0.4)",
  groot: "0 18px 48px rgb(0 0 0 / 0.5)",
};

const SYSTEEMSTACKS = new Set([
  "system-ui",
  "sans-serif",
  "serif",
  "monospace",
  "cursive",
  "fantasy",
]);

/** Maakt van een fonttoken een bruikbare CSS-fontstack. */
export function fontStack(waarde: string): string {
  const schoon = waarde.trim();
  if (!schoon) return "system-ui, sans-serif";
  if (schoon.includes(",")) return schoon;
  if (SYSTEEMSTACKS.has(schoon.toLowerCase())) return schoon;
  return `"${schoon.replace(/["\\]/g, "")}", system-ui, sans-serif`;
}

/** De CSS-variabelenaam van een token, bijvoorbeeld `--thema-font-kop`. */
export function variabeleNaam(sleutel: string): string {
  return `--thema-${sleutel}`;
}

export function themaVariabelen(
  thema: WidmThemaBestand,
): Record<string, string> {
  const variabelen: Record<string, string> = {};

  for (const definitie of THEMA_TOKEN_DEFINITIES) {
    const waarde = thema.waarden[definitie.sleutel] ?? definitie.standaard;

    switch (definitie.type) {
      case "kleur":
        variabelen[variabeleNaam(definitie.sleutel)] =
          kleurNaarHex(waarde) ?? String(waarde);
        break;
      case "lengte":
        variabelen[variabeleNaam(definitie.sleutel)] = String(waarde);
        break;
      case "font":
        variabelen[variabeleNaam(definitie.sleutel)] = fontStack(String(waarde));
        break;
      case "keuze":
        if (definitie.sleutel === "schaduw") {
          variabelen["--thema-schaduw"] = SCHADUW[String(waarde)] ?? SCHADUW.klein!;
        } else if (definitie.sleutel === "tekstuur-modus") {
          variabelen["--thema-tekstuur-modus"] =
            TEKSTUUR_MODUS[String(waarde)] ?? "normal";
        }
        break;
      case "getal":
        if (definitie.sleutel === "tekstuur-dekking") {
          variabelen["--thema-tekstuur-dekking"] = String(waarde);
        }
        break;
      default:
        break;
    }
  }

  // Afgeleide tinten. Ze komen uit tokens, dus een thema hoeft ze niet te
  // benoemen en een aanpassing werkt meteen door.
  variabelen["--thema-accent-zacht"] =
    "color-mix(in srgb, var(--thema-accent) 18%, var(--thema-paneel))";
  variabelen["--thema-paneel-zacht"] =
    "color-mix(in srgb, var(--thema-paneel-2) 55%, var(--thema-paneel))";
  variabelen["--thema-sluier"] =
    "color-mix(in srgb, var(--thema-achtergrond) 82%, transparent)";
  variabelen["--thema-tekstuur-afbeelding"] = "none";
  variabelen["--thema-logo-afbeelding"] = "none";

  return variabelen;
}

/** Zet variabelen om naar één inline `style`-waarde. */
export function stijlVan(variabelen: Readonly<Record<string, string>>): string {
  return Object.entries(variabelen)
    .map(([naam, waarde]) => `${naam}:${waarde}`)
    .join(";");
}
