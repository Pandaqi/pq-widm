/**
 * De spellenlaag uit M20: jokers, vrijstellingen, pasvragen, verdubbelaars,
 * veilingen, koffers, bommen, dilemma's, kas en jury. Alles is data, zodat de
 * spelleider elke wijziging kan tonen, loggen en terugdraaien.
 */

export type SpellenKas = "groep" | "team" | "speler";
export type VrijstellingSoort = "groen" | "zwart" | "groep";
export type JuryModus = "nee" | "afgevallen" | "tienMollen";
export type SpellenInzetSoort = "joker" | "geld";
export type BomStatus = "stil" | "loopt" | "gestopt" | "ontploft";

export interface SpellenJokerRecord {
  naam: string;
  aantal: number;
  waarde: string;
  verhandelbaar: boolean;
}

export interface SpellenVrijstellingRecord {
  naam: string;
  soort: VrijstellingSoort;
  voor?: string;
  verloopt: boolean;
}

export interface SpellenKofferRecord {
  naam: string;
  bedrag: number;
  open: boolean;
}

export interface SpellenVeilingRecord {
  naam: string;
  kavel: string;
  startbod: number;
  stap: number;
  gesloten: boolean;
}

export interface SpellenBomRecord {
  naam: string;
  tijd: number;
  geld: number;
  zichtbaar: boolean;
}

export interface SpellenDilemmaRecord {
  naam: string;
  optieA: string;
  optieB: string;
  gevolgA: string;
  gevolgB: string;
}

export interface SpellenSchuldRecord {
  naam: string;
  speler: string;
  bedrag: number;
}

export interface SpellenRecords {
  jokers: SpellenJokerRecord[];
  vrijstellingen: SpellenVrijstellingRecord[];
  koffers: SpellenKofferRecord[];
  veilingen: SpellenVeilingRecord[];
  bommen: SpellenBomRecord[];
  dilemmas: SpellenDilemmaRecord[];
  schulden: SpellenSchuldRecord[];
}

export interface SpellenDefinitie {
  toolId: string;
  naam: string;
  munteenheid: string;
  kas: SpellenKas;
  potDoel: number;
  jokers: boolean;
  vrijstellingen: VrijstellingSoort[];
  pasvragen: boolean;
  verdubbelaars: boolean;
  /** Standaardbedrag voor een geldinzet op één testvraag. Nul betekent uit. */
  inzet: number;
  veiling: boolean;
  koffers: boolean;
  bommen: boolean;
  dilemmas: boolean;
  penningmeester: string;
  jury: JuryModus;
  finale: boolean;
  spelers: string[];
  teams: string[];
  afgevallen: string[];
  /** Punten per goede vraag, uit de test. Nodig voor de verdubbelaar. */
  testPunten: number;
  records: SpellenRecords;
}

export interface SpellenMolboekjeRegel {
  ronde: number;
  verdachte: string;
  tijd: number;
}

export interface SpellenBezit {
  speler: string;
  jokers: number;
  vrijstellingen: Record<VrijstellingSoort, number>;
  pasvragen: number;
  verdubbelaars: number;
  geld: number;
  schuld: number;
  molboekje: SpellenMolboekjeRegel[];
}

export interface SpellenTransactie {
  id: string;
  tijd: number;
  van: string;
  naar: string;
  bedrag: number;
  reden: string;
  actor: string;
}

export interface SpellenBieding {
  speler: string;
  bod: number;
  tijd: number;
}

export interface SpellenVeiling {
  id: string;
  naam: string;
  kavel: string;
  startbod: number;
  stap: number;
  gesloten: boolean;
  status: "open" | "gesloten" | "geenBieders";
  hoogste: SpellenBieding | null;
  biedingen: SpellenBieding[];
  /** Resterende seconden op de veilingklok. */
  klok: number;
  loopt: boolean;
  klokSinds: number | null;
}

export interface SpellenKoffer {
  id: string;
  naam: string;
  bedrag: number;
  open: boolean;
  gekozenDoor: string | null;
}

export interface SpellenBom {
  id: string;
  naam: string;
  tijd: number;
  geld: number;
  zichtbaar: boolean;
  resteert: number;
  status: BomStatus;
}

export interface SpellenDilemma {
  id: string;
  naam: string;
  optieA: string;
  optieB: string;
  gevolgA: string;
  gevolgB: string;
  keuze: "A" | "B" | null;
  gevolg: string;
}

export interface SpellenInzet {
  id: string;
  tijd: number;
  speler: string;
  soort: SpellenInzetSoort;
  vraagId: string;
  bedrag: number;
  uitbetaald: boolean;
}

export interface SpellenVrijstellingInzet {
  id: string;
  tijd: number;
  speler: string;
  soort: VrijstellingSoort;
  doelwit?: string;
}

export interface SpellenJuryStem {
  speler: string;
  op: string;
  tijd: number;
}

export interface SpellenJury {
  modus: JuryModus;
  stemmen: SpellenJuryStem[];
  onthuld: boolean;
}

export interface SpellenLogregel {
  id: string;
  tijd: number;
  tekst: string;
}

export interface SpellenMoment {
  id: string;
  tijd: number;
  reden: string;
  snapshot: SpellenStateZonderGeschiedenis;
}

export type SpellenStateZonderGeschiedenis = Omit<SpellenState, "geschiedenis">;

export interface SpellenState {
  versie: 1;
  pot: number;
  kas: number;
  kasSoort: SpellenKas;
  penningmeester: string;
  inzetBedrag: number;
  afgevallen: string[];
  teamkassen: Record<string, number>;
  bezit: Record<string, SpellenBezit>;
  transacties: SpellenTransactie[];
  veilingen: SpellenVeiling[];
  koffers: SpellenKoffer[];
  bommen: SpellenBom[];
  dilemmas: SpellenDilemma[];
  inzetten: SpellenInzet[];
  vrijstellingenIngezet: SpellenVrijstellingInzet[];
  pasvragenGebruikt: string[];
  verdubbelaarsIngezet: string[];
  testJokersGebruikt: string[];
  veilig: string[];
  afvaller: string | null;
  kavels: string[];
  jury: SpellenJury;
  log: SpellenLogregel[];
  geschiedenis: SpellenMoment[];
  revisie: number;
}

export interface SpellenUitkomst {
  state: SpellenState;
  ok: boolean;
  bericht?: string;
}

export interface SpellenTelling {
  pot: number;
  kas: number;
  teamkassen: Record<string, number>;
  spelers: Record<string, { geld: number; schuld: number }>;
  schulden: number;
}

export interface SpellenJuryUitslag {
  naam: string;
  stemmen: number;
}

export interface SpellenStateOpties {
  kas?: number;
  pot?: number;
  nu?: number;
}

/** De M20-stand hoort bij de sessie, niet bij een los tabblad. */
export interface SpellenSessie {
  versie: 1;
  toolId: string;
  state: SpellenState;
}

function isRecord(waarde: unknown): waarde is Record<string, unknown> {
  return Boolean(waarde) && typeof waarde === "object" && !Array.isArray(waarde);
}

export function isSpellenSessie(waarde: unknown): waarde is SpellenSessie {
  if (!isRecord(waarde)) return false;
  if (waarde.versie !== 1 || typeof waarde.toolId !== "string") return false;
  return isRecord(waarde.state) && waarde.state.versie === 1;
}
