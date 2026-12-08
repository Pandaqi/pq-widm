/**
 * De schermen-tool: scènes op een projector of tv. Deze types zijn de grens
 * tussen het pakket, de presentator en het projectievenster. De notitie van een
 * scène hoort alleen bij de presentator en gaat nooit mee naar het scherm.
 */

export type SchermSoort =
  | "kleur"
  | "tekst"
  | "beeld"
  | "timer"
  | "testuitslag"
  | "executie"
  | "vrij";

export type SchermOvergang = "hard" | "zacht" | "zwart";

export type SchermGeluid =
  | "spanning"
  | "goed"
  | "fout"
  | "alarm"
  | "gong"
  | "applaus";

export interface SchermScène {
  /** Leesbare id, bijvoorbeeld `welkom`. */
  id: string;
  naam: string;
  soort: SchermSoort;
  kleur?: string;
  boodschap: string;
  beeld?: string;
  alt?: string;
  geluid?: SchermGeluid;
  /** Milliseconden voor de scène verschijnt. */
  tijdvertraging: number;
  /** Milliseconden dat de scène blijft staan in automatische modus. */
  tijdzichtbaar: number;
  overgang: SchermOvergang;
  notitie?: string;
  /** Staat deze scène in de volgorde van de show? */
  inShow: boolean;
}

export interface SchermenDefinitie {
  toolId: string;
  toolNaam: string;
  naam: string;
  scenes: SchermScène[];
  /** Scène-ids in showvolgorde. */
  volgorde: string[];
  automatisch: boolean;
  loop: boolean;
  /** Ga automatisch door na een uitslag of executie. */
  automatischDoor: boolean;
  tijdvertraging: number;
  tijdzichtbaar: number;
  overgang: SchermOvergang;
  thema: string;
  /** Leesbare problemen die de presentator vóór de show ziet. */
  problemen: string[];
}

export interface ShowState {
  versie: 1;
  /** Id van de zichtbare scène, of `null` als er nog niets is. */
  actief: string | null;
  /** Wanneer de scène gekozen werd. */
  sinds: number;
  /** Tot wanneer de vertraging loopt. */
  wachtTot: number | null;
  zwart: boolean;
  pauze: boolean;
  automatischDoor: boolean;
  geluidAan: boolean;
  /** Telt elke wijziging, zodat het scherm weet dat er iets nieuws is. */
  revisie: number;
}

/** Eén scène zoals het projectievenster hem mag zien. */
export interface SchermProjectie {
  id: string;
  naam: string;
  soort: SchermSoort;
  kleur?: string;
  boodschap?: string;
  beeld?: string;
  alt?: string;
  overgang: SchermOvergang;
  geluid?: SchermGeluid;
}

export interface ShowSnapshot {
  versie: 1;
  id: string;
  naam: string;
  scene: SchermProjectie | null;
  volgende: string | null;
  zwart: boolean;
  pauze: boolean;
  automatisch: boolean;
  sinds: number;
  wachtTot: number | null;
  revisie: number;
  geluidAan: boolean;
  volume: number;
}

/** De showstand die de spelleider in de sessie bewaart. */
export interface SchermenSessie {
  versie: 1;
  toolId: string;
  state: ShowState;
  /** Opgeloste pakketbeelden als data-URL, zodat de projectie ze kan tonen. */
  beelden?: Record<string, string>;
}

export function legeShowState(): ShowState {
  return {
    versie: 1,
    actief: null,
    sinds: 0,
    wachtTot: null,
    zwart: false,
    pauze: false,
    automatischDoor: false,
    geluidAan: true,
    revisie: 0,
  };
}

export function isSchermSoort(waarde: unknown): waarde is SchermSoort {
  return (
    waarde === "kleur" ||
    waarde === "tekst" ||
    waarde === "beeld" ||
    waarde === "timer" ||
    waarde === "testuitslag" ||
    waarde === "executie" ||
    waarde === "vrij"
  );
}

export function isSchermOvergang(waarde: unknown): waarde is SchermOvergang {
  return waarde === "hard" || waarde === "zacht" || waarde === "zwart";
}

export function isSchermGeluid(waarde: unknown): waarde is SchermGeluid {
  return (
    waarde === "spanning" ||
    waarde === "goed" ||
    waarde === "fout" ||
    waarde === "alarm" ||
    waarde === "gong" ||
    waarde === "applaus"
  );
}

function isRecord(waarde: unknown): waarde is Record<string, unknown> {
  return Boolean(waarde) && typeof waarde === "object" && !Array.isArray(waarde);
}

export function isShowState(waarde: unknown): waarde is ShowState {
  if (!isRecord(waarde)) return false;
  if (waarde.versie !== 1) return false;
  if (waarde.actief !== null && typeof waarde.actief !== "string") return false;
  if (typeof waarde.sinds !== "number" || !Number.isFinite(waarde.sinds)) {
    return false;
  }
  if (
    waarde.wachtTot !== null &&
    (typeof waarde.wachtTot !== "number" || !Number.isFinite(waarde.wachtTot))
  ) {
    return false;
  }
  return (
    typeof waarde.zwart === "boolean" &&
    typeof waarde.pauze === "boolean" &&
    typeof waarde.automatischDoor === "boolean" &&
    typeof waarde.geluidAan === "boolean" &&
    typeof waarde.revisie === "number"
  );
}

export function isSchermenSessie(waarde: unknown): waarde is SchermenSessie {
  if (!isRecord(waarde)) return false;
  return (
    waarde.versie === 1 &&
    typeof waarde.toolId === "string" &&
    isShowState(waarde.state) &&
    (waarde.beelden === undefined ||
      (isRecord(waarde.beelden) &&
        Object.values(waarde.beelden).every(
          (url) => typeof url === "string",
        )))
  );
}

export function isSchermProjectie(waarde: unknown): waarde is SchermProjectie {
  if (!isRecord(waarde)) return false;
  return (
    typeof waarde.id === "string" &&
    typeof waarde.naam === "string" &&
    isSchermSoort(waarde.soort) &&
    isSchermOvergang(waarde.overgang) &&
    (waarde.kleur === undefined || typeof waarde.kleur === "string") &&
    (waarde.boodschap === undefined || typeof waarde.boodschap === "string") &&
    (waarde.beeld === undefined || typeof waarde.beeld === "string") &&
    (waarde.alt === undefined || typeof waarde.alt === "string") &&
    (waarde.geluid === undefined || isSchermGeluid(waarde.geluid))
  );
}

export function isShowSnapshot(waarde: unknown): waarde is ShowSnapshot {
  if (!isRecord(waarde)) return false;
  if (waarde.versie !== 1) return false;
  if (
    typeof waarde.id !== "string" ||
    typeof waarde.naam !== "string" ||
    (waarde.scene !== null && !isSchermProjectie(waarde.scene)) ||
    (waarde.volgende !== null && typeof waarde.volgende !== "string") ||
    typeof waarde.zwart !== "boolean" ||
    typeof waarde.pauze !== "boolean" ||
    typeof waarde.automatisch !== "boolean" ||
    typeof waarde.sinds !== "number" ||
    typeof waarde.revisie !== "number" ||
    typeof waarde.geluidAan !== "boolean" ||
    typeof waarde.volume !== "number"
  ) {
    return false;
  }
  return (
    waarde.wachtTot === null ||
    (typeof waarde.wachtTot === "number" && Number.isFinite(waarde.wachtTot))
  );
}
