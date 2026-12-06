import { kern } from "./teksten/kern";
import type { Bericht, Catalogus, TaalInfo, TaalLader } from "./types";
import type { BerichtSleutel } from "./sleutels";

export type { BerichtSleutel } from "./sleutels";
export type { Catalogus, TaalInfo } from "./types";

export const STANDAARD_TAAL = "nl";

const talen = new Map<string, TaalInfo>([
  ["nl", { naam: "Nederlands", richting: "ltr" }],
]);
const laders = new Map<string, TaalLader>([
  ["nl", async () => ({ default: kern })],
]);

/**
 * De Nederlandse kern staat altijd klaar. Elk optioneel onderdeel en elke tool
 * heeft een eigen tekstmodule die zich bij laden hierbij voegt. Zo kan een
 * build teksten weglaten zonder ze uit één groot bestand te filteren.
 */
const eigen = new Map<string, Bericht>(Object.entries(kern));

let catalogus: Map<string, Bericht> = eigen;
let actieveTaal = STANDAARD_TAAL;
let richting: "ltr" | "rtl" = "ltr";
let pluralRegels = new Intl.PluralRules(actieveTaal);

/** Voegt de teksten van een onderdeel of tool toe aan de Nederlandse basis. */
export function registreerTeksten(
  teksten: Readonly<Record<string, Bericht>>,
): void {
  for (const [sleutel, bericht] of Object.entries(teksten)) {
    eigen.set(sleutel, bericht);
  }
}

function pasDocumentAan(): void {
  if (typeof document === "undefined") return;
  document.documentElement.lang = actieveTaal;
  document.documentElement.dir = richting;
}

function vulIn(
  tekst: string,
  params: Record<string, string | number>,
): string {
  return tekst.replace(/\{(\w+)\}/g, (geheel, naam: string) => {
    const waarde = params[naam];
    return waarde === undefined ? geheel : String(waarde);
  });
}

function kiesVorm(bericht: Bericht, aantal: number): string {
  if (typeof bericht === "string") return bericht;
  const regel = pluralRegels.select(aantal);
  return bericht[regel] ?? bericht.other;
}

/**
 * Vertaalt een sleutel en vult `{naam}`-plaatsaanduidingen in. Een sleutel die
 * nog niet geregistreerd is, blijft zichtbaar als sleutel; zo valt een
 * ontbrekende module meteen op.
 */
export function t(
  sleutel: BerichtSleutel,
  params: Record<string, string | number> = {},
): string {
  const bericht = catalogus.get(sleutel) ?? eigen.get(sleutel);
  if (!bericht) return sleutel;
  return vulIn(kiesVorm(bericht, Number(params.aantal ?? 0)), params);
}

export function ernstLabel(ernst: "fout" | "waarschuwing" | "tip"): string {
  return t(`ernst.${ernst}`);
}

export function formatteerGetal(
  waarde: number,
  opties?: Intl.NumberFormatOptions,
): string {
  return new Intl.NumberFormat(actieveTaal, opties).format(waarde);
}

export function registreerTaal(
  code: string,
  info: TaalInfo,
  lader: TaalLader,
): void {
  talen.set(code, info);
  laders.set(code, lader);
}

/** Laadt een taal lui. De Nederlandse basis blijft altijd beschikbaar. */
export async function laadTaal(code: string): Promise<boolean> {
  const lader = laders.get(code);
  if (!lader) return false;
  if (code === actieveTaal) return true;

  const module = await lader();
  catalogus =
    code === STANDAARD_TAAL ? eigen : new Map(Object.entries(module.default));
  actieveTaal = code;
  richting = talen.get(code)?.richting ?? "ltr";
  try {
    pluralRegels = new Intl.PluralRules(code);
  } catch {
    pluralRegels = new Intl.PluralRules(STANDAARD_TAAL);
  }
  pasDocumentAan();
  return true;
}

export function beschikbareTalen(): Array<{ code: string } & TaalInfo> {
  return [...talen.entries()].map(([code, info]) => ({ code, ...info }));
}

export function huidigeTaal(): string {
  return actieveTaal;
}

/** De starttaal. Er is nu één catalogus: Nederlands. */
export function standaardTaal(): string {
  return STANDAARD_TAAL;
}

/**
 * Laadt de starttaal vóór de eerste render. Alleen de gekozen catalogus wordt
 * geladen; andere talen blijven losse, lazy chunks.
 */
export async function laadStandaardTaal(): Promise<void> {
  try {
    await laadTaal(standaardTaal());
  } catch {
    // Een kapotte vertaling mag de app niet tegenhouden.
    await laadTaal(STANDAARD_TAAL);
  }
}
