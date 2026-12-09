/**
 * De media-tool: een leader, muziek, ondertitels en sfeer op het scherm.
 * De definitie komt uit het pakket, de stand uit de sessie. De projectie leest
 * alleen de momentopname, nooit het hele pakket.
 */

export type MediaSfeer = "donker" | "neutraal" | "fel" | "rood" | "groen";
export type MediaDoel = "Scherm" | "Spelleider" | "Beide";
export type MediaMomentSoort =
  | "Molbrief"
  | "Fotomuur"
  | "RoodGroen"
  | "Countdown";

export type MediaSoort = "video" | "audio" | "ondertitel" | "beeld";

export interface MediaMoment {
  id: string;
  naam: string;
  soort: MediaMomentSoort;
  beeld: string;
  video: string;
  tekst: string;
  alt: string;
  /** Milliseconden na de start waarop dit moment opengaat. -1 is handmatig. */
  op: number;
  /** Milliseconden dat het moment blijft staan. 0 is tot de host sluit. */
  duur: number;
}

export interface MediaDefinitie {
  toolId: string;
  naam: string;
  leader: string;
  muziek: string;
  geluid: string;
  volume: number;
  ondertitels: string;
  sfeer: MediaSfeer;
  duur: number;
  automatisch: boolean;
  loop: boolean;
  doel: MediaDoel;
  momenten: MediaMoment[];
  problemen: string[];
  waarschuwingen: string[];
}

export interface MediaCue {
  start: number;
  eind: number;
  tekst: string;
}

export interface MediaLogregel {
  tijd: number;
  tekst: string;
}

export interface MediaState {
  versie: 1;
  toolId: string;
  bezig: boolean;
  gepauzeerd: boolean;
  zwart: boolean;
  /** Id van het zichtbare moment, of null voor de leader. */
  actief: string | null;
  /** De browser wacht op één klik voordat geluid mag starten. */
  wachtOpStart: boolean;
  /** Verstreken milliseconden. */
  tijd: number;
  /** Het moment waarop de klok voor het laatst liep, of null bij pauze. */
  lopendSinds: number | null;
  ondertitels: boolean;
  sfeer: MediaSfeer;
  geopend: string[];
  /** Wanneer elk geopend moment openging, in milliseconden. */
  momentSinds: Record<string, number>;
  log: MediaLogregel[];
  revisie: number;
}

export interface MediaUitkomst {
  state: MediaState;
  ok: boolean;
  bericht?: string;
}

export interface MediaKleuren {
  achtergrond: string;
  tekst: string;
  accent: string;
}

export interface MediaSamenvatting {
  tijd: number;
  bezig: boolean;
  gepauzeerd: boolean;
  zwart: boolean;
  wachtOpStart: boolean;
  sfeer: MediaSfeer;
  kleuren: MediaKleuren;
  moment: MediaMoment | null;
  /** 0 tot 1, of 0 als de media geen duur heeft. */
  voortgang: number;
  ondertitel: string;
}

export interface MediaPlaatsaanduiding {
  pad: string;
  soort: MediaSoort | "onbekend";
  bestandsnaam: string;
  melding: string;
}

export interface FotomuurItem {
  id: string;
  speler: string;
  bestandsnaam: string;
  soort: "beeld" | "video";
  alt: string;
  bron: string;
}

export function isFotomuurItem(waarde: unknown): waarde is FotomuurItem {
  if (!isRecord(waarde)) return false;
  return (
    typeof waarde.id === "string" &&
    typeof waarde.speler === "string" &&
    typeof waarde.bestandsnaam === "string" &&
    (waarde.soort === "beeld" || waarde.soort === "video") &&
    typeof waarde.alt === "string" &&
    typeof waarde.bron === "string"
  );
}

function isRecord(waarde: unknown): waarde is Record<string, unknown> {
  return Boolean(waarde) && typeof waarde === "object" && !Array.isArray(waarde);
}

function isGetal(waarde: unknown): waarde is number {
  return typeof waarde === "number" && Number.isFinite(waarde);
}

export function isMediaSfeer(waarde: unknown): waarde is MediaSfeer {
  return (
    waarde === "donker" ||
    waarde === "neutraal" ||
    waarde === "fel" ||
    waarde === "rood" ||
    waarde === "groen"
  );
}

export function isMediaDoel(waarde: unknown): waarde is MediaDoel {
  return waarde === "Scherm" || waarde === "Spelleider" || waarde === "Beide";
}

export function isMediaMomentSoort(waarde: unknown): waarde is MediaMomentSoort {
  return (
    waarde === "Molbrief" ||
    waarde === "Fotomuur" ||
    waarde === "RoodGroen" ||
    waarde === "Countdown"
  );
}

export function isMediaMoment(waarde: unknown): waarde is MediaMoment {
  if (!isRecord(waarde)) return false;
  return (
    typeof waarde.id === "string" &&
    typeof waarde.naam === "string" &&
    isMediaMomentSoort(waarde.soort) &&
    typeof waarde.beeld === "string" &&
    typeof waarde.video === "string" &&
    typeof waarde.tekst === "string" &&
    typeof waarde.alt === "string" &&
    isGetal(waarde.op) &&
    isGetal(waarde.duur)
  );
}

export function isMediaState(waarde: unknown): waarde is MediaState {
  if (!isRecord(waarde)) return false;
  if (waarde.versie !== 1 || typeof waarde.toolId !== "string") return false;
  if (
    typeof waarde.bezig !== "boolean" ||
    typeof waarde.gepauzeerd !== "boolean" ||
    typeof waarde.zwart !== "boolean" ||
    typeof waarde.wachtOpStart !== "boolean" ||
    typeof waarde.ondertitels !== "boolean" ||
    !isGetal(waarde.tijd) ||
    !isGetal(waarde.revisie) ||
    !isMediaSfeer(waarde.sfeer) ||
    (waarde.actief !== null && typeof waarde.actief !== "string") ||
    (waarde.lopendSinds !== null && !isGetal(waarde.lopendSinds))
  ) {
    return false;
  }
  if (waarde.momentSinds !== undefined) {
    if (!isRecord(waarde.momentSinds)) return false;
    for (const waardePerMoment of Object.values(waarde.momentSinds)) {
      if (!isGetal(waardePerMoment)) return false;
    }
  }
  return (
    Array.isArray(waarde.geopend) &&
    waarde.geopend.every((item) => typeof item === "string") &&
    Array.isArray(waarde.log)
  );
}

export function isMediaSessie(
  waarde: unknown,
): waarde is { versie: 1; toolId: string; state: MediaState } {
  if (!isRecord(waarde)) return false;
  return (
    waarde.versie === 1 &&
    typeof waarde.toolId === "string" &&
    isMediaState(waarde.state)
  );
}
