/**
 * Biechten zijn korte opnames die spelers voor zichzelf maken. De tekst of het
 * bestand blijft op dit apparaat. De afterparty leest dezelfde lijst, zodat
 * alles wat iemand insprak daar terugkomt.
 *
 * De metadata staat in de gewone opslag onder `pqwidm:v1:biechten`. De bytes
 * van een opname staan in de bestaande IndexedDB voor inzendingen, met een id
 * dat met `biecht-` begint.
 */
import {
  bewaarInzendingBytes,
  leesInzendingBytes,
  verwijderInzendingBytes,
} from "./inzending-opslag";
import { standaardOpslag } from "./opslag-lagen";

export type BiechtSoort = "video" | "audio" | "tekst";

export interface BiechtOpname {
  id: string;
  sessieId: string;
  speler: string;
  soort: BiechtSoort;
  vraag: string;
  tekst?: string;
  bestandsnaam?: string;
  type?: string;
  bytes?: number;
  duur?: number;
  /** Verberg de naam tot de onthulling. */
  anoniem?: boolean;
  /** BijAfterparty, Nooit of Handmatig. */
  onthul?: string;
  tijd: number;
}

export interface BiechtInvoer {
  sessieId: string;
  speler: string;
  soort: BiechtSoort;
  vraag?: string;
  tekst?: string;
  blob?: Blob;
  duur?: number;
  anoniem?: boolean;
  onthul?: string;
}

const SLEUTEL = "pqwidm:v1:biechten";
const MAX_PER_SESSIE = 200;

function isRecord(waarde: unknown): waarde is Record<string, unknown> {
  return Boolean(waarde) && typeof waarde === "object" && !Array.isArray(waarde);
}

function isSoort(waarde: unknown): waarde is BiechtSoort {
  return waarde === "video" || waarde === "audio" || waarde === "tekst";
}

function leesAlles(): Record<string, BiechtOpname[]> {
  try {
    const ruw = standaardOpslag().lees(SLEUTEL);
    if (!ruw) return {};
    const gelezen: unknown = JSON.parse(ruw);
    if (!isRecord(gelezen)) return {};
    const uit: Record<string, BiechtOpname[]> = {};
    for (const [sessieId, lijst] of Object.entries(gelezen)) {
      if (!Array.isArray(lijst)) continue;
      uit[sessieId] = lijst
        .filter((item): item is Record<string, unknown> => isRecord(item))
        .filter(
          (item) =>
            typeof item.id === "string" &&
            typeof item.speler === "string" &&
            isSoort(item.soort) &&
            typeof item.tijd === "number" &&
            Number.isFinite(item.tijd),
        )
        .map((item) => ({
          id: item.id as string,
          sessieId,
          speler: item.speler as string,
          soort: item.soort as BiechtSoort,
          vraag: typeof item.vraag === "string" ? item.vraag : "",
          ...(typeof item.tekst === "string" ? { tekst: item.tekst } : {}),
          ...(typeof item.bestandsnaam === "string"
            ? { bestandsnaam: item.bestandsnaam }
            : {}),
          ...(typeof item.type === "string" ? { type: item.type } : {}),
          ...(typeof item.bytes === "number" && Number.isFinite(item.bytes)
            ? { bytes: Math.max(0, Math.trunc(item.bytes)) }
            : {}),
          ...(typeof item.duur === "number" && Number.isFinite(item.duur)
            ? { duur: Math.max(0, Math.trunc(item.duur)) }
            : {}),
          ...(item.anoniem === true ? { anoniem: true } : {}),
          ...(typeof item.onthul === "string" ? { onthul: item.onthul } : {}),
          tijd: item.tijd as number,
        }));
    }
    return uit;
  } catch {
    return {};
  }
}

function bewaarAlles(alles: Record<string, BiechtOpname[]>): boolean {
  try {
    return standaardOpslag().schrijf(SLEUTEL, JSON.stringify(alles));
  } catch {
    return false;
  }
}

function maakId(sessieId: string, nummer: number): string {
  const schoon = sessieId
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .slice(0, 40) || "los";
  return `biecht-${schoon}-${Date.now()}-${nummer}`;
}

/** Bewaart één biecht, inclusief de bytes als het een opname is. */
export async function bewaarBiecht(
  invoer: BiechtInvoer,
): Promise<BiechtOpname | null> {
  const speler = invoer.speler.trim();
  if (!speler) return null;
  if (invoer.soort === "tekst") {
    const tekst = (invoer.tekst ?? "").trim();
    if (!tekst) return null;
  } else if (!invoer.blob || invoer.blob.size === 0) {
    return null;
  }

  const alles = leesAlles();
  const lijst = alles[invoer.sessieId] ?? [];
  const opname: BiechtOpname = {
    id: maakId(invoer.sessieId, lijst.length + 1),
    sessieId: invoer.sessieId,
    speler,
    soort: invoer.soort,
    vraag: (invoer.vraag ?? "").trim(),
    ...(invoer.anoniem === true ? { anoniem: true } : {}),
    ...(invoer.onthul ? { onthul: invoer.onthul } : {}),
    ...(invoer.soort === "tekst"
      ? { tekst: (invoer.tekst ?? "").trim() }
      : {
          bestandsnaam: `${opnameNaam(invoer.soort)}-${
            lijst.length + 1
          }.${extensie(invoer.blob!.type)}`,
          type: invoer.blob!.type,
          bytes: invoer.blob!.size,
          ...(typeof invoer.duur === "number" && Number.isFinite(invoer.duur)
            ? { duur: Math.max(0, Math.trunc(invoer.duur)) }
            : {}),
        }),
    tijd: Date.now(),
  };

  if (invoer.blob) {
    try {
      await bewaarInzendingBytes(opname.id, invoer.blob);
    } catch {
      return null;
    }
  }

  const volgende = [...lijst, opname].slice(-MAX_PER_SESSIE);
  alles[invoer.sessieId] = volgende;
  if (!bewaarAlles(alles)) {
    if (invoer.blob) {
      try {
        await verwijderInzendingBytes(opname.id);
      } catch {
        // Zonder opslag is er niets om op te ruimen.
      }
    }
    return null;
  }
  return opname;
}

/** Alle biechten van één sessie, oudste eerst. */
export function biechtenVanSessie(sessieId: string): BiechtOpname[] {
  const alles = leesAlles();
  return [...(alles[sessieId] ?? [])].sort((a, b) => a.tijd - b.tijd);
}

/** De bytes van een opgenomen biecht, voor de afterparty of een voorbeeld. */
export function leesBiechtBytes(id: string): Promise<Blob | undefined> {
  return leesInzendingBytes(id);
}

/** Verwijdert een biecht en de bytes die erbij horen. */
export async function verwijderBiecht(id: string): Promise<boolean> {
  const alles = leesAlles();
  let gevonden = false;
  for (const [sessieId, lijst] of Object.entries(alles)) {
    const volgende = lijst.filter((item) => item.id !== id);
    if (volgende.length !== lijst.length) {
      gevonden = true;
      alles[sessieId] = volgende;
    }
  }
  if (!gevonden) return false;
  const bewaard = bewaarAlles(alles);
  try {
    await verwijderInzendingBytes(id);
  } catch {
    // De metadata is weg. Een achtergebleven blob ruimt de browser op.
  }
  return bewaard;
}

function opnameNaam(soort: BiechtSoort): string {
  return soort === "video" ? "biecht-video" : "biecht-audio";
}

function extensie(type: string): string {
  if (type.includes("mp4")) return "mp4";
  if (type.includes("ogg")) return "ogg";
  return "webm";
}
