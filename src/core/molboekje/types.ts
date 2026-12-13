export type MolboekjeSamenvatting = "PerSpeler" | "Beide" | "Slim";

export interface MolboekjeRonde {
  id: string;
  naam: string;
  vraag: string;
}

export interface MolboekjeDefinitie {
  toolId: string;
  naam: string;
  rondes: MolboekjeRonde[];
  /** Voorbeeldnotities uit het pakket, bijvoorbeeld per persoon of per ronde. */
  notitieVoorbeelden?: MolboekjeNotitieVoorbeeld[];
  reden: boolean;
  export: boolean;
  finale: boolean;
  samenvatting: MolboekjeSamenvatting;
  spelers: string[];
}

export interface MolboekjeNotitieVoorbeeld {
  over: string;
  tekst: string;
  geld: number;
  stem: string;
}

/** Een vrije notitie die een speler zelf toevoegt. */
export interface MolboekjeVrijeNotitie {
  id: string;
  /** Over wie de notitie gaat. Leeg betekent de hele avond. */
  over: string;
  tekst: string;
  /** Geld dat deze speler voor de pot opleverde. Nul betekent niets. */
  geld: number;
  /** Op wie de speler stemde, bijvoorbeeld bij de test. */
  stem: string;
  tijd: number;
}

export interface MolboekjeNotitie {
  id: string;
  ronde: number;
  verdachte: string;
  reden: string;
  tijd: number;
}

export interface MolboekjeState {
  versie: 1;
  toolId: string;
  boekjes: Record<string, MolboekjeNotitie[]>;
  /** Vrije notities per speler: wat die speler zelf wil onthouden. */
  notities?: Record<string, MolboekjeVrijeNotitie[]>;
  /** Pincode per speler. Leeg betekent dat de speler hem nog moet kiezen. */
  pins: Record<string, string>;
  log: { tijd: number; tekst: string }[];
  revisie: number;
}

export interface MolboekjeUitkomst {
  state: MolboekjeState;
  ok: boolean;
  bericht?: string;
}

export interface MolboekjeSessie {
  versie: 1;
  toolId: string;
  state: MolboekjeState;
}

export interface MolboekjeVerdachte {
  naam: string;
  aantal: number;
}

export interface MolboekjeSamenvattingData {
  spelers: number;
  notities: number;
  verdachten: MolboekjeVerdachte[];
}

export interface MolboekjeFinale {
  notities: number;
  verdachten: MolboekjeVerdachte[];
  klaar: boolean;
}

function isRecord(waarde: unknown): waarde is Record<string, unknown> {
  return Boolean(waarde) && typeof waarde === "object" && !Array.isArray(waarde);
}

export function isMolboekjeState(waarde: unknown): waarde is MolboekjeState {
  if (!isRecord(waarde)) return false;
  if (waarde.versie !== 1) return false;
  return isRecord(waarde.boekjes) && Array.isArray(waarde.log);
}

export function isMolboekjeSessie(
  waarde: unknown,
): waarde is MolboekjeSessie {
  if (!isRecord(waarde)) return false;
  if (waarde.versie !== 1 || typeof waarde.toolId !== "string") return false;
  return isMolboekjeState(waarde.state);
}
