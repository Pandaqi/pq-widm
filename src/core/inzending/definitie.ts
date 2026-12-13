import type { WidmRecord } from "../widm/types";
import { maakId, normaliseer } from "../widm/normaliseer";
import type {
  InzendingBeoordeling,
  InzendingDefinitie,
  InzendingOpdracht,
  InzendingSoort,
} from "./types";

export const INZENDING_MAX_MB = 20;
export const INZENDING_MAX_AANTAL = 100;

function tekst(
  waarden: Record<string, unknown>,
  sleutel: string,
  standaard = "",
): string {
  const waarde = waarden[sleutel];
  return typeof waarde === "string" && waarde.trim()
    ? waarde.trim()
    : standaard;
}

function getal(
  waarden: Record<string, unknown>,
  sleutel: string,
  standaard = 0,
): number {
  const waarde = waarden[sleutel];
  return typeof waarde === "number" && Number.isFinite(waarde)
    ? Math.trunc(waarde)
    : standaard;
}

function positief(
  waarden: Record<string, unknown>,
  sleutel: string,
  standaard: number,
): number {
  return Math.max(0, getal(waarden, sleutel, standaard));
}

function jaNee(
  waarden: Record<string, unknown>,
  sleutel: string,
  standaard = false,
): boolean {
  const waarde = waarden[sleutel];
  return typeof waarde === "boolean" ? waarde : standaard;
}

function kiesBeoordeling(waarde: unknown): InzendingBeoordeling {
  const naam = typeof waarde === "string" ? normaliseer(waarde) : "";
  if (naam === "winnaar") return "Winnaar";
  if (naam === "beide") return "Beide";
  return "Cijfers";
}

/**
 * De instelling `Soort` mag één medium kiezen of meerdere. Zo werkt hetzelfde
 * hulpmiddel voor foto's, video's, audio en elke combinatie daarvan.
 */
function kiesSoorten(
  waarde: unknown,
  standaard: InzendingSoort,
): InzendingSoort[] {
  const naam = typeof waarde === "string" ? normaliseer(waarde) : "";
  if (!naam) return [standaard];
  if (naam.includes("alles") || naam === "alle") {
    return ["foto", "video", "audio"];
  }
  const soorten: InzendingSoort[] = [];
  if (naam.includes("foto")) soorten.push("foto");
  if (naam.includes("video")) soorten.push("video");
  if (naam.includes("audio")) soorten.push("audio");
  return soorten.length > 0 ? soorten : [standaard];
}

export interface InzendingDefinitieOpties {
  toolId: string;
  naam: string;
  soort: InzendingSoort;
}

export function inzendingDefinitieVanWaarden(
  waarden: Record<string, unknown>,
  records: readonly WidmRecord[],
  opties: InzendingDefinitieOpties,
): InzendingDefinitie {
  const gebruikt = new Set<string>();
  const opdrachten: InzendingOpdracht[] = records
    .filter((record) => normaliseer(record.soort) === "opdracht")
    .map((record) => {
      let id = maakId(record.naam);
      let nummer = 2;
      while (gebruikt.has(id)) {
        id = `${maakId(record.naam)}-${nummer}`;
        nummer += 1;
      }
      gebruikt.add(id);
      return {
        id,
        naam: record.naam,
        tekst: tekst(record.waarden, "tekst"),
        punten: positief(record.waarden, "punten", 1),
        voor: tekst(record.waarden, "voor", "Iedereen"),
        verplicht: jaNee(record.waarden, "verplicht", false),
      };
    });

  const maxMb = Math.min(
    INZENDING_MAX_MB,
    Math.max(1, positief(waarden, "maxgrootte", INZENDING_MAX_MB)),
  );
  const maxAantal = Math.min(
    INZENDING_MAX_AANTAL,
    Math.max(1, positief(waarden, "maxinzendingen", INZENDING_MAX_AANTAL)),
  );

  const soorten = kiesSoorten(waarden.soort, opties.soort);

  return {
    toolId: opties.toolId,
    naam: tekst(waarden, "naam", opties.naam),
    soort: soorten[0] ?? opties.soort,
    soorten,
    opdracht: tekst(waarden, "opdracht"),
    beoordeling: kiesBeoordeling(waarden.beoordeling),
    maxBytes: maxMb * 1024 * 1024,
    maxInzendingen: maxAantal,
    toonNamen: jaNee(waarden, "toonnamen", true),
    maxDuur: Math.max(1000, positief(waarden, "maxduur", 30_000)),
    opdrachten,
  };
}
