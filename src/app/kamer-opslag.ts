import {
  isKamerId,
  maakKamerId,
  normaliseerKamerId,
  type KamerRol,
  type LobbyDeelnemer,
} from "../core/verbinding";
import { rolUrl, type Rol } from "./rol";
import type { Route } from "./routes";
import { standaardOpslag } from "./opslag-lagen";

const PREFIX = "pqwidm:v1:";
const APPARAAT = `${PREFIX}apparaat`;
const DEELNAME = `${PREFIX}deelname`;
const TOEGELATEN = `${PREFIX}lobby:`;

export interface Deelname {
  kamer: string;
  speler: string;
  sessieId: string;
}

function apparaatSleutel(): string {
  return `${APPARAAT}`;
}

let tijdelijkApparaat: string | null = null;

/** Een stabiel id per tabblad. Zo herkent de spelleider een herverbinding. */
export function apparaatId(): string {
  try {
    const bewaard = sessionStorage.getItem(apparaatSleutel());
    if (bewaard) return bewaard;
    const nieuw =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `a-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    sessionStorage.setItem(apparaatSleutel(), nieuw);
    return nieuw;
  } catch {
    tijdelijkApparaat ??= `tijdelijk-${Math.random().toString(36).slice(2, 10)}`;
    return tijdelijkApparaat;
  }
}

let kamerOpslagFout = false;

/** Of een kamercode of de toegelaten lijst niet bewaard kon worden. */
export function kamerOpslagMislukt(): boolean {
  return kamerOpslagFout;
}

function bewaarKamer(sessieId: string, kamer: string): boolean {
  const gelukt = standaardOpslag().schrijf(`${PREFIX}kamer:${sessieId}`, kamer);
  if (!gelukt) kamerOpslagFout = true;
  return gelukt;
}

/**
 * Geeft de kamercode van een sessie. Een sessie uit een ouder bestand krijgt
 * er een en bewaart die, zodat een herlaad dezelfde code houdt.
 */
export function zorgKamerId(sessieId: string, bestaand?: string): string {
  if (bestaand && isKamerId(bestaand)) {
    bewaarKamer(sessieId, bestaand);
    return bestaand;
  }
  const opgeslagen = standaardOpslag().lees(`${PREFIX}kamer:${sessieId}`);
  if (opgeslagen && isKamerId(opgeslagen)) return opgeslagen;
  const nieuw = maakKamerId();
  bewaarKamer(sessieId, nieuw);
  return nieuw;
}

export function kamerUitUrl(search?: string): string | null {
  if (typeof window === "undefined" && !search) return null;
  const bron = search ?? window.location.search;
  const waarde = new URLSearchParams(bron).get("kamer");
  if (!waarde) return null;
  const code = normaliseerKamerId(waarde);
  return isKamerId(code) ? code : null;
}

export function bouwDeelLink(
  route: Route,
  rol: Rol,
  kamer: string,
): string {
  const url = new URL(rolUrl(route, rol), window.location.href);
  url.searchParams.set("kamer", kamer);
  return url.href;
}

export function leesDeelname(): Deelname | null {
  try {
    const ruw = sessionStorage.getItem(DEELNAME);
    if (!ruw) return null;
    const gelezen: unknown = JSON.parse(ruw);
    if (!gelezen || typeof gelezen !== "object") return null;
    const object = gelezen as Record<string, unknown>;
    if (
      typeof object.kamer !== "string" ||
      !isKamerId(object.kamer) ||
      typeof object.speler !== "string" ||
      typeof object.sessieId !== "string"
    ) {
      return null;
    }
    return {
      kamer: object.kamer,
      speler: object.speler,
      sessieId: object.sessieId,
    };
  } catch {
    return null;
  }
}

export function bewaarDeelname(deelname: Deelname): void {
  try {
    sessionStorage.setItem(DEELNAME, JSON.stringify(deelname));
  } catch {
    // De deelname geldt dan alleen voor deze pagina.
  }
}

export function wisDeelname(): void {
  try {
    sessionStorage.removeItem(DEELNAME);
  } catch {
    // Niets aan de hand.
  }
}

export interface BewaardeDeelnemer {
  apparaat: string;
  rol: KamerRol;
  naam?: string;
}

/**
 * Goedgekeurde deelnemers overleven een reload van de spelleider. Ze staan per
 * sessie op dit apparaat en bevatten geen peer-id of berichtgeschiedenis.
 */
export function leesToegelaten(sessieId: string): LobbyDeelnemer[] {
  try {
    const ruw = standaardOpslag().lees(`${TOEGELATEN}${sessieId}`);
    if (!ruw) return [];
    const gelezen: unknown = JSON.parse(ruw);
    if (!Array.isArray(gelezen)) return [];
    const lijst: LobbyDeelnemer[] = [];
    for (const item of gelezen) {
      if (!item || typeof item !== "object") continue;
      const object = item as Record<string, unknown>;
      if (typeof object.apparaat !== "string") continue;
      if (object.rol !== "speler" && object.rol !== "scherm") continue;
      lijst.push({
        apparaat: object.apparaat,
        peerId: "",
        rol: object.rol,
        ...(typeof object.naam === "string" && object.naam
          ? { naam: object.naam }
          : {}),
        transport: "broadcast",
        tijd: 0,
        status: "toegelaten",
      });
    }
    return lijst;
  } catch {
    return [];
  }
}

export function bewaarToegelaten(
  sessieId: string,
  lijst: readonly LobbyDeelnemer[],
): boolean {
  try {
    const bewaard: BewaardeDeelnemer[] = lijst.map((deelnemer) => ({
      apparaat: deelnemer.apparaat,
      rol: deelnemer.rol,
      ...(deelnemer.naam ? { naam: deelnemer.naam } : {}),
    }));
    return standaardOpslag().schrijf(
      `${TOEGELATEN}${sessieId}`,
      JSON.stringify(bewaard),
    );
  } catch {
    // Een onverwachte fout laat de lobby in dit tabblad werken.
    return false;
  }
}

export function wisToegelaten(sessieId: string): void {
  standaardOpslag().verwijder(`${TOEGELATEN}${sessieId}`);
}
