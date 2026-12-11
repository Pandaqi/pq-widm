import {
  OPDRACHT_VELDEN,
  PAKKET_VELDEN,
  SPELER_VELDEN,
  FORMAAT_TOOLS,
} from "../schemas";
import type { VeldDef } from "../../types";
import { veldTekst, type VormOpties } from "./basis";
import { TOOL_BESCHRIJVINGEN, TOOL_VOORBEELDEN } from "./tool-teksten";

export interface ReferentieVeld {
  sleutel: string;
  label: string;
  type: string;
  verplicht: boolean;
  standaard?: string;
  waarden?: readonly string[];
  help?: string;
  min?: number;
  max?: number;
}

export interface ReferentieRecord {
  soort: string;
  label: string;
  velden: ReferentieVeld[];
}

export interface ReferentieTool {
  id: string;
  naam: string;
  beschrijving: string;
  velden: ReferentieVeld[];
  records: ReferentieRecord[];
  voorbeeld: string;
}

export interface Referentie {
  pakket: ReferentieVeld[];
  speler: ReferentieVeld[];
  opdracht: ReferentieVeld[];
  tools: ReferentieTool[];
}

function canoniekLabel(label: string): string {
  return label
    .trim()
    .split(/\s+/)
    .map((deel, index) =>
      index === 0 ? deel : deel.charAt(0).toUpperCase() + deel.slice(1),
    )
    .join("");
}

export function veldReferentie(
  velden: Record<string, VeldDef>,
): ReferentieVeld[] {
  return Object.entries(velden).map(([sleutel, veld]) => ({
    sleutel: canoniekLabel(veld.label) || sleutel,
    label: veld.label,
    type: veld.type,
    verplicht: veld.verplicht === true,
    ...(veld.default !== undefined
      ? { standaard: veldTekst(veld, veld.default) }
      : {}),
    ...(veld.waarden ? { waarden: veld.waarden } : {}),
    ...(veld.help ? { help: veld.help } : {}),
    ...(veld.min !== undefined ? { min: veld.min } : {}),
    ...(veld.max !== undefined ? { max: veld.max } : {}),
  }));
}


export function maakReferentie(opties: VormOpties = {}): Referentie {
  const tools: ReferentieTool[] = FORMAAT_TOOLS.map((tool) => ({
    id: tool.id,
    naam: tool.naam,
    beschrijving: TOOL_BESCHRIJVINGEN[tool.id] ?? "",
    velden: veldReferentie(tool.schema.sleutels),
    records: Object.entries(tool.schema.records).map(([soort, record]) => ({
      soort,
      label: record.label,
      velden: veldReferentie(record.velden),
    })),
    voorbeeld: TOOL_VOORBEELDEN[tool.id] ?? "",
  }));

  for (const [id, schema] of Object.entries(opties.schemas ?? {})) {
    if (tools.some((tool) => tool.id === id)) continue;
    tools.push({
      id,
      naam: opties.toolNamen?.[id] ?? id,
      beschrijving: "Een tool uit een geladen pakket.",
      velden: veldReferentie(schema.sleutels),
      records: Object.entries(schema.records).map(([soort, record]) => ({
        soort,
        label: record.label,
        velden: veldReferentie(record.velden),
      })),
      voorbeeld: "",
    });
  }

  return {
    pakket: veldReferentie(PAKKET_VELDEN),
    speler: veldReferentie(SPELER_VELDEN),
    opdracht: veldReferentie(OPDRACHT_VELDEN),
    tools,
  };
}

function cel(tekst: string): string {
  return tekst.replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
}

function veldTabel(velden: ReferentieVeld[]): string {
  const regels = [
    "| Sleutel | Type | Verplicht | Standaard | Waarden |",
    "|---------|------|-----------|-----------|---------|",
  ];
  for (const veld of velden) {
    const waarden = veld.waarden?.join(", ") ?? "";
    regels.push(
      `| \`${veld.sleutel}\` | ${veld.type} | ${veld.verplicht ? "ja" : "nee"} | ${
        veld.standaard ? cel(veld.standaard) : "geen"
      } | ${cel(waarden) || "geen"} |`,
    );
  }
  return regels.join("\n");
}

/**
 * De volledige toolreferentie als Markdown. De editor en de documentsite
 * gebruiken dezelfde bron, zodat een veld nooit op twee plekken anders staat.
 */
export function schrijfReferentieMarkdown(): string {
  const referentie = maakReferentie();
  const blokken: string[] = [
    "# Toolreferentie",
    "",
    "Je wilt weten welke sleutels een tool heeft. Deze pagina wordt uit dezelfde",
    "beschrijving gemaakt als de controle in de editor. Ze kan dus niet iets",
    "anders zeggen dan de app zelf.",
    "",
    "Je hoeft deze pagina niet van begin tot eind te lezen. Zoek de tool die je",
    "gebruikt en kijk in de tabel. Een voorbeeld staat eronder.",
    "",
    "## Zo lees je de tabellen",
    "",
    "- **Sleutel** is de naam die je in je tekst schrijft.",
    "- **Type** zegt wat je invult: tekst, een getal, een duur, ja/nee, een",
    "  keuze, een lijst, een kleur of een verwijzing.",
    "- **Verplicht** betekent dat de tool niet zonder die waarde werkt.",
    "- **Standaard** is wat de app gebruikt als je niets invult.",
    "- **Waarden** zijn de toegestane keuzes bij een keuzeveld.",
    "",
    "## Pakket, speler en opdracht",
    "",
    "### `# Pakket`",
    "",
    veldTabel(referentie.pakket),
    "",
    "### Speler",
    "",
    veldTabel(referentie.speler),
    "",
    "### Opdracht",
    "",
    veldTabel(referentie.opdracht),
    "",
    "## Tools",
    "",
  ];

  for (const tool of referentie.tools) {
    blokken.push(`### ${tool.naam}`, "");
    if (tool.beschrijving) blokken.push(tool.beschrijving, "");
    blokken.push(veldTabel(tool.velden), "");
    for (const record of tool.records) {
      blokken.push(`#### Eigenschap: ${record.label}`, "");
      blokken.push(veldTabel(record.velden), "");
    }
    if (tool.voorbeeld) {
      blokken.push("Voorbeeld:", "", "```text", tool.voorbeeld, "```", "");
    }
    blokken.push(
      "Werkt iets niet? Kijk naar de melding in de editor. De naam van de",
      "melding staat in de [formaatreferentie](/formaten/widm).",
      "",
    );
  }

  blokken.push(
    "## Voor ontwikkelaars",
    "",
    "Deze pagina wordt gegenereerd uit `src/core/widm/schemas.ts`. Dezelfde",
    "schema's sturen de parser, de serializer, de vormstand en de naslag in de",
    "editor. `bun run docs:referentie` schrijft het bestand opnieuw.",
    "",
  );

  return blokken.join("\n");
}
