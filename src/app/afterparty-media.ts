/**
 * De mediagalerij van de afterparty. Foto's en video's staan in de sessie,
 * de bytes in IndexedDB. Opnames van het hoofdkwartier staan als metadata in
 * de sessie en worden sinds deze versie ook als blob bewaard.
 *
 * Deze module leest alleen data. De component regelt de blobs en de bediening.
 */
import type { WidmSessieBestand } from "../core/formaten/sessie";
import { isInzendingState } from "../core/inzending";
import { isSpeurtochtState } from "../core/speurtocht";
import { hoofdkwartierOpnamesVanSessie } from "./hoofdkwartier-sessie";

export type AfterpartyMediaSoort = "foto" | "video" | "audio";

export interface AfterpartyMediaItem {
  /** Unieke sleutel binnen de galerij. */
  key: string;
  /** Id van de blob in de inzendingopslag. */
  id: string;
  soort: AfterpartyMediaSoort;
  speler: string;
  bestandsnaam: string;
  /** Milliseconden sinds 1970. */
  tijd: number;
  cijfer: number | null;
  winnaar: boolean;
  bron: "inzending" | "opname";
  /** Korte regel onder de titel, bijvoorbeeld de controlekamer. */
  detail: string;
}

function isRecord(waarde: unknown): waarde is Record<string, unknown> {
  return Boolean(waarde) && typeof waarde === "object" && !Array.isArray(waarde);
}

function isGetal(waarde: unknown): waarde is number {
  return typeof waarde === "number" && Number.isFinite(waarde);
}

const EXTENSIES: Record<string, AfterpartyMediaSoort> = {
  jpg: "foto",
  jpeg: "foto",
  png: "foto",
  gif: "foto",
  webp: "foto",
  avif: "foto",
  heic: "foto",
  mp4: "video",
  webm: "video",
  mov: "video",
  m4v: "video",
  ogv: "video",
  mp3: "audio",
  wav: "audio",
  ogg: "audio",
  oga: "audio",
  m4a: "audio",
  aac: "audio",
  flac: "audio",
  opus: "audio",
};

function extensie(naam: string): string {
  const punt = naam.lastIndexOf(".");
  return punt >= 0 ? naam.slice(punt + 1).toLowerCase() : "";
}

/** Het soort media uit het MIME-type, met de bestandsnaam als terugval. */
export function afterpartyMediaSoort(
  type: string,
  bestandsnaam: string,
): AfterpartyMediaSoort {
  const mime = type.trim().toLowerCase();
  if (mime.startsWith("image/")) return "foto";
  if (mime.startsWith("video/")) return "video";
  if (mime.startsWith("audio/")) return "audio";
  return EXTENSIES[extensie(bestandsnaam)] ?? "video";
}

function inzendingItems(sessie: WidmSessieBestand): AfterpartyMediaItem[] {
  const opgeslagen = sessie.extra.opdrachten;
  if (!isRecord(opgeslagen)) return [];
  const items: AfterpartyMediaItem[] = [];

  for (const [slot, waarde] of Object.entries(opgeslagen)) {
    if (!isRecord(waarde)) continue;
    if (waarde.versie !== 1 || typeof waarde.toolId !== "string") continue;
    if (!isInzendingState(waarde.state)) continue;

    for (const inzending of waarde.state.inzendingen) {
      if (
        typeof inzending.id !== "string" ||
        typeof inzending.speler !== "string" ||
        typeof inzending.bestandsnaam !== "string" ||
        !isGetal(inzending.tijd) ||
        !isGetal(inzending.bytes)
      ) {
        continue;
      }
      items.push({
        key: `inzending:${slot}:${inzending.id}`,
        id: inzending.id,
        soort: afterpartyMediaSoort(inzending.type, inzending.bestandsnaam),
        speler: inzending.speler,
        bestandsnaam: inzending.bestandsnaam,
        tijd: inzending.tijd,
        cijfer:
          isGetal(inzending.cijfer) &&
          inzending.cijfer >= 1 &&
          inzending.cijfer <= 5
            ? Math.trunc(inzending.cijfer)
            : null,
        winnaar: inzending.winnaar === true,
        bron: "inzending",
        detail: waarde.toolId === slot ? "" : waarde.toolId,
      });
    }
  }

  return items;
}

function speurtochtItems(sessie: WidmSessieBestand): AfterpartyMediaItem[] {
  const opgeslagen = sessie.extra.opdrachten;
  if (!isRecord(opgeslagen)) return [];
  const items: AfterpartyMediaItem[] = [];

  for (const [slot, waarde] of Object.entries(opgeslagen)) {
    if (!isRecord(waarde)) continue;
    if (waarde.versie !== 1 || waarde.toolId !== "speurtocht") continue;
    if (!isSpeurtochtState(waarde.state)) continue;

    for (const [checkpointId, gehaald] of Object.entries(
      waarde.state.gehaald,
    )) {
      if (!isRecord(gehaald)) continue;
      if (typeof gehaald.foto !== "string" || !gehaald.foto) continue;
      if (!isGetal(gehaald.tijd)) continue;
      items.push({
        key: `speurtocht:${slot}:${checkpointId}`,
        id: gehaald.foto,
        soort: "foto",
        speler: gehaald.via === "host" ? "Spelleider" : "Speler",
        bestandsnaam: `speurtocht-${checkpointId}.jpg`,
        tijd: gehaald.tijd,
        cijfer: null,
        winnaar: false,
        bron: "inzending",
        detail: checkpointId,
      });
    }
  }

  return items;
}

function opnameItems(sessie: WidmSessieBestand): AfterpartyMediaItem[] {
  return hoofdkwartierOpnamesVanSessie(sessie).map(
    ({ toolId, toolNaam, kanaalNaam, opname }) => ({
      key: `opname:${toolId}:${opname.id}`,
      id: opname.id,
      soort: afterpartyMediaSoort(opname.formaat, opname.bestandsnaam),
      speler: opname.door,
      bestandsnaam: opname.bestandsnaam,
      tijd: opname.gestoptOp ?? opname.gestartOp,
      cijfer: null,
      winnaar: false,
      bron: "opname" as const,
      detail: [toolNaam, kanaalNaam]
        .filter((deel): deel is string => Boolean(deel))
        .join(" · "),
    }),
  );
}

/** Alle media van de avond, oud naar nieuw. */
export function verzamelAfterpartyMedia(
  sessie: WidmSessieBestand | null | undefined,
): AfterpartyMediaItem[] {
  if (!sessie) return [];
  const items = [
    ...inzendingItems(sessie),
    ...speurtochtItems(sessie),
    ...opnameItems(sessie),
  ];
  return items.sort((a, b) => a.tijd - b.tijd || a.key.localeCompare(b.key));
}
