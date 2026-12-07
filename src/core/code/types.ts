/**
 * De code-tool: sloten met een juist antwoord, pogingen, hints en een reeks.
 * Deze types zijn de grens tussen de spelleider, het scherm en de telefoon.
 * Het juiste antwoord staat in de definitie en nooit in een projectie.
 */

export type CodeType = "tekst" | "getal";
export type CodeSpaties = "negeren" | "behouden";
export type CodeGeluid = "goed" | "fout" | "alarm" | "geen";
export type CodeAfsluiten = "automatisch" | "handmatig";
export type CodeFase = "invoer" | "vrijgave" | "einde" | "klaar";
export type CodeUitslag = "goed" | "fout" | "einde";
export type CodeStatus = "bezig" | "klaar";

export interface CodeSlot {
  id: string;
  naam: string;
  kop: string;
  tekst: string;
  type: CodeType;
  /** De juiste antwoorden, één per veld. Nooit naar een speler sturen. */
  delen: string[];
  /** Aantal invoervelden. Bij Samenvoegen is dit één veld. */
  velden: number;
  labels: string[];
  placeholders: string[];
  opmerkingen: string[];
  samenvoegen: boolean;
  scheidingsteken: string;
  /** 0 betekent onbeperkt. */
  pogingen: number;
  hint: string;
  /** Vanaf deze foutpoging is de hint zichtbaar. */
  hintNa: number;
  toonLengte: boolean;
  feedbackGoed: string;
  feedbackFout: string;
  vrijgave: string;
  volgende: string | null;
  /** Null betekent de standaard van de hele tool. */
  geluid: CodeGeluid | null;
  stopTimer: string | null;
  scherm: string | null;
  knop: string;
  einde: string;
  leestekens: boolean;
  spaties: CodeSpaties;
  /** Verwachte lengte per invoerveld, voor ToonLengte. */
  lengtes: number[];
}

export interface CodeDefinitie {
  toolId: string;
  toolNaam: string;
  naam: string;
  volgorde: string[];
  slots: CodeSlot[];
  mastercode: string;
  geluid: boolean;
  afsluiten: CodeAfsluiten;
  thema?: string;
  /** Leesbare problemen die de spelleider vóór de start ziet. */
  problemen: string[];
}

export interface CodeSlotStand {
  pogingen: number;
  opgelost: boolean;
  mislukt: boolean;
}

export interface CodeState {
  versie: 1;
  status: CodeStatus;
  fase: CodeFase;
  /** Id van het slot dat nu vooraan staat. */
  actief: string;
  slots: Record<string, CodeSlotStand>;
  laatsteUitslag: CodeUitslag | null;
  /** Telt elke beoordeling, zodat de telefoon feedback maar één keer speelt. */
  poging: number;
  masterGebruikt: number;
  stopTimer: string | null;
  stopTimerOp: number | null;
  revisie: number;
}

export interface CodeSessie {
  versie: 1;
  toolId: string;
  state: CodeState;
}

/** Wat een scherm of een speler mag zien. Zonder antwoorden. */
export interface CodeProjectieSlot {
  id: string;
  naam: string;
  kop: string;
  tekst: string;
  type: CodeType;
  velden: number;
  labels: string[];
  placeholders: string[];
  opmerkingen: string[];
  samenvoegen: boolean;
  scheidingsteken: string;
  knop: string;
  toonLengte: boolean;
  lengtes: number[];
  pogingen: number;
  pogingenGebruikt: number;
  /** Null betekent onbeperkt. */
  pogingenOver: number | null;
  hint: string;
  hintZichtbaar: boolean;
  hintNa: number;
  feedbackGoed: string;
  feedbackFout: string;
  vrijgave: string;
  einde: string;
  geluid: CodeGeluid | null;
  scherm: string | null;
}

export interface CodeProjectie {
  versie: 1;
  id: string;
  naam: string;
  status: CodeStatus;
  fase: CodeFase;
  nummer: number;
  totaal: number;
  slot: CodeProjectieSlot | null;
  opgelost: string[];
  laatsteUitslag: CodeUitslag | null;
  poging: number;
  geluidAan: boolean;
  revisie: number;
}

const TYPES: readonly CodeType[] = ["tekst", "getal"];
const SPATIES: readonly CodeSpaties[] = ["negeren", "behouden"];
const GELUIDEN: readonly CodeGeluid[] = ["goed", "fout", "alarm", "geen"];
const AFSLUITEN: readonly CodeAfsluiten[] = ["automatisch", "handmatig"];
const FASES: readonly CodeFase[] = ["invoer", "vrijgave", "einde", "klaar"];
const UITSLAGEN: readonly CodeUitslag[] = ["goed", "fout", "einde"];

function isRecord(waarde: unknown): waarde is Record<string, unknown> {
  return Boolean(waarde) && typeof waarde === "object" && !Array.isArray(waarde);
}

function isNaamlijst(waarde: unknown): waarde is string[] {
  return (
    Array.isArray(waarde) && waarde.every((item) => typeof item === "string")
  );
}

function isGetal(waarde: unknown): waarde is number {
  return typeof waarde === "number" && Number.isFinite(waarde);
}

export function isCodeType(waarde: unknown): waarde is CodeType {
  return TYPES.includes(waarde as CodeType);
}

export function isCodeSpaties(waarde: unknown): waarde is CodeSpaties {
  return SPATIES.includes(waarde as CodeSpaties);
}

export function isCodeGeluid(waarde: unknown): waarde is CodeGeluid {
  return GELUIDEN.includes(waarde as CodeGeluid);
}

export function isCodeAfsluiten(waarde: unknown): waarde is CodeAfsluiten {
  return AFSLUITEN.includes(waarde as CodeAfsluiten);
}

export function isCodeFase(waarde: unknown): waarde is CodeFase {
  return FASES.includes(waarde as CodeFase);
}

export function isCodeState(waarde: unknown): waarde is CodeState {
  if (!isRecord(waarde)) return false;
  if (waarde.versie !== 1) return false;
  if (waarde.status !== "bezig" && waarde.status !== "klaar") return false;
  if (!isCodeFase(waarde.fase)) return false;
  if (typeof waarde.actief !== "string") return false;
  if (!isRecord(waarde.slots)) return false;
  for (const stand of Object.values(waarde.slots)) {
    if (!isRecord(stand)) return false;
    if (
      !isGetal(stand.pogingen) ||
      typeof stand.opgelost !== "boolean" ||
      typeof stand.mislukt !== "boolean"
    ) {
      return false;
    }
  }
  if (
    waarde.laatsteUitslag !== null &&
    !UITSLAGEN.includes(waarde.laatsteUitslag as CodeUitslag)
  ) {
    return false;
  }
  if (waarde.stopTimer !== null && typeof waarde.stopTimer !== "string") {
    return false;
  }
  if (waarde.stopTimerOp !== null && !isGetal(waarde.stopTimerOp)) return false;
  return (
    isGetal(waarde.poging) &&
    isGetal(waarde.masterGebruikt) &&
    isGetal(waarde.revisie)
  );
}

function isProjectieSlot(waarde: unknown): waarde is CodeProjectieSlot {
  if (!isRecord(waarde)) return false;
  if (!isCodeType(waarde.type)) return false;
  if (
    waarde.geluid !== null &&
    !GELUIDEN.includes(waarde.geluid as CodeGeluid)
  ) {
    return false;
  }
  if (waarde.scherm !== null && typeof waarde.scherm !== "string") return false;
  if (waarde.pogingenOver !== null && !isGetal(waarde.pogingenOver)) {
    return false;
  }
  return (
    typeof waarde.id === "string" &&
    typeof waarde.naam === "string" &&
    typeof waarde.kop === "string" &&
    typeof waarde.tekst === "string" &&
    isGetal(waarde.velden) &&
    isNaamlijst(waarde.labels) &&
    isNaamlijst(waarde.placeholders) &&
    isNaamlijst(waarde.opmerkingen) &&
    typeof waarde.samenvoegen === "boolean" &&
    typeof waarde.scheidingsteken === "string" &&
    typeof waarde.knop === "string" &&
    typeof waarde.toonLengte === "boolean" &&
    Array.isArray(waarde.lengtes) &&
    waarde.lengtes.every((lengte) => isGetal(lengte)) &&
    isGetal(waarde.pogingen) &&
    isGetal(waarde.pogingenGebruikt) &&
    typeof waarde.hint === "string" &&
    typeof waarde.hintZichtbaar === "boolean" &&
    isGetal(waarde.hintNa) &&
    typeof waarde.feedbackGoed === "string" &&
    typeof waarde.feedbackFout === "string" &&
    typeof waarde.vrijgave === "string" &&
    typeof waarde.einde === "string"
  );
}

export function isCodeProjectie(waarde: unknown): waarde is CodeProjectie {
  if (!isRecord(waarde)) return false;
  if (waarde.versie !== 1) return false;
  if (waarde.status !== "bezig" && waarde.status !== "klaar") return false;
  if (!isCodeFase(waarde.fase)) return false;
  if (waarde.slot !== null && !isProjectieSlot(waarde.slot)) return false;
  if (
    waarde.laatsteUitslag !== null &&
    !UITSLAGEN.includes(waarde.laatsteUitslag as CodeUitslag)
  ) {
    return false;
  }
  return (
    typeof waarde.id === "string" &&
    typeof waarde.naam === "string" &&
    isGetal(waarde.nummer) &&
    isGetal(waarde.totaal) &&
    isNaamlijst(waarde.opgelost) &&
    isGetal(waarde.poging) &&
    typeof waarde.geluidAan === "boolean" &&
    isGetal(waarde.revisie)
  );
}

export function isCodeSessie(waarde: unknown): waarde is CodeSessie {
  if (!isRecord(waarde)) return false;
  return (
    waarde.versie === 1 &&
    typeof waarde.toolId === "string" &&
    isCodeState(waarde.state)
  );
}

