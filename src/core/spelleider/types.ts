/**
 * De spelleider: het draaiboek van de avond, de pot, de stand, het geluidsbord
 * en de noodknop. De host bewaart de stand in de sessie. Spelers en schermen
 * krijgen alleen wat op dat moment op de projectie hoort.
 */

export type PotStap = 50 | 100 | 250;

export const POT_STAPPEN: readonly PotStap[] = [50, 100, 250];

export type DraaiboekStatus = "teDoen" | "bezig" | "klaar" | "overgeslagen";

export type NoodknopModus = "direct" | "bevestigen";

export type SpelleiderCue =
  | "spanning"
  | "goed"
  | "fout"
  | "alarm"
  | "gong"
  | "applaus"
  | "tik";

export const SPELLEIDER_CUES: readonly SpelleiderCue[] = [
  "spanning",
  "goed",
  "fout",
  "alarm",
  "gong",
  "applaus",
  "tik",
];

export type SpelleiderProjectieSoort = "pot" | "stand";

export type SpelleiderLogSoort =
  | "opdracht"
  | "pot"
  | "preflight"
  | "geluid"
  | "projectie"
  | "nood"
  | "sessie";

export type SpelleiderUitslag =
  | "ok"
  | "onbekend"
  | "leeg"
  | "bovenDoel"
  | "alBezig"
  | "alOngedaan"
  | "alActief"
  | "nietActief";

/** Een tool binnen een opdracht, met alleen wat het draaiboek nodig heeft. */
export interface SpelleiderTool {
  id: string;
  type: string;
  naam: string;
}

/** Eén regel in het draaiboek, uit een `# Opdracht`-blok. */
export interface DraaiboekItem {
  id: string;
  naam: string;
  intro: string;
  /** Verwachte duur uit de timer van de opdracht. Leeg betekent onbekend. */
  duurMs: number | null;
  /** Wat de opdracht maximaal kan opleveren. Geen automatische toevoeging. */
  pot: number | null;
  tools: SpelleiderTool[];
}

export interface SpelleiderDefinitie {
  toolId: string;
  toolNaam: string;
  naam: string;
  /** Aanbevolen thema voor de hele app. Leeg betekent het thema van het pakket. */
  thema: string | null;
  potDoel: number;
  potStap: PotStap;
  geluid: boolean;
  noodknop: NoodknopModus;
  draaiboek: DraaiboekItem[];
  /** Leesbare problemen die de spelleider vóór de avond ziet. */
  problemen: string[];
}

export type PotRegelSoort = "start" | "verdienen" | "corrigeren" | "terug";

export interface PotRegel {
  id: string;
  tijd: number;
  /** Het werkelijke verschil, dus na aftopping op nul. */
  bedrag: number;
  /** De stand na deze regel. */
  stand: number;
  reden: string;
  soort: PotRegelSoort;
  ongedaan: boolean;
}

export interface DraaiboekStand {
  /** De leesbare naam uit het pakket, zodat het log geen id hoeft te tonen. */
  naam: string;
  status: DraaiboekStatus;
  gestartOp: number | null;
  gestoptOp: number | null;
  notitie: string;
  /** Reden van overslaan. Alleen gevuld bij `overgeslagen`. */
  reden: string;
}

/** Wat de spelleider vóór de noodknop had, zodat herstel alles terugzet. */
export interface NoodstopVorige {
  zwart: boolean;
  pauze: boolean;
  geluidAan: boolean;
  timerLoopt: boolean;
  projectie: SpelleiderProjectieSoort | null;
}

export interface Noodstop {
  actief: boolean;
  sinds: number;
  hersteldOp: number | null;
  vorige: NoodstopVorige;
}

export interface SpelleiderLogregel {
  id: string;
  tijd: number;
  soort: SpelleiderLogSoort;
  tekst: string;
}

export interface SpelleiderState {
  versie: 1;
  toolId: string;
  sessieId: string;
  gestartOp: number;
  pot: number;
  potDoel: number;
  potStap: PotStap;
  overDeTop: boolean;
  potRegels: PotRegel[];
  /** Beginniveau van de avond; de planning rekent vanaf dit moment. */
  avondGestartOp: number | null;
  actief: string | null;
  draaiboek: Record<string, DraaiboekStand>;
  geluidAan: boolean;
  noodstop: Noodstop | null;
  preflight: string[];
  /** Wat er nu op de projector staat. De noodknop gaat hierboven. */
  projectie: SpelleiderProjectieSoort | null;
  log: SpelleiderLogregel[];
  revisie: number;
}

/** De spelleider hoort bij de sessie, niet bij een tabblad. */
export interface SpelleiderSessie {
  versie: 1;
  toolId: string;
  state: SpelleiderState;
}

export interface SpelleiderStandRegel {
  speler: string;
  rang: number;
  score: number;
  fout: number;
  tijd: number;
}

export interface SpelleiderStand {
  naam: string;
  regels: SpelleiderStandRegel[];
  afvallers: string[];
}

export interface SpelleiderPot {
  bedrag: number;
  doel: number;
}

/** De pot of de stand op de projector. Nooit de mol. */
export interface SpelleiderProjectie {
  versie: 1;
  soort: "pot" | "stand" | "pauze";
  pot?: SpelleiderPot;
  stand?: SpelleiderStand;
  revisie: number;
}

export interface SpelleiderUitkomst {
  state: SpelleiderState;
  uitslag: SpelleiderUitslag;
  bericht?: string;
  volgende?: string | null;
}

function isRecord(waarde: unknown): waarde is Record<string, unknown> {
  return Boolean(waarde) && typeof waarde === "object" && !Array.isArray(waarde);
}

function isGetal(waarde: unknown): waarde is number {
  return typeof waarde === "number" && Number.isFinite(waarde);
}

export function isPotStap(waarde: unknown): waarde is PotStap {
  return waarde === 50 || waarde === 100 || waarde === 250;
}

export function isDraaiboekStatus(waarde: unknown): waarde is DraaiboekStatus {
  return (
    waarde === "teDoen" ||
    waarde === "bezig" ||
    waarde === "klaar" ||
    waarde === "overgeslagen"
  );
}

export function isSpelleiderCue(waarde: unknown): waarde is SpelleiderCue {
  return (SPELLEIDER_CUES as readonly unknown[]).includes(waarde);
}

export function isSpelleiderState(waarde: unknown): waarde is SpelleiderState {
  if (!isRecord(waarde)) return false;
  if (waarde.versie !== 1) return false;
  if (
    typeof waarde.toolId !== "string" ||
    typeof waarde.sessieId !== "string" ||
    !isGetal(waarde.gestartOp) ||
    !isGetal(waarde.pot) ||
    !isGetal(waarde.potDoel) ||
    !isGetal(waarde.revisie) ||
    !isPotStap(waarde.potStap) ||
    typeof waarde.overDeTop !== "boolean" ||
    typeof waarde.geluidAan !== "boolean"
  ) {
    return false;
  }
  if (
    waarde.avondGestartOp !== null &&
    !isGetal(waarde.avondGestartOp)
  ) {
    return false;
  }
  if (waarde.actief !== null && typeof waarde.actief !== "string") return false;
  if (
    waarde.projectie !== null &&
    waarde.projectie !== "pot" &&
    waarde.projectie !== "stand"
  ) {
    return false;
  }
  if (!isRecord(waarde.draaiboek)) return false;
  for (const stand of Object.values(waarde.draaiboek)) {
    if (
      !isRecord(stand) ||
      typeof stand.naam !== "string" ||
      !isDraaiboekStatus(stand.status) ||
      !(stand.gestartOp === null || isGetal(stand.gestartOp)) ||
      !(stand.gestoptOp === null || isGetal(stand.gestoptOp)) ||
      typeof stand.notitie !== "string" ||
      typeof stand.reden !== "string"
    ) {
      return false;
    }
  }
  if (!Array.isArray(waarde.potRegels)) return false;
  for (const regel of waarde.potRegels) {
    if (
      !isRecord(regel) ||
      typeof regel.id !== "string" ||
      !isGetal(regel.tijd) ||
      !isGetal(regel.bedrag) ||
      !isGetal(regel.stand) ||
      typeof regel.reden !== "string" ||
      (regel.soort !== "start" &&
        regel.soort !== "verdienen" &&
        regel.soort !== "corrigeren" &&
        regel.soort !== "terug") ||
      typeof regel.ongedaan !== "boolean"
    ) {
      return false;
    }
  }
  if (!Array.isArray(waarde.preflight)) return false;
  if (!waarde.preflight.every((id) => typeof id === "string")) return false;
  if (!Array.isArray(waarde.log)) return false;
  for (const regel of waarde.log) {
    if (
      !isRecord(regel) ||
      typeof regel.id !== "string" ||
      !isGetal(regel.tijd) ||
      typeof regel.tekst !== "string" ||
      typeof regel.soort !== "string"
    ) {
      return false;
    }
  }
  if (waarde.noodstop !== null) {
    if (!isRecord(waarde.noodstop) || !isRecord(waarde.noodstop.vorige)) {
      return false;
    }
    if (
      typeof waarde.noodstop.actief !== "boolean" ||
      !isGetal(waarde.noodstop.sinds) ||
      !(waarde.noodstop.hersteldOp === null || isGetal(waarde.noodstop.hersteldOp))
    ) {
      return false;
    }
  }
  return true;
}

export function isSpelleiderSessie(
  waarde: unknown,
): waarde is SpelleiderSessie {
  if (!isRecord(waarde)) return false;
  return (
    waarde.versie === 1 &&
    typeof waarde.toolId === "string" &&
    isSpelleiderState(waarde.state)
  );
}

export function isSpelleiderProjectie(
  waarde: unknown,
): waarde is SpelleiderProjectie {
  if (!isRecord(waarde)) return false;
  if (waarde.versie !== 1) return false;
  if (
    waarde.soort !== "pot" &&
    waarde.soort !== "stand" &&
    waarde.soort !== "pauze"
  ) {
    return false;
  }
  if (!isGetal(waarde.revisie)) return false;
  if (waarde.pot !== undefined) {
    if (
      !isRecord(waarde.pot) ||
      !isGetal(waarde.pot.bedrag) ||
      !isGetal(waarde.pot.doel)
    ) {
      return false;
    }
  }
  if (waarde.stand !== undefined) {
    if (
      !isRecord(waarde.stand) ||
      typeof waarde.stand.naam !== "string" ||
      !Array.isArray(waarde.stand.regels) ||
      !Array.isArray(waarde.stand.afvallers)
    ) {
      return false;
    }
    for (const regel of waarde.stand.regels) {
      if (
        !isRecord(regel) ||
        typeof regel.speler !== "string" ||
        !isGetal(regel.rang) ||
        !isGetal(regel.score) ||
        !isGetal(regel.fout) ||
        !isGetal(regel.tijd)
      ) {
        return false;
      }
    }
    if (!waarde.stand.afvallers.every((naam) => typeof naam === "string")) {
      return false;
    }
  }
  return true;
}
