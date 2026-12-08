export type KnopOnthul = "Direct" | "NaAfloop" | "Nooit";
export type KnopToets = string;

export interface KnopRondeDefinitie {
  id: string;
  naam: string;
  vraag: string;
  beloning: string;
  straf: string;
}

export interface KnopDefinitie {
  toolId: string;
  naam: string;
  vraag: string;
  venster: number;
  onthul: KnopOnthul;
  beloning: string;
  straf: string;
  toetsen: KnopToets[];
  geluid: boolean;
  /** Spelers die mogen drukken. */
  spelers: string[];
  rondes: KnopRondeDefinitie[];
}

export interface KnopDruk {
  speler: string;
  tijd: number;
}

export interface KnopRonde {
  id: string;
  recordId: string;
  vraag: string;
  beloning: string;
  straf: string;
  gestart: number;
  drukken: KnopDruk[];
  gesloten: boolean;
  winnaar: string | null;
  gelijk: string[];
  beslist: boolean;
}

export interface KnopLogregel {
  tijd: number;
  tekst: string;
}

export interface KnopState {
  versie: 1;
  toolId: string;
  spelers: string[];
  venster: number;
  rondes: KnopRonde[];
  actief: string | null;
  log: KnopLogregel[];
  revisie: number;
}

export interface KnopUitkomst {
  state: KnopState;
  ok: boolean;
  bericht?: string;
}

export interface KnopSessie {
  versie: 1;
  toolId: string;
  state: KnopState;
}

function isRecord(waarde: unknown): waarde is Record<string, unknown> {
  return Boolean(waarde) && typeof waarde === "object" && !Array.isArray(waarde);
}

export function isKnopState(waarde: unknown): waarde is KnopState {
  if (!isRecord(waarde)) return false;
  if (waarde.versie !== 1) return false;
  return Array.isArray(waarde.rondes) && Array.isArray(waarde.log);
}

export function isKnopSessie(waarde: unknown): waarde is KnopSessie {
  if (!isRecord(waarde)) return false;
  if (waarde.versie !== 1 || typeof waarde.toolId !== "string") return false;
  return isKnopState(waarde.state);
}

/** De laatste ronde die nog loopt, of undefined. */
export function actieveKnopRonde(state: KnopState): KnopRonde | undefined {
  if (!state.actief) return undefined;
  return state.rondes.find((ronde) => ronde.id === state.actief);
}

/** Een korte uitslag voor het scherm. */
export function knopUitslag(ronde: KnopRonde | undefined): {
  winnaar: string | null;
  gelijk: string[];
  drukken: KnopDruk[];
  gesloten: boolean;
} {
  if (!ronde) {
    return { winnaar: null, gelijk: [], drukken: [], gesloten: false };
  }
  return {
    winnaar: ronde.winnaar,
    gelijk: [...ronde.gelijk],
    drukken: [...ronde.drukken],
    gesloten: ronde.gesloten,
  };
}
