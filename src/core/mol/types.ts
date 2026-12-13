/**
 * Mol, rollen en geheimen. De host bewaart alle rollen, codes, vragen,
 * hints, geheime opdrachten en jokers. Een speler ziet via de projectie
 * alleen zijn eigen rol en zijn eigen geheimen.
 */

export type MolRol = "mol" | "kandidaat";

export type MolHintOnthul = "automatisch" | "handmatig";

export type MolGeheimOnthul = "handmatig" | "bijstart";

export type MolGeheimStatus = "open" | "geslaagd" | "mislukt";

export type MolTellerSoort = "joker" | "vrijstelling";

export type MolUitslag =
  | "ok"
  | "leeg"
  | "teLang"
  | "maximum"
  | "uit"
  | "onbekend"
  | "nietJouw"
  | "kosten"
  | "alVrij"
  | "overgeslagen"
  | "alBeantwoord";

export interface MolHint {
  id: string;
  tekst: string;
  opdracht: string;
  /** Milliseconden vanaf de start van de mol. Leeg betekent handmatig. */
  naMs: number | null;
  /** `Iedereen` of de canonieke naam van één speler. */
  voor: string;
  /** Aantal jokers dat de hint kost. Nul is gratis. */
  kosten: number;
  onthul: MolHintOnthul;
  geluid: boolean;
}

export interface MolGeheim {
  id: string;
  naam: string;
  voor: string;
  tekst: string;
  beloning: string;
  straf: string;
  onthul: MolGeheimOnthul;
}

export interface MolDefinitie {
  toolId: string;
  toolNaam: string;
  naam: string;
  rolcheck: boolean;
  molpost: boolean;
  hints: boolean;
  hulpmiddelen: boolean;
  /** Aantal rolcodes per speler. */
  codes: number;
  /** Maximum aantal molpostvragen per speler per opdracht. */
  molpostLimiet: number;
  /** Extra uitleg die de mol meteen bij de eigen rol ziet. */
  molinfo?: string;
  hintLijst: MolHint[];
  geheimen: MolGeheim[];
  problemen: string[];
}

export interface MolRolcode {
  code: string;
  speler: string;
  sinds: number;
}

export interface MolAntwoord {
  tekst: string;
  tijd: number;
  /** Alleen op het spelleiderapparaat. Nooit in een projectie. */
  door: "mol" | "spelleider";
}

export interface MolVraag {
  id: string;
  /** De canonieke spelersnaam. Alleen op het spelleiderapparaat. */
  van: string;
  /** De opdracht waarvoor deze vraag meetelt voor de limiet. */
  opdracht: string;
  tekst: string;
  tijd: number;
  antwoord: MolAntwoord | null;
}

export interface MolHintStand {
  /** Alleen op het spelleiderapparaat: voor wie de hint bedoeld is. */
  voor: string;
  vrijgegevenOp: number | null;
  overgeslagen: boolean;
  overgeslagenOp: number | null;
  /** Wie de joker betaalde, als de hint kosten had. */
  betaler: string | null;
}

export interface MolGeheimStand {
  id: string;
  voor: string;
  status: MolGeheimStatus;
  /** De speler heeft gemeld dat hij klaar is. De host bevestigt nog. */
  gemeld: boolean;
  gemeldOp: number | null;
  onthuldOp: number | null;
}

export interface MolGrootboekRegel {
  id: string;
  speler: string;
  soort: MolTellerSoort;
  /** Positief of negatief; de som is de teller. */
  aantal: number;
  reden: string;
  tijd: number;
}

export interface MolState {
  versie: 1;
  toolId: string;
  sessieId: string;
  /** De canonieke molnaam. Blijft op het spelleiderapparaat. */
  mol: string | null;
  spelers: string[];
  salt: string;
  gestartOp: number;
  codes: MolRolcode[];
  vragen: MolVraag[];
  hintStanden: Record<string, MolHintStand>;
  geheimStanden: Record<string, MolGeheimStand>;
  grootboek: MolGrootboekRegel[];
  /** De opdracht die nu telt voor de molpostlimiet. */
  opdracht: string;
  revisie: number;
}

export interface MolSessie {
  versie: 1;
  toolId: string;
  state: MolState;
}

export interface MolProjectieVraag {
  id: string;
  tekst: string;
  tijd: number;
  antwoord: string | null;
  antwoordTijd: number | null;
}

export interface MolProjectieHint {
  id: string;
  tekst: string;
  kosten: number;
  vrijgegeven: boolean;
  /** De hint is op tijd en wacht op bevestiging vanwege de kosten. */
  beschikbaar: boolean;
  tijd: number | null;
}

export interface MolProjectieGeheim {
  id: string;
  naam: string;
  tekst: string;
  beloning: string;
  straf: string;
  status: MolGeheimStatus;
  gemeld: boolean;
}

export interface MolProjectie {
  versie: 1;
  id: string;
  naam: string;
  rolcheck: boolean;
  molpost: boolean;
  hulpmiddelen: boolean;
  /** Alleen de eigen rol. Null als de rolcheck uit staat. */
  rol: MolRol | null;
  /** Extra uitleg voor de mol. Leeg voor een kandidaat. */
  molinfo?: string;
  /** De opdracht waarvoor de molpostlimiet nu telt. */
  opdracht: string;
  vragen: MolProjectieVraag[];
  vragenNog: number;
  hints: MolProjectieHint[];
  geheimen: MolProjectieGeheim[];
  jokers: number;
  vrijstellingen: number;
  revisie: number;
}

export interface MolTeller {
  jokers: number;
  vrijstellingen: number;
}

export interface MolRolcheck {
  ok: boolean;
  rol?: MolRol;
  /** Alleen op het spelleiderapparaat; gaat nooit als antwoord naar buiten. */
  speler?: string;
  code?: "verkeerd" | "sessie";
  bericht?: string;
}

export interface MolUitkomst {
  state: MolState;
  uitslag: MolUitslag;
  bericht?: string;
}

function isRecord(waarde: unknown): waarde is Record<string, unknown> {
  return Boolean(waarde) && typeof waarde === "object" && !Array.isArray(waarde);
}

function isGetal(waarde: unknown): waarde is number {
  return typeof waarde === "number" && Number.isFinite(waarde);
}

export function isMolState(waarde: unknown): waarde is MolState {
  if (!isRecord(waarde)) return false;
  if (waarde.versie !== 1) return false;
  if (
    typeof waarde.toolId !== "string" ||
    typeof waarde.sessieId !== "string" ||
    typeof waarde.salt !== "string" ||
    typeof waarde.opdracht !== "string"
  ) {
    return false;
  }
  if (waarde.mol !== null && typeof waarde.mol !== "string") return false;
  if (!Array.isArray(waarde.spelers) || !waarde.spelers.every((naam) => typeof naam === "string")) {
    return false;
  }
  if (!Array.isArray(waarde.codes)) return false;
  for (const code of waarde.codes) {
    if (
      !isRecord(code) ||
      typeof code.code !== "string" ||
      typeof code.speler !== "string" ||
      !isGetal(code.sinds)
    ) {
      return false;
    }
  }
  if (!Array.isArray(waarde.vragen)) return false;
  for (const vraag of waarde.vragen) {
    if (
      !isRecord(vraag) ||
      typeof vraag.id !== "string" ||
      typeof vraag.van !== "string" ||
      typeof vraag.opdracht !== "string" ||
      typeof vraag.tekst !== "string" ||
      !isGetal(vraag.tijd) ||
      !(vraag.antwoord === null || isRecord(vraag.antwoord))
    ) {
      return false;
    }
  }
  if (!isRecord(waarde.hintStanden) || !isRecord(waarde.geheimStanden)) {
    return false;
  }
  for (const stand of Object.values(waarde.hintStanden)) {
    if (
      !isRecord(stand) ||
      typeof stand.voor !== "string" ||
      !(stand.vrijgegevenOp === null || isGetal(stand.vrijgegevenOp)) ||
      typeof stand.overgeslagen !== "boolean"
    ) {
      return false;
    }
  }
  for (const stand of Object.values(waarde.geheimStanden)) {
    if (
      !isRecord(stand) ||
      typeof stand.id !== "string" ||
      typeof stand.voor !== "string" ||
      (stand.status !== "open" &&
        stand.status !== "geslaagd" &&
        stand.status !== "mislukt") ||
      typeof stand.gemeld !== "boolean"
    ) {
      return false;
    }
  }
  if (!Array.isArray(waarde.grootboek)) return false;
  for (const regel of waarde.grootboek) {
    if (
      !isRecord(regel) ||
      typeof regel.id !== "string" ||
      typeof regel.speler !== "string" ||
      (regel.soort !== "joker" && regel.soort !== "vrijstelling") ||
      !isGetal(regel.aantal) ||
      typeof regel.reden !== "string" ||
      !isGetal(regel.tijd)
    ) {
      return false;
    }
  }
  return isGetal(waarde.gestartOp) && isGetal(waarde.revisie);
}

export function isMolSessie(waarde: unknown): waarde is MolSessie {
  if (!isRecord(waarde)) return false;
  return (
    waarde.versie === 1 &&
    typeof waarde.toolId === "string" &&
    isMolState(waarde.state)
  );
}

export function isMolProjectie(waarde: unknown): waarde is MolProjectie {
  if (!isRecord(waarde)) return false;
  if (waarde.versie !== 1) return false;
  if (
    typeof waarde.id !== "string" ||
    typeof waarde.naam !== "string" ||
    !isGetal(waarde.revisie) ||
    !isGetal(waarde.jokers) ||
    !isGetal(waarde.vrijstellingen) ||
    !isGetal(waarde.vragenNog)
  ) {
    return false;
  }
  if (
    waarde.rol !== null &&
    waarde.rol !== "mol" &&
    waarde.rol !== "kandidaat"
  ) {
    return false;
  }
  if (waarde.molinfo !== undefined && typeof waarde.molinfo !== "string") {
    return false;
  }
  if (!Array.isArray(waarde.vragen) || !Array.isArray(waarde.hints) || !Array.isArray(waarde.geheimen)) {
    return false;
  }
  for (const vraag of waarde.vragen) {
    if (
      !isRecord(vraag) ||
      typeof vraag.id !== "string" ||
      typeof vraag.tekst !== "string" ||
      !isGetal(vraag.tijd) ||
      (vraag.antwoord !== null && typeof vraag.antwoord !== "string") ||
      (vraag.antwoordTijd !== null && !isGetal(vraag.antwoordTijd))
    ) {
      return false;
    }
  }
  for (const hint of waarde.hints) {
    if (
      !isRecord(hint) ||
      typeof hint.id !== "string" ||
      typeof hint.tekst !== "string" ||
      !isGetal(hint.kosten) ||
      typeof hint.vrijgegeven !== "boolean" ||
      typeof hint.beschikbaar !== "boolean" ||
      (hint.tijd !== null && !isGetal(hint.tijd))
    ) {
      return false;
    }
  }
  for (const geheim of waarde.geheimen) {
    if (
      !isRecord(geheim) ||
      typeof geheim.id !== "string" ||
      typeof geheim.naam !== "string" ||
      typeof geheim.tekst !== "string" ||
      (geheim.status !== "open" &&
        geheim.status !== "geslaagd" &&
        geheim.status !== "mislukt") ||
      typeof geheim.gemeld !== "boolean"
    ) {
      return false;
    }
  }
  return true;
}
