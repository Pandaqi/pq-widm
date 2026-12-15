import type { VeldDef, ToolSchema } from "../types";
import { normaliseer, zelfde } from "./normaliseer";
import {
  OPDRACHT_VELDEN,
  PAKKET_VELDEN,
  SPELER_VELDEN,
  formaatSchema,
} from "./schemas";
import type { WidmPakket, WidmRecord, WidmSpeler, WidmTool } from "./types";
import { duurNaarTekst, quoteer, schrijfLijst } from "./waarde";

export interface SerialiseerOpties {
  /** Schema's van geladen pakkettools, zodat hun waarden en records meegaan. */
  schemas?: Record<string, ToolSchema>;
}

function kopTekst(tekst: string): string {
  return tekst.replace(/\r?\n/g, " ").replace(/=>/g, "→").trim();
}

function veldRegels(label: string, veld: VeldDef, waarde: unknown): string[] {
  switch (veld.type) {
    case "tekstblok": {
      if (typeof waarde !== "string") return [];
      if (waarde.startsWith(">") || waarde.includes("\n")) {
        return [
          `${label} => >`,
          ...waarde.split("\n").map((regel) => `  ${regel}`),
        ];
      }
      return [`${label} => ${quoteer(waarde)}`];
    }
    case "lijst": {
      if (!Array.isArray(waarde)) return [];
      return [
        `${label} => ${schrijfLijst(waarde.map((item) => String(item)))}`,
      ];
    }
    case "jaNee":
      return typeof waarde === "boolean"
        ? [`${label} => ${waarde ? "Ja" : "Nee"}`]
        : [];
    case "duur":
      return typeof waarde === "number"
        ? [`${label} => ${duurNaarTekst(waarde)}`]
        : [];
    case "getal":
      return typeof waarde === "number" ? [`${label} => ${waarde}`] : [];
    case "kleur":
    case "keuze":
    case "verwijzing":
    case "tekst": {
      if (typeof waarde !== "string") return [];
      return [`${label} => ${quoteer(waarde.replace(/\r?\n/g, " "))}`];
    }
  }
}

function canoniekLabel(label: string): string {
  const delen = label.trim().split(/\s+/);
  return delen
    .map((deel, index) =>
      index === 0 ? deel : deel.charAt(0).toUpperCase() + deel.slice(1),
    )
    .join("");
}

function schrijfWaarden(
  velden: Record<string, VeldDef>,
  waarden: Record<string, unknown>,
  extra: Record<string, string>,
): string[] {
  const regels: string[] = [];
  const gebruikt = new Set<string>();

  for (const [sleutel, veld] of Object.entries(velden)) {
    const waarde = waarden[sleutel];
    if (waarde === undefined) continue;
    let label = canoniekLabel(veld.label);
    if (!label || gebruikt.has(normaliseer(label))) label = sleutel;
    gebruikt.add(normaliseer(label));
    regels.push(...veldRegels(label, veld, waarde));
  }

  for (const [sleutel, waarde] of Object.entries(extra)) {
    if (waarde.startsWith(">") || waarde.includes("\n")) {
      regels.push(
        `${sleutel} => >`,
        ...waarde.split("\n").map((regel) => `  ${regel}`),
      );
    } else {
      regels.push(`${sleutel} => ${waarde}`);
    }
  }

  return regels;
}

function spelerRegels(speler: WidmSpeler): string[] {
  const waarden: Record<string, unknown> = {};
  if (speler.kleur !== undefined) waarden.kleur = speler.kleur;
  if (speler.team !== undefined) waarden.team = speler.team;
  if (speler.code !== undefined) waarden.code = speler.code;
  return [
    `## ${kopTekst(speler.naam) || "Naamloos"}`,
    ...schrijfWaarden(SPELER_VELDEN, waarden, speler.extra),
  ];
}

function toolRegels(tool: WidmTool, opties: SerialiseerOpties): string[] {
  const schema = opties.schemas?.[tool.type] ?? formaatSchema(tool.type);
  const typeNaam = kopTekst(tool.typeNaam) || kopTekst(tool.naam) || "Tool";
  const kop = zelfde(tool.naam, typeNaam)
    ? typeNaam
    : `${typeNaam}: ${kopTekst(tool.naam)}`;
  const regels = [`### ${kop}`];
  regels.push(
    ...schrijfWaarden(schema?.sleutels ?? {}, tool.waarden, tool.extra),
  );
  return regels;
}

function recordRegels(
  record: WidmRecord,
  tool: WidmTool,
  opties: SerialiseerOpties,
): string[] {
  const schema = opties.schemas?.[tool.type] ?? formaatSchema(tool.type);
  const recordSchema = schema?.records[record.soort];
  const meerdere = schema ? Object.keys(schema.records).length > 1 : false;
  const voorvoegsel =
    meerdere && recordSchema ? `${recordSchema.starter}: ` : "";
  const regels = [
    `#### ${voorvoegsel}${kopTekst(record.naam) || "Naamloos"}`,
  ];
  regels.push(
    ...schrijfWaarden(recordSchema?.velden ?? {}, record.waarden, record.extra),
  );
  return regels;
}

/**
 * Schrijft een canoniek `.widm`-bestand. Commentaar, lege regels en de
 * oorspronkelijke sleutelvolgorde gaan verloren; waarden, records en
 * verwijzingen blijven gelijk. Onbekende sleutels en secties worden bewaard.
 */
export function serialiseerWidm(
  pakket: WidmPakket,
  opties: SerialiseerOpties = {},
): string {
  const blokken: string[][] = [];

  const pakketWaarden: Record<string, unknown> = {
    naam: pakket.naam || "Naamloos pakket",
    versie: pakket.versie,
    thema: pakket.thema || "basis",
  };
  if (pakket.spelleider) pakketWaarden.spelleider = pakket.spelleider;
  if (pakket.hostcode) pakketWaarden.hostcode = pakket.hostcode;
  if (pakket.beschrijving) pakketWaarden.beschrijving = pakket.beschrijving;
  if (pakket.aantalSpelers !== undefined) {
    pakketWaarden.aantalspelers = pakket.aantalSpelers;
  }
  if (pakket.duur !== undefined) pakketWaarden.duur = pakket.duur;
  if (pakket.bijgewerkt) pakketWaarden.bijgewerkt = pakket.bijgewerkt;
  if (pakket.taal) pakketWaarden.taal = pakket.taal;
  if (pakket.groep) pakketWaarden.groep = pakket.groep;
  if (pakket.digitaleTools !== undefined) {
    pakketWaarden.digitaletools = pakket.digitaleTools;
  }

  blokken.push([
    "# Pakket",
    ...schrijfWaarden(PAKKET_VELDEN, pakketWaarden, pakket.extra),
  ]);

  if (pakket.spelers.length > 0) {
    const eerste = pakket.spelers[0];
    if (eerste) blokken.push(["# Spelers", ...spelerRegels(eerste)]);
    for (const speler of pakket.spelers.slice(1)) {
      blokken.push(spelerRegels(speler));
    }
  }

  if (pakket.mol) {
    blokken.push(["# Mol", `## ${kopTekst(pakket.mol)}`]);
  }

  for (const [index, opdracht] of pakket.opdrachten.entries()) {
    const waarden: Record<string, unknown> = {};
    if (opdracht.intro !== undefined) waarden.intro = opdracht.intro;
    if (opdracht.pot !== undefined) waarden.pot = opdracht.pot;
    if (opdracht.tijd !== undefined) waarden.tijd = opdracht.tijd;
    if (opdracht.materiaal !== undefined) waarden.materiaal = opdracht.materiaal;
    if (opdracht.crew !== undefined) waarden.crew = opdracht.crew;
    if (opdracht.opzet !== undefined) waarden.opzet = opdracht.opzet;
    if (opdracht.reserve !== undefined) waarden.reserve = opdracht.reserve;
    if (opdracht.checklist !== undefined) waarden.checklist = opdracht.checklist;
    if (opdracht.print !== undefined) waarden.print = opdracht.print;
    if (opdracht.binnen !== undefined) waarden.binnen = opdracht.binnen;

    const regels = [
      ...(index === 0 ? ["# Opdrachten"] : []),
      `## ${kopTekst(opdracht.naam) || "Naamloos"}`,
      ...schrijfWaarden(OPDRACHT_VELDEN, waarden, opdracht.extra),
    ];
    blokken.push(regels);

    for (const tool of opdracht.tools) {
      blokken.push(toolRegels(tool, opties));
      for (const record of tool.records) {
        blokken.push(recordRegels(record, tool, opties));
      }
    }
  }

  for (const sectie of pakket.extraSecties) {
    blokken.push([
      `# ${kopTekst(sectie.titel) || "Onbekend"}`,
      ...sectie.regels,
    ]);
  }

  const tekst = blokken
    .filter((blok) => blok.length > 0)
    .map((blok) => blok.join("\n"))
    .join("\n\n");
  return `${tekst}\n`;
}
