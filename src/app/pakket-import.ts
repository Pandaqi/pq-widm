import { bestandsnaamVoor, type Bestandssoort } from "../core/bestandsnamen";
import type { ToolSchema } from "../core/types";
import type { WidmOpties, WidmPakket, WidmTool } from "../core/widm";
import type { GeladenPakket } from "../core/package-runtime";
import type { PakketRecord } from "./types";

/**
 * Bouwt de extra schema's en kopnamen van een geladen codepakket. De parser
 * kent pakkettools pas nadat `code/main.js` zich heeft geregistreerd.
 */
export function schemasVan(
  geladen?: GeladenPakket,
): Record<string, ToolSchema> {
  if (!geladen) return {};
  const schemas: Record<string, ToolSchema> = {};
  for (const id of geladen.toolIds) schemas[id] = geladen.schemaFor(id);
  return schemas;
}

export function bouwPakketOpties(geladen?: GeladenPakket): WidmOpties {
  if (!geladen) return {};
  const toolNamen: Record<string, string> = {};
  for (const id of geladen.toolIds) toolNamen[id] = geladen.metaFor(id).naam;
  return { schemas: schemasVan(geladen), toolNamen };
}

/** Downloadt bytes als bestand. */
/** Downloadt een blob, bijvoorbeeld een opname of een snapshot. */
export function downloadBlob(blob: Blob, bestandsnaam: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = bestandsnaam;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadBytes(
  bytes: Uint8Array,
  bestandsnaam: string,
  type = "application/octet-stream",
): void {
  const kopie = new Uint8Array(bytes.byteLength);
  kopie.set(bytes);
  const blob = new Blob([kopie.buffer], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = bestandsnaam;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Downloadt tekst als bestand en geeft de gebruikte bestandsnaam terug. */
export function downloadTekst(
  tekst: string,
  naam: string,
  soort: Bestandssoort = "tekst",
): string {
  const bestandsnaam = bestandsnaamVoor(naam, soort);
  const blob = new Blob([tekst], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = bestandsnaam;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return bestandsnaam;
}

/** Zoekt het blok van een pakkettool in het geparseerde pakket. */
export function vindTool(
  record: PakketRecord,
  toolId: string,
): WidmTool | undefined {
  for (const opdracht of record.pakket.opdrachten) {
    for (const tool of opdracht.tools) {
      if (tool.type === toolId) return tool;
    }
  }
  return undefined;
}

/**
 * Zoekt de waarden van een pakkettool in het geparseerde pakket. De registry
 * kent de tool op zijn id; het pakket noemt hem in de kop.
 */
export function vindToolWaarden(
  record: PakketRecord,
  toolId: string,
): Record<string, unknown> {
  return vindTool(record, toolId)?.waarden ?? {};
}

export function telTools(pakket: WidmPakket): number {
  return pakket.opdrachten.reduce(
    (totaal, opdracht) => totaal + opdracht.tools.length,
    0,
  );
}

export function telRecords(pakket: WidmPakket): number {
  return pakket.opdrachten.reduce(
    (totaal, opdracht) =>
      totaal +
      opdracht.tools.reduce(
        (binnen, tool) => binnen + tool.records.length,
        0,
      ),
    0,
  );
}

export function maakInstallatieId(): string {
  const random =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  return `demo-${random.toLowerCase().replace(/[^a-z0-9-]/g, "-")}`;
}
