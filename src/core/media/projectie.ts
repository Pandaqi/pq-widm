/**
 * De media die een scherm nodig heeft. Alleen de definitie en de stand, nooit
 * de pakketcode of de mol. De beelden komen over de kamer of uit een lokale
 * kopie van het pakket.
 */
import { isExterneMedia } from "./formaten";
import type { MediaDefinitie, MediaState, FotomuurItem } from "./types";
import {
  isFotomuurItem,
  isMediaMoment,
  isMediaSfeer,
  isMediaState,
} from "./types";
import { isMediaBestand, type MediaBestand } from "./overdracht";

export interface MediaProjectie {
  versie: 1;
  definitie: MediaDefinitie;
  stand: MediaState;
  /** De id van het pakket op het apparaat van de spelleider. */
  installatieId?: string;
  /** De id van het pakket, als het op dit scherm ook is geïnstalleerd. */
  pakketId?: string;
  /** De foto's en video's voor de fotomuur, met een eerlijke alt-tekst. */
  fotomuur?: FotomuurItem[];
  /** Wat het scherm over de kamer krijgt. */
  bestanden?: MediaBestand[];
  /** Het aantal inzendingen, ook als het scherm er maar een deel toont. */
  fotomuurTotaal?: number;
}

/** Houd de projectie ruim onder het kamerbericht van 64 KB. */
export const MEDIA_PROJECTIE_MAX_BYTES = 40 * 1024;

function isRecord(waarde: unknown): waarde is Record<string, unknown> {
  return Boolean(waarde) && typeof waarde === "object" && !Array.isArray(waarde);
}

function isGetal(waarde: unknown): waarde is number {
  return typeof waarde === "number" && Number.isFinite(waarde);
}

function isTeksLijst(waarde: unknown): waarde is string[] {
  return Array.isArray(waarde) && waarde.every((item) => typeof item === "string");
}

export function isMediaDefinitie(waarde: unknown): waarde is MediaDefinitie {
  if (!isRecord(waarde)) return false;
  return (
    typeof waarde.toolId === "string" &&
    typeof waarde.naam === "string" &&
    typeof waarde.leader === "string" &&
    typeof waarde.muziek === "string" &&
    typeof waarde.geluid === "string" &&
    typeof waarde.ondertitels === "string" &&
    isGetal(waarde.volume) &&
    isMediaSfeer(waarde.sfeer) &&
    isGetal(waarde.duur) &&
    typeof waarde.automatisch === "boolean" &&
    typeof waarde.loop === "boolean" &&
    (waarde.doel === "Scherm" ||
      waarde.doel === "Spelleider" ||
      waarde.doel === "Beide") &&
    Array.isArray(waarde.momenten) &&
    waarde.momenten.every(isMediaMoment) &&
    isTeksLijst(waarde.problemen) &&
    isTeksLijst(waarde.waarschuwingen)
  );
}

export function isMediaProjectie(waarde: unknown): waarde is MediaProjectie {
  if (!isRecord(waarde)) return false;
  return (
    waarde.versie === 1 &&
    isMediaDefinitie(waarde.definitie) &&
    isMediaState(waarde.stand) &&
    (waarde.installatieId === undefined ||
      typeof waarde.installatieId === "string") &&
    (waarde.pakketId === undefined || typeof waarde.pakketId === "string") &&
    (waarde.fotomuur === undefined ||
      (Array.isArray(waarde.fotomuur) &&
        waarde.fotomuur.every(isFotomuurItem))) &&
    (waarde.bestanden === undefined ||
      (Array.isArray(waarde.bestanden) &&
        waarde.bestanden.every(isMediaBestand))) &&
    (waarde.fotomuurTotaal === undefined ||
      (isGetal(waarde.fotomuurTotaal) && waarde.fotomuurTotaal >= 0))
  );
}

export function maakMediaProjectie(
  definitie: MediaDefinitie,
  stand: MediaState,
  opties: {
    installatieId?: string;
    pakketId?: string;
    fotomuur?: FotomuurItem[];
    bestanden?: MediaBestand[];
    fotomuurTotaal?: number;
  } = {},
): MediaProjectie {
  return {
    versie: 1,
    definitie,
    stand,
    ...(opties.installatieId ? { installatieId: opties.installatieId } : {}),
    ...(opties.pakketId ? { pakketId: opties.pakketId } : {}),
    ...(opties.fotomuur ? { fotomuur: opties.fotomuur } : {}),
    ...(opties.bestanden ? { bestanden: opties.bestanden } : {}),
    ...(opties.fotomuurTotaal !== undefined
      ? { fotomuurTotaal: opties.fotomuurTotaal }
      : {}),
  };
}

function bytesVan(waarde: unknown): number {
  try {
    return new TextEncoder().encode(JSON.stringify(waarde)).byteLength;
  } catch {
    return Number.POSITIVE_INFINITY;
  }
}

function bestandIdVoorItem(item: FotomuurItem): string {
  return item.bron === "inzending"
    ? `inzending:${item.id}`
    : `pakket:${item.bron}`;
}

function vasteBestandIds(definitie: MediaDefinitie): Set<string> {
  const uit = new Set<string>();
  for (const pad of [
    definitie.leader,
    definitie.muziek,
    definitie.geluid,
    definitie.ondertitels,
  ]) {
    if (pad && !isExterneMedia(pad)) uit.add(`pakket:${pad}`);
  }
  for (const moment of definitie.momenten) {
    for (const pad of [moment.beeld, moment.video]) {
      if (pad && !isExterneMedia(pad)) uit.add(`pakket:${pad}`);
    }
  }
  return uit;
}

/**
 * Knipt de fotomuur in tot de projectie in één kamerbericht past. De nieuwste
 * inzendingen blijven staan en het totaal blijft zichtbaar voor een melding.
 */
export function begrensMediaProjectie(
  projectie: MediaProjectie,
  maxBytes = MEDIA_PROJECTIE_MAX_BYTES,
): MediaProjectie {
  const totaal = projectie.fotomuurTotaal ?? projectie.fotomuur?.length ?? 0;
  let fotomuur = [...(projectie.fotomuur ?? [])];
  const vast = vasteBestandIds(projectie.definitie);
  const alleBestanden = [...(projectie.bestanden ?? [])];

  const maak = (): MediaProjectie => {
    const nodig = new Set(vast);
    for (const item of fotomuur) nodig.add(bestandIdVoorItem(item));
    return {
      ...projectie,
      fotomuur,
      bestanden: alleBestanden.filter((bestand) => nodig.has(bestand.id)),
      fotomuurTotaal: totaal,
    };
  };

  let uit = maak();
  while (fotomuur.length > 0 && bytesVan(uit) > maxBytes) {
    fotomuur = fotomuur.slice(1);
    uit = maak();
  }
  return uit;
}
