import type { ToolSchema, VeldDef } from "../../types";
import {
  OPDRACHT_VELDEN,
  PAKKET_VELDEN,
  SPELER_VELDEN,
  formaatNaam,
  formaatSchema,
  FORMAAT_TOOLS,
} from "../schemas";
import type {
  WidmOpdracht,
  WidmPakket,
  WidmRecord,
  WidmSpeler,
  WidmTool,
} from "../types";
import { duurNaarTekst, leesDuur, leesKleur, leesLijst } from "../waarde";

/** Een leeg pakket met alleen de velden die het formaat nodig heeft. */
export function leegPakket(): WidmPakket {
  return {
    versie: 1,
    naam: "",
    thema: "basis",
    spelers: [],
    opdrachten: [],
    extra: {},
    extraSecties: [],
  };
}

/** Diepe kopie, zodat de vormstand nooit direct in het parse-resultaat schrijft. */
export function kloonPakket(pakket: WidmPakket): WidmPakket {
  if (typeof structuredClone === "function") {
    return structuredClone(pakket);
  }
  return JSON.parse(JSON.stringify(pakket)) as WidmPakket;
}

export function standaardWaarden(
  velden: Record<string, VeldDef>,
): Record<string, unknown> {
  const waarden: Record<string, unknown> = {};
  for (const [sleutel, veld] of Object.entries(velden)) {
    if (veld.default === undefined) continue;
    waarden[sleutel] = Array.isArray(veld.default)
      ? [...veld.default]
      : veld.default;
  }
  return waarden;
}

export interface VormOpties {
  schemas?: Record<string, ToolSchema>;
  toolNamen?: Record<string, string>;
}

function schemaVoor(type: string, opties: VormOpties): ToolSchema | undefined {
  return opties.schemas?.[type] ?? formaatSchema(type);
}

/** Maakt een tool met de standaardwaarden uit het schema. */
export function maakTool(
  type: string,
  gebruikt: ReadonlySet<string> = new Set<string>(),
  opties: VormOpties = {},
): WidmTool | undefined {
  const schema = schemaVoor(type, opties);
  if (!schema) return undefined;

  let id = type;
  let teller = 2;
  while (gebruikt.has(id)) {
    id = `${type}-${teller}`;
    teller += 1;
  }

  const typeNaam = opties.toolNamen?.[type] ?? formaatNaam(type) ?? type;
  return {
    id,
    type,
    typeNaam,
    naam: typeNaam,
    waarden: standaardWaarden(schema.sleutels),
    records: [],
    extra: {},
  };
}

/** Maakt een record van een bestaande tool, met de standaardwaarden. */
export function maakRecord(
  tool: WidmTool,
  soort: string,
  opties: VormOpties = {},
): WidmRecord | undefined {
  const schema = schemaVoor(tool.type, opties);
  const recordSchema = schema?.records[soort];
  if (!recordSchema) return undefined;
  return {
    soort,
    naam: `Nieuwe ${recordSchema.label.toLowerCase()}`,
    waarden: standaardWaarden(recordSchema.velden),
    extra: {},
  };
}

export function maakSpeler(naam: string): WidmSpeler {
  return { naam, extra: {} };
}

export function maakOpdracht(naam: string, id = "opdracht"): WidmOpdracht {
  return { id, naam, tools: [], extra: {} };
}

/** De tekst die een formulierveld toont. */
export function veldTekst(veld: VeldDef, waarde: unknown): string {
  switch (veld.type) {
    case "tekstblok":
      return typeof waarde === "string" ? waarde : "";
    case "lijst":
      return Array.isArray(waarde) ? waarde.map(String).join(" | ") : "";
    case "duur":
      return typeof waarde === "number" ? duurNaarTekst(waarde) : "";
    case "getal":
      return typeof waarde === "number" ? String(waarde) : "";
    case "jaNee":
      return waarde === true ? "Ja" : waarde === false ? "Nee" : "";
    case "kleur":
    case "keuze":
    case "verwijzing":
    case "tekst":
      return typeof waarde === "string" ? waarde : "";
    default:
      return "";
  }
}

export interface VeldUitkomst {
  ok: boolean;
  waarde?: unknown;
}

/** Leest de tekst uit een formulierveld naar de waarde van het formaat. */
export function veldWaarde(veld: VeldDef, tekst: string): VeldUitkomst {
  switch (veld.type) {
    case "tekstblok":
      return { ok: true, waarde: tekst === "" ? undefined : tekst };
    case "getal": {
      const genormaliseerd = tekst.trim().replace(",", ".");
      if (!genormaliseerd) return { ok: true, waarde: undefined };
      const getal = Number(genormaliseerd);
      if (!Number.isFinite(getal)) return { ok: false };
      if (veld.min !== undefined && getal < veld.min) return { ok: false };
      if (veld.max !== undefined && getal > veld.max) return { ok: false };
      return { ok: true, waarde: getal };
    }
    case "duur": {
      if (!tekst.trim()) return { ok: true, waarde: undefined };
      const milliseconden = leesDuur(tekst);
      return milliseconden === null
        ? { ok: false }
        : { ok: true, waarde: milliseconden };
    }
    case "lijst":
      return { ok: true, waarde: leesLijst(tekst) };
    case "kleur": {
      if (!tekst.trim()) return { ok: true, waarde: undefined };
      const kleur = leesKleur(tekst);
      return kleur ? { ok: true, waarde: kleur } : { ok: false };
    }
    case "keuze": {
      if (!tekst) return { ok: true, waarde: undefined };
      const gevonden = veld.waarden?.find(
        (waarde) => waarde.toLowerCase() === tekst.toLowerCase(),
      );
      return gevonden
        ? { ok: true, waarde: gevonden }
        : { ok: false };
    }
    case "verwijzing":
    case "tekst":
      return { ok: true, waarde: tekst === "" ? undefined : tekst };
    default:
      return { ok: true, waarde: undefined };
  }
}

export function stelVeld(
  doel: Record<string, unknown>,
  sleutel: string,
  waarde: unknown,
): void {
  if (waarde === undefined) {
    delete doel[sleutel];
  } else {
    doel[sleutel] = waarde;
  }
}

