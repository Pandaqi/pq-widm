/**
 * Het hoofdkwartier: een controlekamer met kanalen. Elk kanaal kan een camera,
 * een scherm, een chat, een notitie en een status hebben. De spelleider ziet
 * alles, een deelnemer ziet alleen wat hij nodig heeft.
 *
 * De staat is het echte document. De definitie uit het `.widm`-bestand vult
 * hem bij de start en is daarna alleen nog een beginpunt. Zo kan de host
 * tijdens de avond alles blijven aanpassen.
 */

export type HoofdkwartierStatus = "open" | "gesloten";
export type HoofdkwartierBron = "camera" | "scherm" | "beide";
export type HoofdkwartierSoort = "speler" | "host" | "systeem";
export type HoofdkwartierUitslag =
  | "ok"
  | "leeg"
  | "teLang"
  | "maximum"
  | "gesloten"
  | "onbekend"
  | "vol"
  | "uit"
  | "nietJouw";

export interface HoofdkwartierKanaalDefinitie {
  id: string;
  naam: string;
  bron: HoofdkwartierBron;
  camera: boolean;
  audio: boolean;
  chat: boolean;
  notitie: string;
  statussen: string[];
  spelers: string[];
  opnemen: boolean;
  kleur: string;
  /** 0 betekent onbeperkt. */
  apparaten: number;
}

export interface HoofdkwartierInstellingen {
  video: boolean;
  audio: boolean;
  opnemen: boolean;
  indicator: boolean;
  /** Milliseconden. 0 betekent onbeperkt. */
  maxDuur: number;
  kwaliteit: string;
  breedte: number;
  hoogte: number;
  fps: number;
  /** 0 betekent automatisch. */
  kolommen: number;
  tegel: string;
  toonLabels: boolean;
  toonKlok: boolean;
  toonStatus: boolean;
  chat: boolean;
  notities: boolean;
  zelfkiezen: boolean;
  opslag: boolean;
  raster: boolean;
  /** 0 betekent onbeperkt. */
  maxTekens: number;
  /** 0 betekent alles. */
  geschiedenis: number;
  /** 0 betekent onbeperkt. */
  maxOpnames: number;
  welkom: string;
}

export interface HoofdkwartierDefinitie extends HoofdkwartierInstellingen {
  toolId: string;
  toolNaam: string;
  naam: string;
  kanalen: HoofdkwartierKanaalDefinitie[];
  problemen: string[];
}

export interface HoofdkwartierKanaalStand {
  id: string;
  naam: string;
  bron: HoofdkwartierBron;
  camera: boolean;
  audio: boolean;
  chat: boolean;
  notitie: string;
  statussen: string[];
  spelers: string[];
  opnemen: boolean;
  kleur: string;
  /** 0 betekent onbeperkt. */
  apparaten: number;
  /** De status van dit moment, gekozen uit `statussen` of vrij ingevuld. */
  status: string;
}

export interface HoofdkwartierApparaat {
  apparaatId: string;
  peerId: string;
  naam: string;
  kanaalId: string;
  bron: "camera" | "scherm";
  video: boolean;
  audio: boolean;
  status: string;
  notitie: string;
  sinds: number;
  laatste: number;
}

export interface HoofdkwartierBericht {
  id: string;
  kanaalId: string;
  soort: HoofdkwartierSoort;
  van: string | null;
  tekst: string;
  tijd: number;
}

export interface HoofdkwartierOpname {
  id: string;
  kanaalId: string | null;
  door: string;
  gestartOp: number;
  gestoptOp: number | null;
  duurMs: number;
  bytes: number;
  bestandsnaam: string;
  formaat: string;
}

export interface HoofdkwartierState {
  versie: 1;
  toolId: string;
  status: HoofdkwartierStatus;
  naam: string;
  instellingen: HoofdkwartierInstellingen;
  kanalen: Record<string, HoofdkwartierKanaalStand>;
  volgorde: string[];
  apparaten: Record<string, HoofdkwartierApparaat>;
  berichten: HoofdkwartierBericht[];
  opnames: HoofdkwartierOpname[];
  gewistOp: number | null;
  gestartOp: number;
  revisie: number;
}

export interface HoofdkwartierSessie {
  versie: 1;
  toolId: string;
  state: HoofdkwartierState;
}

export interface HoofdkwartierKanaalToevoer {
  naam: string;
  bron?: HoofdkwartierBron;
  camera?: boolean;
  audio?: boolean;
  chat?: boolean;
  notitie?: string;
  statussen?: string[];
  spelers?: string[];
  opnemen?: boolean;
  kleur?: string;
  apparaten?: number;
  status?: string;
}

export interface HoofdkwartierApparaatInvoer {
  apparaatId: string;
  peerId: string;
  naam: string;
  kanaalId: string;
  bron: "camera" | "scherm";
  video: boolean;
  audio: boolean;
}

export interface HoofdkwartierApparaatProjectie {
  apparaatId: string;
  naam: string;
  bron: "camera" | "scherm";
  video: boolean;
  audio: boolean;
  status: string;
}

export interface HoofdkwartierBerichtProjectie {
  id: string;
  kanaalId: string;
  soort: HoofdkwartierSoort;
  van: string | null;
  tekst: string;
  tijd: number;
  eigen: boolean;
}

export interface HoofdkwartierKanaalProjectie {
  id: string;
  naam: string;
  bron: HoofdkwartierBron;
  camera: boolean;
  audio: boolean;
  chat: boolean;
  notitie: string;
  statussen: string[];
  spelers: string[];
  opnemen: boolean;
  kleur: string;
  status: string;
  apparaten: HoofdkwartierApparaatProjectie[];
  berichten: HoofdkwartierBerichtProjectie[];
}

export interface HoofdkwartierJij {
  apparaatId: string;
  kanaalId: string;
  naam: string;
  bron: "camera" | "scherm";
  video: boolean;
  audio: boolean;
  status: string;
}

export interface HoofdkwartierProjectie {
  versie: 1;
  id: string;
  naam: string;
  status: HoofdkwartierStatus;
  kanalen: HoofdkwartierKanaalProjectie[];
  mededelingen: HoofdkwartierBerichtProjectie[];
  jij: HoofdkwartierJij | null;
  zelfkiezen: boolean;
  chat: boolean;
  notities: boolean;
  video: boolean;
  audio: boolean;
  opnemen: boolean;
  opslag: boolean;
  welkom: string;
  kolommen: number;
  tegel: string;
  toonLabels: boolean;
  toonKlok: boolean;
  toonStatus: boolean;
  indicator: boolean;
  raster: boolean;
  kwaliteit: string;
  breedte: number;
  hoogte: number;
  fps: number;
  maxTekens: number;
  maxDuur: number;
  /** Kanalen met een lopende opname. `null` is het hele raster. */
  opnamesActief: (string | null)[];
  revisie: number;
}

function isRecord(waarde: unknown): waarde is Record<string, unknown> {
  return Boolean(waarde) && typeof waarde === "object" && !Array.isArray(waarde);
}

function isGetal(waarde: unknown): waarde is number {
  return typeof waarde === "number" && Number.isFinite(waarde);
}

function isTekst(waarde: unknown): waarde is string {
  return typeof waarde === "string";
}

function isBron(waarde: unknown): waarde is HoofdkwartierBron {
  return waarde === "camera" || waarde === "scherm" || waarde === "beide";
}

function isKanaalStand(waarde: unknown): waarde is HoofdkwartierKanaalStand {
  if (!isRecord(waarde)) return false;
  return (
    isTekst(waarde.id) &&
    isTekst(waarde.naam) &&
    isBron(waarde.bron) &&
    typeof waarde.camera === "boolean" &&
    typeof waarde.audio === "boolean" &&
    typeof waarde.chat === "boolean" &&
    isTekst(waarde.notitie) &&
    Array.isArray(waarde.statussen) &&
    waarde.statussen.every(isTekst) &&
    Array.isArray(waarde.spelers) &&
    waarde.spelers.every(isTekst) &&
    typeof waarde.opnemen === "boolean" &&
    isTekst(waarde.kleur) &&
    isGetal(waarde.apparaten) &&
    isTekst(waarde.status)
  );
}

function isApparaat(waarde: unknown): waarde is HoofdkwartierApparaat {
  if (!isRecord(waarde)) return false;
  return (
    isTekst(waarde.apparaatId) &&
    isTekst(waarde.peerId) &&
    isTekst(waarde.naam) &&
    isTekst(waarde.kanaalId) &&
    (waarde.bron === "camera" || waarde.bron === "scherm") &&
    typeof waarde.video === "boolean" &&
    typeof waarde.audio === "boolean" &&
    isTekst(waarde.status) &&
    isTekst(waarde.notitie) &&
    isGetal(waarde.sinds) &&
    isGetal(waarde.laatste)
  );
}

function isBericht(waarde: unknown): waarde is HoofdkwartierBericht {
  if (!isRecord(waarde)) return false;
  return (
    isTekst(waarde.id) &&
    isTekst(waarde.kanaalId) &&
    (waarde.soort === "speler" ||
      waarde.soort === "host" ||
      waarde.soort === "systeem") &&
    (waarde.van === null || isTekst(waarde.van)) &&
    isTekst(waarde.tekst) &&
    isGetal(waarde.tijd)
  );
}

function isOpname(waarde: unknown): waarde is HoofdkwartierOpname {
  if (!isRecord(waarde)) return false;
  return (
    isTekst(waarde.id) &&
    (waarde.kanaalId === null || isTekst(waarde.kanaalId)) &&
    isTekst(waarde.door) &&
    isGetal(waarde.gestartOp) &&
    (waarde.gestoptOp === null || isGetal(waarde.gestoptOp)) &&
    isGetal(waarde.duurMs) &&
    isGetal(waarde.bytes) &&
    isTekst(waarde.bestandsnaam) &&
    isTekst(waarde.formaat)
  );
}

function isInstellingen(waarde: unknown): waarde is HoofdkwartierInstellingen {
  if (!isRecord(waarde)) return false;
  for (const sleutel of [
    "video",
    "audio",
    "opnemen",
    "indicator",
    "toonLabels",
    "toonKlok",
    "toonStatus",
    "chat",
    "notities",
    "zelfkiezen",
    "opslag",
    "raster",
  ]) {
    if (typeof waarde[sleutel] !== "boolean") return false;
  }
  for (const sleutel of [
    "maxDuur",
    "breedte",
    "hoogte",
    "fps",
    "kolommen",
    "maxTekens",
    "geschiedenis",
    "maxOpnames",
  ]) {
    if (!isGetal(waarde[sleutel])) return false;
  }
  return (
    isTekst(waarde.kwaliteit) &&
    isTekst(waarde.tegel) &&
    isTekst(waarde.welkom)
  );
}

export function isHoofdkwartierState(
  waarde: unknown,
): waarde is HoofdkwartierState {
  if (!isRecord(waarde)) return false;
  if (waarde.versie !== 1) return false;
  if (waarde.status !== "open" && waarde.status !== "gesloten") return false;
  if (!isTekst(waarde.toolId) || !isTekst(waarde.naam)) return false;
  if (!isInstellingen(waarde.instellingen)) return false;
  if (!isRecord(waarde.kanalen) || !isRecord(waarde.apparaten)) return false;
  if (!Object.values(waarde.kanalen).every(isKanaalStand)) return false;
  if (!Object.values(waarde.apparaten).every(isApparaat)) return false;
  if (!Array.isArray(waarde.volgorde) || !waarde.volgorde.every(isTekst)) {
    return false;
  }
  if (!Array.isArray(waarde.berichten) || !waarde.berichten.every(isBericht)) {
    return false;
  }
  if (!Array.isArray(waarde.opnames) || !waarde.opnames.every(isOpname)) {
    return false;
  }
  if (waarde.gewistOp !== null && !isGetal(waarde.gewistOp)) return false;
  return isGetal(waarde.gestartOp) && isGetal(waarde.revisie);
}

export function isHoofdkwartierProjectie(
  waarde: unknown,
): waarde is HoofdkwartierProjectie {
  if (!isRecord(waarde)) return false;
  if (waarde.versie !== 1) return false;
  if (waarde.status !== "open" && waarde.status !== "gesloten") return false;
  if (!Array.isArray(waarde.kanalen) || !Array.isArray(waarde.mededelingen)) {
    return false;
  }
  if (!isGetal(waarde.revisie)) return false;
  if (
    !Array.isArray(waarde.opnamesActief) ||
    !waarde.opnamesActief.every(
      (item) => item === null || typeof item === "string",
    )
  ) {
    return false;
  }
  if (
    typeof waarde.video !== "boolean" ||
    typeof waarde.audio !== "boolean" ||
    typeof waarde.opnemen !== "boolean" ||
    typeof waarde.opslag !== "boolean"
  ) {
    return false;
  }
  for (const kanaal of waarde.kanalen) {
    if (!isRecord(kanaal)) return false;
    if (
      !isTekst(kanaal.id) ||
      !isTekst(kanaal.naam) ||
      !isBron(kanaal.bron) ||
      !Array.isArray(kanaal.statussen) ||
      !Array.isArray(kanaal.spelers) ||
      !Array.isArray(kanaal.apparaten) ||
      !Array.isArray(kanaal.berichten)
    ) {
      return false;
    }
  }
  return waarde.jij === null || (isRecord(waarde.jij) && isTekst(waarde.jij.naam));
}

export function isHoofdkwartierSessie(
  waarde: unknown,
): waarde is HoofdkwartierSessie {
  if (!isRecord(waarde)) return false;
  return (
    waarde.versie === 1 &&
    isTekst(waarde.toolId) &&
    isHoofdkwartierState(waarde.state)
  );
}
