/**
 * De portofoon: een tijdelijke chat binnen de sessie. De spelleider bewaart
 * alle berichten en beoordeelt elke actie. Een speler ziet nooit meer dan zijn
 * eigen naam, zijn eigen kleur en de berichten die voor hem bedoeld zijn.
 */

export type PortofoonStatus = "open" | "gesloten";
export type PortofoonSoort = "speler" | "systeem";

export type PortofoonUitslag =
  | "ok"
  | "leeg"
  | "teLang"
  | "maximum"
  | "snelheid"
  | "gedempt"
  | "gesloten"
  | "onbekend"
  | "nietJouw"
  | "nietLaatste"
  | "teLaat"
  | "teGroot"
  | "geenAlt"
  | "geenMedia"
  | "nietToegestaan";

export interface PortofoonDefinitie {
  toolId: string;
  toolNaam: string;
  naam: string;
  kanaal: string;
  anoniem: boolean;
  /** 0 betekent onbeperkt. */
  maximaleBerichten: number;
  geschiedenis: number;
  afbeeldingen: boolean;
  video: boolean;
  audio: boolean;
  moderatie: boolean;
  /** Maximaal aantal berichten per minuut per speler. */
  snelheid: number;
  problemen: string[];
}

export interface PortofoonLid {
  kleur: string;
  symbool: string;
  /** Het groepskanaal. Leeg betekent het kanaal van de hele sessie. */
  kanaal?: string;
  aantal: number;
  gedempt: boolean;
  /** Tijdstippen van recente berichten, voor de snelheidslimiet. */
  tijden: number[];
  /** Vanaf dit moment ziet dit lid nieuwe berichten als nieuw. */
  sinds: number;
  /** Het tijdstip van het laatste bericht dat dit lid ontving. */
  gezienTot?: number;
}

export interface PortofoonBijlage {
  bestandsnaam: string;
  type: string;
  bytes: number;
  /** Verplicht: zonder tekstalternatief is het bestand niet te begrijpen. */
  alt: string;
}

export interface PortofoonBericht {
  id: string;
  soort: PortofoonSoort;
  /** Het groepskanaal waarin dit bericht is verstuurd. */
  kanaal?: string;
  /** De canonieke spelersnaam. Alleen op het spelleiderapparaat. */
  van: string | null;
  tekst: string;
  tijd: number;
  /** Alleen de gegevens van een foto, video of audio. De bytes blijven lokaal. */
  bijlage?: PortofoonBijlage;
}

export interface PortofoonState {
  versie: 1;
  status: PortofoonStatus;
  berichten: PortofoonBericht[];
  leden: Record<string, PortofoonLid>;
  /** Vaste stijl per speler, ook na een tijdelijk vertrek. */
  stijlen: Record<string, number>;
  gewistOp: number | null;
  gestartOp: number;
  revisie: number;
}

export interface PortofoonSessie {
  versie: 1;
  toolId: string;
  state: PortofoonState;
}

export interface PortofoonBerichtProjectie {
  id: string;
  soort: PortofoonSoort;
  /** Null bij een anonieme afzender. Nooit de naam van een ander. */
  van: string | null;
  kleur: string | null;
  symbool: string | null;
  tekst: string;
  tijd: number;
  eigen: boolean;
  /** Ouder dan het moment waarop deze kijker lid werd. */
  eerder: boolean;
  /** Alleen bij een eigen bericht: hoeveel andere leden het ontvingen. */
  afgeleverd?: number;
  /** Alleen bij een eigen bericht: hoeveel andere leden er zijn. */
  ontvangers?: number;
  bijlage?: PortofoonBijlage;
}

export interface PortofoonJij {
  naam: string;
  kleur: string;
  symbool: string;
  aantal: number;
  /** Null betekent onbeperkt. */
  magNog: number | null;
  gedempt: boolean;
}

export interface PortofoonProjectie {
  versie: 1;
  id: string;
  naam: string;
  /** Het kanaal van deze kijker. Leeg is het kanaal van de hele sessie. */
  kanaal: string;
  /** De naam van de groep, als de kijker in een groep zit. */
  kanaalNaam: string | null;
  /** Waar: de sessie heeft groepen, dus een speler hoort bij één kanaal. */
  kanaalActief: boolean;
  anoniem: boolean;
  status: PortofoonStatus;
  berichten: PortofoonBerichtProjectie[];
  aantal: number;
  maxBerichten: number;
  snelheid: number;
  moderatie: boolean;
  geschiedenis: number;
  afbeeldingen: boolean;
  video: boolean;
  audio: boolean;
  jij: PortofoonJij | null;
  revisie: number;
}

export interface PortofoonVerstuurUitkomst {
  state: PortofoonState;
  uitslag: PortofoonUitslag;
  wachtMs?: number;
}

export interface PortofoonVerwijderUitkomst {
  state: PortofoonState;
  uitslag: PortofoonUitslag;
}

function isRecord(waarde: unknown): waarde is Record<string, unknown> {
  return Boolean(waarde) && typeof waarde === "object" && !Array.isArray(waarde);
}

function isGetal(waarde: unknown): waarde is number {
  return typeof waarde === "number" && Number.isFinite(waarde);
}

export function isPortofoonBijlage(waarde: unknown): waarde is PortofoonBijlage {
  if (!isRecord(waarde)) return false;
  return (
    typeof waarde.bestandsnaam === "string" &&
    typeof waarde.type === "string" &&
    isGetal(waarde.bytes) &&
    typeof waarde.alt === "string"
  );
}

export function isPortofoonState(waarde: unknown): waarde is PortofoonState {
  if (!isRecord(waarde)) return false;
  if (waarde.versie !== 1) return false;
  if (waarde.status !== "open" && waarde.status !== "gesloten") return false;
  if (!Array.isArray(waarde.berichten)) return false;
  if (!isRecord(waarde.leden) || !isRecord(waarde.stijlen)) return false;
  if (waarde.gewistOp !== null && !isGetal(waarde.gewistOp)) return false;
  if (!isGetal(waarde.gestartOp) || !isGetal(waarde.revisie)) return false;
  for (const bericht of waarde.berichten) {
    if (!isRecord(bericht)) return false;
    if (
      typeof bericht.id !== "string" ||
      typeof bericht.tekst !== "string" ||
      (bericht.kanaal !== undefined && typeof bericht.kanaal !== "string") ||
      !isGetal(bericht.tijd) ||
      (bericht.soort !== "speler" && bericht.soort !== "systeem") ||
      (bericht.van !== null && typeof bericht.van !== "string") ||
      (bericht.bijlage !== undefined && !isPortofoonBijlage(bericht.bijlage))
    ) {
      return false;
    }
  }
  for (const lid of Object.values(waarde.leden)) {
    if (!isRecord(lid)) return false;
    if (
      typeof lid.kleur !== "string" ||
      typeof lid.symbool !== "string" ||
      (lid.kanaal !== undefined && typeof lid.kanaal !== "string") ||
      !isGetal(lid.aantal) ||
      typeof lid.gedempt !== "boolean" ||
      !Array.isArray(lid.tijden) ||
      !lid.tijden.every((tijd) => isGetal(tijd)) ||
      !isGetal(lid.sinds) ||
      (lid.gezienTot !== undefined && !isGetal(lid.gezienTot))
    ) {
      return false;
    }
  }
  return Object.values(waarde.stijlen).every((index) => isGetal(index));
}

export function isPortofoonProjectie(
  waarde: unknown,
): waarde is PortofoonProjectie {
  if (!isRecord(waarde)) return false;
  if (waarde.versie !== 1) return false;
  if (waarde.status !== "open" && waarde.status !== "gesloten") return false;
  if (!Array.isArray(waarde.berichten)) return false;
  if (!isGetal(waarde.revisie) || typeof waarde.anoniem !== "boolean") {
    return false;
  }
  if (
    typeof waarde.kanaal !== "string" ||
    (waarde.kanaalNaam !== null && typeof waarde.kanaalNaam !== "string") ||
    typeof waarde.kanaalActief !== "boolean"
  ) {
    return false;
  }
  for (const bericht of waarde.berichten) {
    if (!isRecord(bericht)) return false;
    if (
      typeof bericht.id !== "string" ||
      typeof bericht.tekst !== "string" ||
      !isGetal(bericht.tijd) ||
      typeof bericht.eigen !== "boolean" ||
      typeof bericht.eerder !== "boolean" ||
      (bericht.van !== null && typeof bericht.van !== "string") ||
      (bericht.kleur !== null && typeof bericht.kleur !== "string") ||
      (bericht.symbool !== null && typeof bericht.symbool !== "string") ||
      (bericht.afgeleverd !== undefined && !isGetal(bericht.afgeleverd)) ||
      (bericht.ontvangers !== undefined && !isGetal(bericht.ontvangers)) ||
      (bericht.bijlage !== undefined && !isPortofoonBijlage(bericht.bijlage))
    ) {
      return false;
    }
  }
  return true;
}

export function isPortofoonSessie(waarde: unknown): waarde is PortofoonSessie {
  if (!isRecord(waarde)) return false;
  return (
    waarde.versie === 1 &&
    typeof waarde.toolId === "string" &&
    isPortofoonState(waarde.state)
  );
}
