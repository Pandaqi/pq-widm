import { parseWidm, type WidmOpties } from "../core/widm";
import { laadPakket, type GeladenPakket } from "../core/package-runtime";
import type { ToolSchema } from "../core/types";
import { leesPakketBestanden } from "./pakket-assets";
import { bouwPakketOpties } from "./pakket-import";
import { maakBrowserOpslag } from "./opslag";
import { standaardOpslag } from "./opslag-lagen";
import type { PakketRecord } from "./types";

const SLEUTEL = "pqwidm:pakketten";

export interface BewaardPakket {
  id: string;
  naam: string;
  bestand: string;
  tekst: string;
  code?: string;
  /** De code is bij de import vertrouwd en mag na een herlaad opnieuw laden. */
  vertrouwd?: boolean;
  bron?: "meegeleverd" | "import" | "concept";
  galerijId?: string;
  taal?: string;
  groep?: string;
  themaVoorstel?: { id: string; naam: string };
  beeldWaarschuwing?: string;
  bestandPaden: string[];
  schemas?: Record<string, ToolSchema>;
  toolNamen?: Record<string, string>;
}

function optiesVan(record: PakketRecord): {
  schemas?: Record<string, ToolSchema>;
  toolNamen?: Record<string, string>;
} {
  if (!record.geladen) return {};
  const schemas: Record<string, ToolSchema> = {};
  const toolNamen: Record<string, string> = {};
  for (const id of record.geladen.toolIds) {
    schemas[id] = record.geladen.schemaFor(id);
    toolNamen[id] = record.geladen.metaFor(id).naam;
  }
  return { schemas, toolNamen };
}

/** Bewaart wat na een herlaad nodig is. De bytes staan in IndexedDB. */
export function bewaarPakketten(pakketten: readonly PakketRecord[]): boolean {
  return standaardOpslag().schrijf(SLEUTEL, JSON.stringify(naarBewaard(pakketten)));
}

/** De bewaarde velden van elk pakket. Puur, zodat een test ze kan controleren. */
export function naarBewaard(
  pakketten: readonly PakketRecord[],
): BewaardPakket[] {
  return pakketten.map((record) => {
    const opties = optiesVan(record);
    return {
      id: record.id,
      naam: record.naam,
      bestand: record.bestand,
      tekst: record.tekst,
      ...(record.code !== undefined ? { code: record.code } : {}),
      vertrouwd: Boolean(record.geladen),
      ...(record.bron ? { bron: record.bron } : {}),
      ...(record.galerijId ? { galerijId: record.galerijId } : {}),
      ...(record.taal ? { taal: record.taal } : {}),
      ...(record.groep ? { groep: record.groep } : {}),
      ...(record.themaVoorstel
        ? { themaVoorstel: record.themaVoorstel }
        : {}),
      ...(record.beeldWaarschuwing
        ? { beeldWaarschuwing: record.beeldWaarschuwing }
        : {}),
      bestandPaden: Object.keys(record.bestanden ?? {}).filter(
        (pad) => pad !== "pakket.widm" && pad !== "code/main.js",
      ),
      ...(opties.schemas ? { schemas: opties.schemas } : {}),
      ...(opties.toolNamen ? { toolNamen: opties.toolNamen } : {}),
    };
  });
}

/** Zet bewaarde velden terug naar een pakketrecord. */
export function vanBewaard(
  item: BewaardPakket,
  pakket: PakketRecord["pakket"],
  diagnoses: PakketRecord["diagnoses"],
  extra: {
    geladen?: GeladenPakket;
    bestanden?: Record<string, Uint8Array>;
  } = {},
): PakketRecord {
  return {
    id: item.id,
    naam: item.naam,
    bestand: item.bestand,
    tekst: item.tekst,
    pakket,
    diagnoses,
    ...(item.code !== undefined ? { code: item.code } : {}),
    ...(extra.geladen ? { geladen: extra.geladen } : {}),
    ...(extra.bestanden && Object.keys(extra.bestanden).length > 0
      ? { bestanden: extra.bestanden }
      : {}),
    ...(item.themaVoorstel ? { themaVoorstel: item.themaVoorstel } : {}),
    ...(item.beeldWaarschuwing
      ? { beeldWaarschuwing: item.beeldWaarschuwing }
      : {}),
    ...(item.bron ? { bron: item.bron } : {}),
    ...(item.galerijId ? { galerijId: item.galerijId } : {}),
    ...(item.taal ? { taal: item.taal } : {}),
    ...(item.groep ? { groep: item.groep } : {}),
  };
}

function leesBewaard(): BewaardPakket[] {
  const ruw = standaardOpslag().lees(SLEUTEL);
  if (!ruw) return [];
  try {
    const data: unknown = JSON.parse(ruw);
    if (!Array.isArray(data)) return [];
    return data.filter(
      (item): item is BewaardPakket =>
        Boolean(item) &&
        typeof item === "object" &&
        typeof (item as BewaardPakket).id === "string" &&
        typeof (item as BewaardPakket).tekst === "string" &&
        Array.isArray((item as BewaardPakket).bestandPaden),
    );
  } catch {
    return [];
  }
}

/** Laadt code die de gebruiker bij de import al heeft vertrouwd. */
function laadBewaardCode(item: BewaardPakket): GeladenPakket | undefined {
  if (!item.code || !item.vertrouwd) return undefined;
  try {
    return laadPakket({
      packageId: item.id,
      packageName: item.naam,
      bestand: item.bestand,
      code: item.code,
      trusted: true,
      root: document.createElement("div"),
      opslag: maakBrowserOpslag(),
      ui: { melding: () => {}, bevestig: async () => true },
    });
  } catch {
    // Kapotte of gewijzigde code laat het pakket zonder eigen tools staan.
    return undefined;
  }
}

/** Leest de bewaarde pakketten en haalt de bestanden uit IndexedDB. */
export async function leesPakketten(): Promise<PakketRecord[]> {
  const bewaard = leesBewaard();
  const resultaat: PakketRecord[] = [];

  for (const item of bewaard) {
    const geladen = laadBewaardCode(item);
    const opties: WidmOpties = geladen
      ? bouwPakketOpties(geladen)
      : {
          ...(item.schemas ? { schemas: item.schemas } : {}),
          ...(item.toolNamen ? { toolNamen: item.toolNamen } : {}),
        };
    const gelezen = parseWidm(item.tekst, opties);
    const bestanden = await leesPakketBestanden(item.id, item.bestandPaden);
    resultaat.push(
      vanBewaard(item, gelezen.pakket, gelezen.diagnoses, {
        ...(geladen ? { geladen } : {}),
        bestanden,
      }),
    );
  }

  return resultaat;
}
