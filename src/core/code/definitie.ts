/**
 * Leest het `### Code`-blok en zijn `#### Slot`-records uit een pakket. De
 * parser controleert de sleutels, hier worden ze een definitie met vaste
 * namen. Ontbrekende sleutels krijgen de standaard uit de specificatie.
 */
import { maakId, uniekId, zelfde } from "../widm/normaliseer";
import { codeRecordProblemen, splitsCodeDelen } from "../widm/code-controle";
import type { WidmPakket, WidmRecord, WidmTool } from "../widm/types";
import { codeLengte } from "./normalisatie";
import type {
  CodeAfsluiten,
  CodeDefinitie,
  CodeGeluid,
  CodeSlot,
  CodeSpaties,
  CodeType,
} from "./types";

export interface CodeBasis {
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

function lijst(waarde: unknown): string[] {
  if (Array.isArray(waarde)) {
    return waarde
      .filter((item): item is string => typeof item === "string")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  if (typeof waarde !== "string") return [];
  return waarde
    .split("|")
    .map((item) => item.trim())
    .filter(Boolean);
}

function typeVan(waarde: unknown): CodeType {
  return tekst(waarde).toLowerCase() === "getal" ? "getal" : "tekst";
}

function spatiesVan(waarde: unknown): CodeSpaties {
  return tekst(waarde).toLowerCase() === "behouden" ? "behouden" : "negeren";
}

function geluidVan(waarde: unknown): CodeGeluid | null {
  const schoon = tekst(waarde).toLowerCase();
  if (schoon === "goed" || schoon === "fout" || schoon === "alarm") {
    return schoon;
  }
  if (schoon === "geen") return "geen";
  return null;
}

function afsluitenVan(waarde: unknown): CodeAfsluiten {
  return tekst(waarde).toLowerCase() === "handmatig"
    ? "handmatig"
    : "automatisch";
}

function lengtesVan(
  delen: string[],
  samenvoegen: boolean,
  scheidingsteken: string,
  spaties: CodeSpaties,
  leestekens: boolean,
): number[] {
  if (samenvoegen) {
    return [
      codeLengte(delen.join(scheidingsteken), spaties, leestekens),
    ];
  }
  return delen.map((deel) => codeLengte(deel, spaties, leestekens));
}

function leesSlot(
  record: WidmRecord,
  id: string,
  problemen: string[],
): CodeSlot {
  const delen = splitsCodeDelen(record.waarden.code);
  const samenvoegen = jaNee(record.waarden.samenvoegen, false);
  const velden = samenvoegen ? 1 : getal(record.waarden.velden, 1, 1);
  const spaties = spatiesVan(record.waarden.spaties);
  const leestekens = jaNee(record.waarden.leestekens, false);
  const scheidingsteken = tekst(record.waarden.scheidingsteken);
  const volgende = tekst(record.waarden.volgende) || null;
  const stopTimer = tekst(record.waarden.stoptimer) || null;
  const scherm = tekst(record.waarden.scherm) || null;

  for (const probleem of codeRecordProblemen(record.waarden)) {
    problemen.push(`Slot "${record.naam}": ${probleem}`);
  }

  return {
    id,
    naam: record.naam.trim(),
    kop: tekst(record.waarden.kop) || "Code",
    tekst: tekst(record.waarden.tekst),
    type: typeVan(record.waarden.type),
    delen,
    velden,
    labels: lijst(record.waarden.labels),
    placeholders: lijst(record.waarden.placeholders),
    opmerkingen: lijst(record.waarden.opmerkingen),
    samenvoegen,
    scheidingsteken,
    pogingen: getal(record.waarden.pogingen, 0, 0),
    hint: tekst(record.waarden.hint),
    hintNa: getal(record.waarden.hintna, 1, 1),
    toonLengte: jaNee(record.waarden.toonlengte, false),
    feedbackGoed: tekst(record.waarden.feedbackgoed) || "Goed!",
    feedbackFout:
      tekst(record.waarden.feedbackfout) || "Niet juist. Probeer opnieuw.",
    vrijgave: tekst(record.waarden.vrijgave) || "Gefeliciteerd!",
    volgende,
    geluid: geluidVan(record.waarden.geluid),
    stopTimer,
    scherm,
    knop: tekst(record.waarden.knop) || "Verstuur",
    einde: tekst(record.waarden.einde) || "Gefaald. Je pogingen zijn op.",
    leestekens,
    spaties,
    lengtes: lengtesVan(
      delen,
      samenvoegen,
      scheidingsteken,
      spaties,
      leestekens,
    ),
  };
}

export function codeDefinitieVanWaarden(
  waarden: Record<string, unknown>,
  basis: CodeBasis,
  records: readonly WidmRecord[] = [],
): CodeDefinitie {
  const problemen: string[] = [];
  const slots: CodeSlot[] = [];
  const gebruikteIds = new Set<string>();

  for (const record of records) {
    if (record.soort !== "slot") continue;
    const naam = record.naam.trim();
    if (!naam) continue;
    if (slots.some((slot) => zelfde(slot.naam, naam))) {
      problemen.push(`Er zijn twee sloten met de naam "${naam}".`);
      continue;
    }
    const id = uniekId(maakId(naam), gebruikteIds);
    gebruikteIds.add(id);
    slots.push(leesSlot(record, id, problemen));
  }

  if (slots.length === 0) {
    problemen.push("Deze code heeft nog geen sloten.");
  }

  const gevraagd = lijst(waarden.volgorde);
  const volgorde: string[] = [];
  for (const verwijzing of gevraagd) {
    const slot = slots.find(
      (kandidaat) =>
        zelfde(kandidaat.naam, verwijzing) ||
        kandidaat.id === maakId(verwijzing),
    );
    if (!slot) {
      problemen.push(
        `De volgorde noemt "${verwijzing}", maar dat slot bestaat niet.`,
      );
      continue;
    }
    if (!volgorde.includes(slot.id)) volgorde.push(slot.id);
  }
  if (volgorde.length === 0) {
    volgorde.push(...slots.map((slot) => slot.id));
  }

  for (const slot of slots) {
    if (!slot.volgende) continue;
    const doel = slots.find((kandidaat) =>
      zelfde(kandidaat.naam, slot.volgende ?? ""),
    );
    if (!doel) {
      problemen.push(
        `Slot "${slot.naam}" verwijst met Volgende naar "${slot.volgende}", maar dat slot bestaat niet.`,
      );
      continue;
    }
    if (!volgorde.includes(doel.id)) volgorde.push(doel.id);
  }

  const thema = tekst(waarden.thema);
  return {
    toolId: basis.toolId,
    toolNaam: basis.toolNaam,
    naam: tekst(waarden.naam) || basis.naam || basis.toolNaam || "Code",
    volgorde,
    slots,
    mastercode: tekst(waarden.mastercode),
    geluid: jaNee(waarden.geluid, true),
    afsluiten: afsluitenVan(waarden.afsluiten),
    ...(thema ? { thema } : {}),
    problemen,
  };
}

export function codeDefinitieVanTool(tool: WidmTool): CodeDefinitie {
  return codeDefinitieVanWaarden(
    tool.waarden,
    {
      toolId: tool.id,
      toolNaam: tool.typeNaam || "Code",
      naam: tool.naam,
    },
    tool.records,
  );
}

/** Alle code-tools in een pakket, in de volgorde van het bestand. */
export function codesUitPakket(pakket: WidmPakket): CodeDefinitie[] {
  const codes: CodeDefinitie[] = [];
  for (const opdracht of pakket.opdrachten) {
    for (const tool of opdracht.tools) {
      if (tool.type === "code") codes.push(codeDefinitieVanTool(tool));
    }
  }
  return codes;
}

export function vindCode(
  pakket: WidmPakket,
  toolId: string,
): CodeDefinitie | undefined {
  return codesUitPakket(pakket).find((code) => code.toolId === toolId);
}
