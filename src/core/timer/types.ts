/**
 * De timer bewaart tijdstempels, geen opgetelde seconden. Daardoor klopt de
 * klok na een slapende tab en na een herlaad. Deze types zijn de grens tussen
 * de spelleider, het scherm en de telefoon van een speler.
 */

export type TimerModus =
  | "aftellen"
  | "opbouwen"
  | "knop"
  | "bom"
  | "veiling";

export type TimerInteractie = "nee" | "stop" | "ja";

export type TimerStart = "handmatig" | "automatisch";

export type TimerWeergave = "groot" | "compact";

export type TimerStatus = "klaar" | "loopt" | "gepauzeerd" | "afgelopen";

export type TimerActie =
  | "start"
  | "pauze"
  | "reset"
  | "stop"
  | "verleng"
  | "verkort"
  | "straf"
  | "fase"
  | "beurt"
  | "vergrendel"
  | "bied"
  | "druk";

export interface TimerFase {
  duurMs: number;
  naam?: string;
}

export interface TimerDefinitie {
  toolId: string;
  toolNaam: string;
  naam: string;
  duurMs: number;
  aftellen: boolean;
  interactief: TimerInteractie;
  alarm: boolean;
  waarschuwingMs: number | null;
  fases: TimerFase[];
  start: TimerStart;
  geluid: boolean;
  weergave: TimerWeergave;
  verlengMs: number;
  perSpeler: boolean;
  modus: TimerModus;
  bomMinMs: number;
  bomMaxMs: number;
  bodStap: number;
  synchroniseer: boolean;
  verborgen: boolean;
  tijdAlsGeld: boolean;
  strafMs: number;
  /** Leesbare problemen die de spelleider vóór de start ziet. */
  problemen: string[];
}

export interface TimerState {
  versie: 1;
  status: TimerStatus;
  /** Verstreken tijd vóór de huidige loop. */
  verstrekenMs: number;
  /** Start van de huidige loop, of null bij pauze. */
  startOp: number | null;
  /** Extra tijd door verlengen, bieden of straf. Mag negatief zijn. */
  correctieMs: number;
  beurt: number;
  spelers: string[];
  /** Geheime duur bij Modus => Bom. Nooit naar een speler sturen. */
  bomDuurMs: number | null;
  winnaar: string | null;
  bod: number | null;
  alarmOp: number | null;
  vergrendeld: boolean;
  seed: number;
  revisie: number;
}

/** Wat een scherm of een speler mag zien. */
export interface TimerProjectie {
  versie: 1;
  id: string;
  naam: string;
  status: TimerStatus;
  modus: TimerModus;
  aftellen: boolean;
  /** Null als deze kijker de tijd niet mag zien. */
  restMs: number | null;
  totaalMs: number;
  /** 0 tot 1, hoe vol de balk is. */
  balk: number;
  fase: number;
  faseTotaal: number;
  faseNaam: string;
  waarschuwing: boolean;
  tijd: boolean;
  verborgen: boolean;
  interactief: TimerInteractie;
  vergrendeld: boolean;
  beurt: number;
  speler: string | null;
  spelersOver: number;
  winnaar: string | null;
  bod: number | null;
  /** Seconden die één bod toevoegt, voor de knop op de telefoon. */
  bodStap: number;
  alarm: boolean;
  /** Moment waarop restMs is berekend, zodat de kijker zelf verder telt. */
  klokOp: number;
  loopt: boolean;
  revisie: number;
}

export interface TimerSessie {
  versie: 1;
  toolId: string;
  state: TimerState;
}

const STATUSSEN: readonly TimerStatus[] = [
  "klaar",
  "loopt",
  "gepauzeerd",
  "afgelopen",
];

const MODUSSEN: readonly TimerModus[] = [
  "aftellen",
  "opbouwen",
  "knop",
  "bom",
  "veiling",
];

const INTERACTIES: readonly TimerInteractie[] = ["nee", "stop", "ja"];

const ACTIES: readonly TimerActie[] = [
  "start",
  "pauze",
  "reset",
  "stop",
  "verleng",
  "verkort",
  "straf",
  "fase",
  "beurt",
  "vergrendel",
  "bied",
  "druk",
];

export function isTimerActie(waarde: unknown): waarde is TimerActie {
  return ACTIES.includes(waarde as TimerActie);
}

function isRecord(waarde: unknown): waarde is Record<string, unknown> {
  return Boolean(waarde) && typeof waarde === "object" && !Array.isArray(waarde);
}

function isNaamlijst(waarde: unknown): waarde is string[] {
  return (
    Array.isArray(waarde) && waarde.every((item) => typeof item === "string")
  );
}

function isGetalOfNull(waarde: unknown): waarde is number | null {
  return waarde === null || (typeof waarde === "number" && Number.isFinite(waarde));
}

export function isTimerStatus(waarde: unknown): waarde is TimerStatus {
  return STATUSSEN.includes(waarde as TimerStatus);
}

export function isTimerModus(waarde: unknown): waarde is TimerModus {
  return MODUSSEN.includes(waarde as TimerModus);
}

export function isTimerInteractie(
  waarde: unknown,
): waarde is TimerInteractie {
  return INTERACTIES.includes(waarde as TimerInteractie);
}

export function isTimerState(waarde: unknown): waarde is TimerState {
  if (!isRecord(waarde)) return false;
  if (waarde.versie !== 1) return false;
  if (!isTimerStatus(waarde.status)) return false;
  if (!isNaamlijst(waarde.spelers)) return false;
  if (typeof waarde.vergrendeld !== "boolean") return false;
  if (!isGetalOfNull(waarde.bomDuurMs)) return false;
  if (!isGetalOfNull(waarde.alarmOp)) return false;
  if (waarde.winnaar !== null && typeof waarde.winnaar !== "string") {
    return false;
  }
  if (!isGetalOfNull(waarde.bod)) return false;
  return (
    typeof waarde.verstrekenMs === "number" &&
    Number.isFinite(waarde.verstrekenMs) &&
    (waarde.startOp === null ||
      (typeof waarde.startOp === "number" &&
        Number.isFinite(waarde.startOp))) &&
    typeof waarde.correctieMs === "number" &&
    Number.isFinite(waarde.correctieMs) &&
    typeof waarde.beurt === "number" &&
    typeof waarde.seed === "number" &&
    typeof waarde.revisie === "number"
  );
}

export function isTimerProjectie(waarde: unknown): waarde is TimerProjectie {
  if (!isRecord(waarde)) return false;
  if (waarde.versie !== 1) return false;
  if (!isTimerStatus(waarde.status)) return false;
  if (!isTimerModus(waarde.modus)) return false;
  if (!isTimerInteractie(waarde.interactief)) return false;
  if (!isGetalOfNull(waarde.restMs)) return false;
  return (
    typeof waarde.id === "string" &&
    typeof waarde.naam === "string" &&
    typeof waarde.aftellen === "boolean" &&
    typeof waarde.totaalMs === "number" &&
    typeof waarde.balk === "number" &&
    typeof waarde.fase === "number" &&
    typeof waarde.faseTotaal === "number" &&
    typeof waarde.faseNaam === "string" &&
    typeof waarde.waarschuwing === "boolean" &&
    typeof waarde.tijd === "boolean" &&
    typeof waarde.verborgen === "boolean" &&
    typeof waarde.vergrendeld === "boolean" &&
    typeof waarde.beurt === "number" &&
    (waarde.speler === null || typeof waarde.speler === "string") &&
    typeof waarde.spelersOver === "number" &&
    (waarde.winnaar === null || typeof waarde.winnaar === "string") &&
    isGetalOfNull(waarde.bod) &&
    typeof waarde.bodStap === "number" &&
    typeof waarde.alarm === "boolean" &&
    typeof waarde.klokOp === "number" &&
    typeof waarde.loopt === "boolean" &&
    typeof waarde.revisie === "number"
  );
}

export function isTimerSessie(waarde: unknown): waarde is TimerSessie {
  if (!isRecord(waarde)) return false;
  return (
    waarde.versie === 1 &&
    typeof waarde.toolId === "string" &&
    isTimerState(waarde.state)
  );
}
