/**
 * Een mediabestand in kleine delen over de kamer. Elk deel past in één
 * bericht. De ontvanger zet de delen in de juiste volgorde terug.
 */
import { MEDIA_MAX_BYTES } from "./formaten";

export const MEDIA_CHUNK_BYTES = 32_000;
export const MEDIA_MAX_CHUNKS = Math.ceil(MEDIA_MAX_BYTES / MEDIA_CHUNK_BYTES);

export interface MediaBestand {
  /** `pakket:<pad>` of `inzending:<id>`. */
  id: string;
  naam: string;
  mime: string;
  bytes: number;
}

export interface MediaChunk {
  id: string;
  naam: string;
  mime: string;
  bytes: number;
  deel: number;
  totaal: number;
  data: string;
}

function isRecord(waarde: unknown): waarde is Record<string, unknown> {
  return Boolean(waarde) && typeof waarde === "object" && !Array.isArray(waarde);
}

function isHeelGetal(waarde: unknown): waarde is number {
  return typeof waarde === "number" && Number.isSafeInteger(waarde) && waarde >= 0;
}

export function naarBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunk = 0x8000;
  for (let index = 0; index < bytes.length; index += chunk) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunk));
  }
  return btoa(binary);
}

export function vanBase64(tekst: string): Uint8Array | undefined {
  try {
    const binary = atob(tekst);
    const uit = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) {
      uit[index] = binary.charCodeAt(index);
    }
    return uit;
  } catch {
    return undefined;
  }
}

export function mediaBestandSleutel(bestand: MediaBestand): string {
  return `${bestand.id}:${bestand.bytes}`;
}

/** Wat dit scherm nog niet heeft. Een groter bestand met dezelfde id telt als nieuw. */
export function onverzondenBestanden(
  bestanden: readonly MediaBestand[],
  gedaan: ReadonlySet<string>,
): MediaBestand[] {
  return bestanden.filter(
    (bestand) => !gedaan.has(mediaBestandSleutel(bestand)),
  );
}

/** Standaard alleen de spelleider. Een instelling kan andere deelnemers toelaten. */
export function magMediaBestandVan(
  van: string,
  hostPeerId: string,
  vanSpelers: boolean,
): boolean {
  if (vanSpelers) return true;
  return hostPeerId.length > 0 && van === hostPeerId;
}

export function isMediaBestand(waarde: unknown): waarde is MediaBestand {
  if (!isRecord(waarde)) return false;
  return (
    typeof waarde.id === "string" &&
    waarde.id.length > 0 &&
    typeof waarde.naam === "string" &&
    typeof waarde.mime === "string" &&
    isHeelGetal(waarde.bytes) &&
    waarde.bytes <= MEDIA_MAX_BYTES
  );
}

export function isMediaChunk(waarde: unknown): waarde is MediaChunk {
  if (!isRecord(waarde)) return false;
  return (
    isMediaBestand(waarde) &&
    isHeelGetal(waarde.deel) &&
    isHeelGetal(waarde.totaal) &&
    waarde.totaal > 0 &&
    waarde.totaal <= MEDIA_MAX_CHUNKS &&
    waarde.deel < waarde.totaal &&
    typeof waarde.data === "string"
  );
}

/** Knipt een bestand in delen die elk in één kamerbericht passen. */
export function deelMediaBestand(
  bestand: MediaBestand,
  bytes: Uint8Array,
  chunkBytes = MEDIA_CHUNK_BYTES,
): MediaChunk[] {
  if (
    !isMediaBestand(bestand) ||
    bytes.byteLength !== bestand.bytes ||
    bytes.byteLength > MEDIA_MAX_BYTES
  ) {
    return [];
  }
  const totaal = Math.max(1, Math.ceil(bytes.byteLength / chunkBytes));
  if (totaal > MEDIA_MAX_CHUNKS) return [];
  const delen: MediaChunk[] = [];
  for (let deel = 0; deel < totaal; deel += 1) {
    const start = deel * chunkBytes;
    delen.push({
      id: bestand.id,
      naam: bestand.naam,
      mime: bestand.mime,
      bytes: bytes.byteLength,
      deel,
      totaal,
      data: naarBase64(bytes.subarray(start, start + chunkBytes)),
    });
  }
  return delen;
}

interface Ontvangst {
  bytes: number;
  totaal: number;
  delen: Array<Uint8Array | undefined>;
  ontvangen: number;
}

export class MediaOntvanger {
  private readonly items = new Map<string, Ontvangst>();

  voegToe(chunk: MediaChunk): Uint8Array | null {
    if (!isMediaChunk(chunk)) return null;
    let item = this.items.get(chunk.id);
    if (!item || item.bytes !== chunk.bytes || item.totaal !== chunk.totaal) {
      item = {
        bytes: chunk.bytes,
        totaal: chunk.totaal,
        delen: new Array(chunk.totaal),
        ontvangen: 0,
      };
      this.items.set(chunk.id, item);
    }
    if (item.delen[chunk.deel]) return null;
    const bytes = vanBase64(chunk.data);
    if (!bytes) return null;
    item.delen[chunk.deel] = bytes;
    item.ontvangen += 1;
    if (item.ontvangen < item.totaal) return null;

    this.items.delete(chunk.id);
    const uit = new Uint8Array(item.bytes);
    let positie = 0;
    for (const deel of item.delen) {
      if (!deel || positie + deel.length > uit.length) return null;
      uit.set(deel, positie);
      positie += deel.length;
    }
    return positie === uit.length ? uit : null;
  }

  wis(): void {
    this.items.clear();
  }
}
