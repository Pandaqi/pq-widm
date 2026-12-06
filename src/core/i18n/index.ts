import { nl, type BerichtSleutel } from "./nl";
import type {
  Bericht,
  Catalogus,
  TaalInfo,
  TaalLader,
} from "./types";

export type { BerichtSleutel } from "./nl";
export type { Catalogus, TaalInfo } from "./types";

export const STANDAARD_TAAL = "nl";

const talen = new Map<string, TaalInfo>([
  ["nl", { naam: "Nederlands", richting: "ltr" }],
]);
const laders = new Map<string, TaalLader>([
  ["nl", async () => ({ default: nl })],
]);

let catalogus: Catalogus = nl;
let actieveTaal = STANDAARD_TAAL;
let richting: "ltr" | "rtl" = "ltr";
let pluralRegels = new Intl.PluralRules(actieveTaal);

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
 * Vertaalt een sleutel en vult `{naam}`-plaatsaanduidingen in. Zonder
 * geladen catalogus valt de functie terug op het Nederlands.
 */
export function t(
  sleutel: BerichtSleutel,
  params: Record<string, string | number> = {},
): string {
  const bericht = catalogus[sleutel] ?? nl[sleutel];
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
  catalogus = module.default;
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