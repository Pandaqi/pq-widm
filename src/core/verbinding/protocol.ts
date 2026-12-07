/**
 * Het berichtprotocol tussen spelleider, spelers en scherm.
 *
 * Elk bericht heeft een vaste envelop. De kamer-id is de toegangscode, geen
 * wachtwoord. De spelleider keurt deelnemers goed en is de enige die de
 * officiële stand schrijft.
 */

export const PROTOCOL_VERSIE = 1 as const;
export const KAMER_ALFABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
export const KAMER_LENGTE = 6;
export const MAX_BERICHT_BYTES = 64 * 1024;
export const MAX_BERICHTEN_PER_SECONDE = 500;
export const MAX_DEELNEMERS = 250;
export const APP_ID = "pq-widm.pandaqi.com";

export type KamerRol = "spelleider" | "speler" | "scherm";
export type Transport = "broadcast" | "trystero";
export type BerichtSoort =
  | "hallo"
  | "welkom"
  | "stand"
  | "intentie"
  | "gebeurtenis"
  | "ping"
  | "pong"
  | "weg";

const SOORTEN: readonly BerichtSoort[] = [
  "hallo",
  "welkom",
  "stand",
  "intentie",
  "gebeurtenis",
  "ping",
  "pong",
  "weg",
];

export interface Bericht {
  v: typeof PROTOCOL_VERSIE;
  kamer: string;
  van: string;
  naar?: string;
  soort: BerichtSoort;
  id: string;
  tijd: number;
  data: unknown;
}

export function isKamerRol(waarde: unknown): waarde is KamerRol {
  return waarde === "spelleider" || waarde === "speler" || waarde === "scherm";
}

export function isBerichtSoort(waarde: unknown): waarde is BerichtSoort {
  return (
    typeof waarde === "string" && SOORTEN.includes(waarde as BerichtSoort)
  );
}

/** Een kamer-id van zes tekens zonder 0/O en 1/I. */
export function maakKamerId(bytes?: Uint8Array): string {
  const waarden =
    bytes && bytes.length >= KAMER_LENGTE
      ? bytes
      : new Uint8Array(KAMER_LENGTE);
  if (!bytes) {
    if (typeof crypto !== "undefined" && crypto.getRandomValues) {
      crypto.getRandomValues(waarden);
    } else {
      for (let index = 0; index < waarden.length; index += 1) {
        waarden[index] = Math.floor(Math.random() * 256);
      }
    }
  }
  let id = "";
  for (let index = 0; index < KAMER_LENGTE; index += 1) {
    const waarde = waarden[index] ?? 0;
    id += KAMER_ALFABET[waarde % KAMER_ALFABET.length];
  }
  return id;
}

export function isKamerId(waarde: unknown): waarde is string {
  return (
    typeof waarde === "string" &&
    waarde.length === KAMER_LENGTE &&
    [...waarde].every((teken) => KAMER_ALFABET.includes(teken))
  );
}

/** Maakt van invoer een korte code. De geldigheid controleert de aanroeper. */
export function normaliseerKamerId(waarde: unknown): string {
  return String(waarde ?? "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, KAMER_LENGTE);
}

export function bytesVan(waarde: unknown): number {
  try {
    return new TextEncoder().encode(JSON.stringify(waarde)).byteLength;
  } catch {
    return Number.POSITIVE_INFINITY;
  }
}

function nieuwBerichtId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `b-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export interface BerichtInvoer {
  kamer: string;
  van: string;
  soort: BerichtSoort;
  data: unknown;
  naar?: string;
  id?: string;
  tijd?: number;
}

/** Bouwt een envelop. Geeft `null` als de data niet past of niet kan worden verstuurd. */
export function maakBericht(invoer: BerichtInvoer): Bericht | null {
  const bericht: Bericht = {
    v: PROTOCOL_VERSIE,
    kamer: invoer.kamer,
    van: invoer.van,
    ...(invoer.naar ? { naar: invoer.naar } : {}),
    soort: invoer.soort,
    id: invoer.id ?? nieuwBerichtId(),
    tijd: invoer.tijd ?? Date.now(),
    data: invoer.data,
  };
  if (bytesVan(bericht) > MAX_BERICHT_BYTES) return null;
  return bericht;
}

/** Leest een envelop. Onbekende of kapotte berichten worden genegeerd. */
export function leesBericht(ruw: unknown): Bericht | null {
  if (!ruw || typeof ruw !== "object" || Array.isArray(ruw)) return null;
  const object = ruw as Record<string, unknown>;
  if (object.v !== PROTOCOL_VERSIE) return null;
  if (typeof object.kamer !== "string" || !isKamerId(object.kamer)) return null;
  if (typeof object.van !== "string" || object.van.length === 0) return null;
  if (!isBerichtSoort(object.soort)) return null;
  if (typeof object.id !== "string" || object.id.length === 0) return null;
  if (typeof object.tijd !== "number" || !Number.isFinite(object.tijd)) {
    return null;
  }
  if (object.naar !== undefined && typeof object.naar !== "string") return null;
  if (bytesVan(object) > MAX_BERICHT_BYTES) return null;

  return {
    v: PROTOCOL_VERSIE,
    kamer: object.kamer,
    van: object.van,
    ...(object.naar ? { naar: object.naar as string } : {}),
    soort: object.soort,
    id: object.id,
    tijd: object.tijd,
    data: object.data,
  };
}

/** Houdt bij hoeveel berichten er in een venster zijn verstuurd. */
export class BerichtLimiet {
  private tijden: number[] = [];

  constructor(
    private readonly maximum = MAX_BERICHTEN_PER_SECONDE,
    private readonly venster = 1000,
    private readonly klok: () => number = Date.now,
  ) {}

  mag(nu = this.klok()): boolean {
    this.tijden = this.tijden.filter((tijd) => nu - tijd < this.venster);
    if (this.tijden.length >= this.maximum) return false;
    this.tijden.push(nu);
    return true;
  }

  reset(): void {
    this.tijden = [];
  }
}
