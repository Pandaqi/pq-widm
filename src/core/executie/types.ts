/**
 * De executie is de ceremonie na de test. Deze types zijn de grens tussen de
 * spelleider, de projectie en het eigen scherm van een speler. De mol staat
 * alleen in de hoststand en gaat pas mee naar de projectie na een bewuste
 * klik van de presentator.
 */

export type ExecutieWeergave = "projector" | "eigenScherm" | "handmatig";

export type ExecutieTiming = "handmatig" | "automatisch";

export type ExecutieVolgorde = "ranglijst" | "willekeurig" | "handmatig";

export type ExecutieOnthulMol = "aanHetEind" | "nooit" | "direct";

export type ExecutieBron = "test" | "handmatig";

export type ExecutieTieBreak = "spelleider" | "snelste" | "minsteFouten";

export type ExecutieVrijstelling = "geen" | "groen" | "zwart" | "groep";

export type ExecutieJury = "nee" | "afgevallen" | "tienMollen";

export type ExecutieStap =
  | "intro"
  | "opstelling"
  | "kandidaat"
  | "afvaller"
  | "jury"
  | "mol"
  | "terugblik"
  | "gestopt";

/** De kleur van één onthulling. Kleur is nooit het enige signaal. */
export type ExecutieKleur = "open" | "groen" | "rood" | "passeer";

export interface ExecutieDefinitie {
  toolId: string;
  toolNaam: string;
  naam: string;
  weergave: ExecutieWeergave;
  timing: ExecutieTiming;
  afvallers: number;
  molRegel: boolean;
  volgorde: ExecutieVolgorde;
  onthulMol: ExecutieOnthulMol;
  /** Milliseconden tussen twee kandidaten bij automatische timing. */
  tijdPerSpeler: number;
  /** Milliseconden dat een onthulling blijft staan. */
  tijdOnthulling: number;
  geluid: boolean;
  bron: ExecutieBron;
  tieBreak: ExecutieTieBreak;
  vrijstelling: ExecutieVrijstelling;
  comeback: boolean;
  finale: boolean;
  jury: ExecutieJury;
  molbrief: boolean;
}

/** Eén regel uit een ranglijst, bijvoorbeeld uit de test van M06. */
export interface ExecutieRij {
  speler: string;
  rang: number;
  score?: number;
  tijd?: number;
  fout?: number;
}

export interface ExecutiePlan {
  /** De volgorde waarin kandidaten langskomen. */
  volgorde: string[];
  afvallers: string[];
  /** Kandidaten die de spelleider nog moet kiezen bij een gedeelde stand. */
  kandidaten: string[];
  gedeeld: boolean;
  vrijstelling: ExecutieVrijstelling;
  mol?: string;
  waarschuwing?: string;
}

export interface ExecutieKandidaat {
  naam: string;
  kleur: ExecutieKleur;
}

export interface ExecutieUndo {
  stap: ExecutieStap;
  index: number;
  kleuren: Record<string, ExecutieKleur>;
  onthuld: boolean;
  afvallers: string[];
  terugkomers: string[];
  molOnthuld: boolean;
  onthuldSinds: number | null;
}

export interface ExecutieState {
  versie: 1;
  stap: ExecutieStap;
  volgorde: string[];
  afvallers: string[];
  kandidaten: string[];
  gedeeld: boolean;
  /** Alleen op het spelleiderapparaat. De projectie kent hem pas na de klik. */
  mol?: string;
  index: number;
  kleuren: Record<string, ExecutieKleur>;
  onthuld: boolean;
  molOnthuld: boolean;
  pauze: boolean;
  zwart: boolean;
  sinds: number;
  onthuldSinds: number | null;
  /** Jury stemmen blijven bij de host en gaan nooit naar een scherm. */
  juryStemmen: Record<string, string>;
  terugkomers: string[];
  undo: ExecutieUndo | null;
  revisie: number;
}

/** Wat het projectievenster mag zien. Nooit de mol vóór de onthulling. */
export interface ExecutieProjectie {
  versie: 1;
  id: string;
  naam: string;
  stap: ExecutieStap;
  weergave: ExecutieWeergave;
  kandidaat: string | null;
  kleur: ExecutieKleur;
  nummer: number;
  totaal: number;
  /** Alle kandidaten in ceremonievolgorde. Leeg tijdens de intro. */
  kandidaten: string[];
  afvallers: string[];
  mol: string | null;
  zwart: boolean;
  pauze: boolean;
  jury: boolean;
  revisie: number;
}

/** De ceremonie hoort bij de sessie, niet bij een tabblad. */
export interface ExecutieSessie {
  versie: 1;
  toolId: string;
  state: ExecutieState;
}

const STAPPEN: readonly ExecutieStap[] = [
  "intro",
  "opstelling",
  "kandidaat",
  "afvaller",
  "jury",
  "mol",
  "terugblik",
  "gestopt",
];

const KLEUREN: readonly ExecutieKleur[] = ["open", "groen", "rood", "passeer"];

const WEERGAVEN: readonly ExecutieWeergave[] = [
  "projector",
  "eigenScherm",
  "handmatig",
];

export function isExecutieStap(waarde: unknown): waarde is ExecutieStap {
  return STAPPEN.includes(waarde as ExecutieStap);
}

export function isExecutieKleur(waarde: unknown): waarde is ExecutieKleur {
  return KLEUREN.includes(waarde as ExecutieKleur);
}

export function isExecutieWeergave(waarde: unknown): waarde is ExecutieWeergave {
  return WEERGAVEN.includes(waarde as ExecutieWeergave);
}

function isRecord(waarde: unknown): waarde is Record<string, unknown> {
  return Boolean(waarde) && typeof waarde === "object" && !Array.isArray(waarde);
}

function isNaamlijst(waarde: unknown): waarde is string[] {
  return (
    Array.isArray(waarde) && waarde.every((item) => typeof item === "string")
  );
}

function isKleurenkaart(
  waarde: unknown,
): waarde is Record<string, ExecutieKleur> {
  return (
    isRecord(waarde) &&
    Object.values(waarde).every((kleur) => isExecutieKleur(kleur))
  );
}

function isUndo(waarde: unknown): waarde is ExecutieUndo {
  if (!isRecord(waarde)) return false;
  return (
    isExecutieStap(waarde.stap) &&
    typeof waarde.index === "number" &&
    typeof waarde.onthuld === "boolean" &&
    isKleurenkaart(waarde.kleuren) &&
    isNaamlijst(waarde.afvallers) &&
    isNaamlijst(waarde.terugkomers) &&
    typeof waarde.molOnthuld === "boolean" &&
    (waarde.onthuldSinds === null || typeof waarde.onthuldSinds === "number")
  );
}

export function isExecutieState(waarde: unknown): waarde is ExecutieState {
  if (!isRecord(waarde)) return false;
  if (waarde.versie !== 1) return false;
  if (!isExecutieStap(waarde.stap)) return false;
  if (!isNaamlijst(waarde.volgorde)) return false;
  if (!isNaamlijst(waarde.afvallers)) return false;
  if (!isNaamlijst(waarde.kandidaten)) return false;
  if (!isNaamlijst(waarde.terugkomers)) return false;
  if (!isKleurenkaart(waarde.kleuren)) return false;
  if (waarde.mol !== undefined && typeof waarde.mol !== "string") return false;
  return (
    typeof waarde.index === "number" &&
    typeof waarde.gedeeld === "boolean" &&
    typeof waarde.onthuld === "boolean" &&
    typeof waarde.molOnthuld === "boolean" &&
    typeof waarde.pauze === "boolean" &&
    typeof waarde.zwart === "boolean" &&
    typeof waarde.sinds === "number" &&
    (waarde.onthuldSinds === null ||
      typeof waarde.onthuldSinds === "number") &&
    isRecord(waarde.juryStemmen) &&
    Object.values(waarde.juryStemmen).every(
      (stem) => typeof stem === "string",
    ) &&
    (waarde.undo === null || isUndo(waarde.undo)) &&
    typeof waarde.revisie === "number"
  );
}

export function isExecutieProjectie(
  waarde: unknown,
): waarde is ExecutieProjectie {
  if (!isRecord(waarde)) return false;
  if (waarde.versie !== 1) return false;
  return (
    typeof waarde.id === "string" &&
    typeof waarde.naam === "string" &&
    isExecutieStap(waarde.stap) &&
    isExecutieWeergave(waarde.weergave) &&
    (waarde.kandidaat === null || typeof waarde.kandidaat === "string") &&
    isExecutieKleur(waarde.kleur) &&
    typeof waarde.nummer === "number" &&
    typeof waarde.totaal === "number" &&
    isNaamlijst(waarde.kandidaten) &&
    isNaamlijst(waarde.afvallers) &&
    (waarde.mol === null || typeof waarde.mol === "string") &&
    typeof waarde.zwart === "boolean" &&
    typeof waarde.pauze === "boolean" &&
    typeof waarde.jury === "boolean" &&
    typeof waarde.revisie === "number"
  );
}

export function isExecutieSessie(waarde: unknown): waarde is ExecutieSessie {
  if (!isRecord(waarde)) return false;
  return (
    waarde.versie === 1 &&
    typeof waarde.toolId === "string" &&
    isExecutieState(waarde.state)
  );
}

/**
 * Kleur, icoon en tekst vertellen altijd hetzelfde verhaal. Zo hangt de
 * betekenis nooit aan kleur alleen.
 */
export function kleurLabel(kleur: ExecutieKleur): {
  tekst: string;
  icoon: string;
} {
  switch (kleur) {
    case "groen":
      return { tekst: "Je blijft.", icoon: "✓" };
    case "rood":
      return { tekst: "Je ligt eruit.", icoon: "✕" };
    case "passeer":
      return { tekst: "Overgeslagen.", icoon: "–" };
    default:
      return { tekst: "Nog niet onthuld.", icoon: "•" };
  }
}

/** De onthullingen tot nu toe, in de volgorde van de ceremonie. */
export function onthullingenVan(state: ExecutieState): ExecutieKandidaat[] {
  return state.volgorde
    .filter((naam) => state.kleuren[naam] !== undefined)
    .map((naam) => ({ naam, kleur: state.kleuren[naam] ?? "open" }));
}
