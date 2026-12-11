import type { VeldDef } from "../core/types";
import { docsVoorPakketVeld } from "./docs-links";

export const DOCS_PAKKET = docsVoorPakketVeld("pakket");
export const DOCS_SPELER = docsVoorPakketVeld("speler");
export const DOCS_OPDRACHT = docsVoorPakketVeld("opdracht");
export const DOCS_TOOL = docsVoorPakketVeld("tool");
export const DOCS_EIGENSCHAP = docsVoorPakketVeld("eigenschap");

export const NAAM_VELD: VeldDef = {
  type: "tekst",
  label: "Naam",
  verplicht: true,
};

export function veldDefinitie(
  definities: Record<string, VeldDef>,
  sleutel: string,
): VeldDef {
  const gevonden = definities[sleutel];
  if (!gevonden) throw new Error(`Onbekend veld: ${sleutel}`);
  return gevonden;
}
