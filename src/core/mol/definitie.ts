/**
 * Leest het `### Mol`-blok uit een pakket. De sleutels worden schakelaars,
 * de Hint- en Geheim-records worden een vaste lijst. De staat komt pas bij de
 * start van een sessie; hier staat alleen wat het pakket voorschrijft.
 */
import { normaliseer } from "../widm/normaliseer";
import type { WidmPakket, WidmRecord, WidmTool } from "../widm/types";
import type {
  MolDefinitie,
  MolGeheim,
  MolHint,
  MolHintOnthul,
  MolGeheimOnthul,
} from "./types";

export interface MolBasis {
  toolId: string;
  toolNaam: string;
  naam: string;
}

function tekst(waarde: unknown): string {
  return typeof waarde === "string" ? waarde.trim() : "";
}

function jaNee(waarde: unknown, standaard: boolean): boolean {
  return typeof waarde === "boolean" ? waarde : standaard;
}

function getal(waarde: unknown, standaard: number, min = 0): number {
  return typeof waarde === "number" && Number.isFinite(waarde) && waarde >= min
    ? Math.floor(waarde)
    : standaard;
}

function duur(waarde: unknown): number | null {
  if (typeof waarde !== "number" || !Number.isFinite(waarde) || waarde < 0) {
    return null;
  }
  return Math.floor(waarde);
}

function hintOnthul(waarde: unknown): MolHintOnthul {
  return normaliseer(tekst(waarde)) === "handmatig" ? "handmatig" : "automatisch";
}

function geheimOnthul(waarde: unknown): MolGeheimOnthul {
  return normaliseer(tekst(waarde)) === "bijstart" ? "bijstart" : "handmatig";
}

function maakId(tekstWaarde: string, index: number, bestaand: Set<string>): string {
  const basis =
    tekstWaarde
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || `item-${index + 1}`;
  let id = basis;
  let teller = 2;
  while (bestaand.has(id)) {
    id = `${basis}-${teller}`;
    teller += 1;
  }
  bestaand.add(id);
  return id;
}

function hintVanRecord(
  record: WidmRecord,
  index: number,
  bestaand: Set<string>,
  problemen: string[],
): MolHint {
  const waarden = record.waarden;
  const hintTekst = tekst(waarden.hint) || tekst(record.naam);
  if (!hintTekst) {
    problemen.push(`Hint ${index + 1} heeft geen tekst.`);
  }
  const voor = tekst(waarden.voor) || "Iedereen";
  const kosten = getal(waarden.kosten, 0, 0);
  if (kosten > 0 && normaliseer(voor) === "iedereen") {
    problemen.push(
      `Hint "${hintTekst}" kost jokers maar is voor Iedereen. Kies één speler of zet de kosten op nul.`,
    );
  }
  return {
    id: maakId(record.naam || hintTekst, index, bestaand),
    tekst: hintTekst,
    opdracht: tekst(waarden.opdracht),
    naMs: duur(waarden.na),
    voor,
    kosten,
    onthul: hintOnthul(waarden.onthul),
    geluid: jaNee(waarden.geluid, false),
  };
}

function geheimVanRecord(
  record: WidmRecord,
  index: number,
  bestaand: Set<string>,
  problemen: string[],
): MolGeheim {
  const waarden = record.waarden;
  const naam = tekst(waarden.geheim) || tekst(record.naam);
  const voor = tekst(waarden.voor);
  const opdracht = tekst(waarden.tekst);
  if (!naam) problemen.push(`Geheim ${index + 1} heeft geen naam.`);
  if (!voor) {
    problemen.push(`Geheim "${naam || index + 1}" heeft geen speler bij Voor.`);
  }
  if (!opdracht) {
    problemen.push(`Geheim "${naam || index + 1}" heeft geen Tekst.`);
  }
  return {
    id: maakId(record.naam || naam, index, bestaand),
    naam,
    voor,
    tekst: opdracht,
    beloning: tekst(waarden.beloning),
    straf: tekst(waarden.straf),
    onthul: geheimOnthul(waarden.onthul),
  };
}

export function molDefinitieVanWaarden(
  waarden: Record<string, unknown>,
  records: readonly WidmRecord[],
  basis: MolBasis,
): MolDefinitie {
  const problemen: string[] = [];
  const hintIds = new Set<string>();
  const geheimIds = new Set<string>();
  const hintLijst: MolHint[] = [];
  const geheimen: MolGeheim[] = [];

  for (const record of records) {
    const soort = normaliseer(record.soort);
    if (soort === "hint") {
      hintLijst.push(
        hintVanRecord(record, hintLijst.length, hintIds, problemen),
      );
    } else if (soort === "geheim") {
      geheimen.push(
        geheimVanRecord(record, geheimen.length, geheimIds, problemen),
      );
    }
  }

  return {
    toolId: basis.toolId,
    toolNaam: basis.toolNaam,
    naam: tekst(waarden.naam) || basis.naam || basis.toolNaam || "Mol",
    rolcheck: jaNee(waarden.rolcheck, true),
    molpost: jaNee(waarden.molpost, true),
    hints: jaNee(waarden.hints, true),
    hulpmiddelen: jaNee(waarden.hulpmiddelen, true),
    codes: getal(waarden.codes, 1, 0),
    molpostLimiet: getal(waarden.molpostlimiet, 3, 1),
    molinfo: tekst(waarden.molinfo),
    hintLijst,
    geheimen,
    problemen,
  };
}

export function molDefinitieVanTool(tool: WidmTool): MolDefinitie {
  return molDefinitieVanWaarden(tool.waarden, tool.records, {
    toolId: tool.id,
    toolNaam: tool.typeNaam || "Mol",
    naam: tool.naam,
  });
}

/** Alle molblokken in een pakket, in de volgorde van het bestand. */
export function mollenUitPakket(pakket: WidmPakket): MolDefinitie[] {
  const lijst: MolDefinitie[] = [];
  for (const opdracht of pakket.opdrachten) {
    for (const tool of opdracht.tools) {
      if (tool.type === "mol") lijst.push(molDefinitieVanTool(tool));
    }
  }
  return lijst;
}

export function vindMol(
  pakket: WidmPakket,
  toolId: string,
): MolDefinitie | undefined {
  return mollenUitPakket(pakket).find((mol) => mol.toolId === toolId);
}
