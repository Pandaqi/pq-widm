import { kern } from "./teksten/kern";
import {
  apparaatTalen,
  normaliseerTaalcode,
  STANDAARD_TAAL,
  TALEN,
  TAAL_CODES,
} from "./taal";
import type { Bericht, Catalogus, TaalInfo, TaalLader } from "./types";
import type { BerichtSleutel } from "./sleutels";

export type { BerichtSleutel } from "./sleutels";
export type { Catalogus, TaalInfo } from "./types";
export { STANDAARD_TAAL, TALEN, TAAL_CODES } from "./taal";

/**
 * De app koppelt hier een rune-signaal aan. `t()` leest dat signaal, zodat een
 * scherm dat een tekst toont opnieuw tekent bij een taalwissel. Zonder koppeling
 * blijft dit een gewone teller, bijvoorbeeld in een test zonder Svelte.
 */
let leesTaalSignaal: () => number = () => 0;
let meldTaalWissel: (() => void) | undefined;

export function koppelTaalSignaal(
  lees: () => number,
  meld: () => void,
): void {
  leesTaalSignaal = lees;
  meldTaalWissel = meld;
}

const catalogi = new Map<string, Map<string, Bericht>>();
catalogi.set(STANDAARD_TAAL, new Map(Object.entries(kern)));

let actieveTaal = STANDAARD_TAAL;
let richting: "ltr" | "rtl" = "ltr";
let pluralRegels = new Intl.PluralRules(actieveTaal);

/**
 * De laders van de talen die deze build meeneemt. De build zet
 * `__PQ_HEEFT_EN__` op false als Engels niet is gevraagd. Dan valt de tak weg
 * en belandt het Engelse tekstblok niet in de bundel.
 */
declare const __PQ_HEEFT_EN__: boolean | undefined;

const laders = new Map<string, TaalLader>();
laders.set("nl", async () => {
  const module = await import("./talen/nl-runtime");
  return module;
});
if (typeof __PQ_HEEFT_EN__ === "undefined" || __PQ_HEEFT_EN__) {
  laders.set("en", async () => {
    // Twee delen, zodat elke chunk onder het chunkplafond blijft.
    const module = await import("./talen/en-runtime");
    return module;
  });
}

if (typeof document !== "undefined") {
  document.documentElement.lang = actieveTaal;
  document.documentElement.dir = richting;
}

/**
 * Voegt teksten toe aan een taal. Onderdelen en tools doen dit voor hun eigen
 * sleutels. Zonder taal gaat het om de standaardtaal.
 */
export function registreerTeksten(
  teksten: Readonly<Record<string, Bericht>>,
  taal: string = STANDAARD_TAAL,
): void {
  let doel = catalogi.get(taal);
  if (!doel) {
    doel = new Map();
    catalogi.set(taal, doel);
  }
  for (const [sleutel, bericht] of Object.entries(teksten)) {
    doel.set(sleutel, bericht);
  }
  if (taal === actieveTaal) meldTaalWissel?.();
}

function pasDocumentAan(): void {
  if (typeof document === "undefined") return;
  document.documentElement.lang = actieveTaal;
  document.documentElement.dir = richting;
  // De kop van de pagina staat in de HTML als neutrale Engelse terugval. Zodra
  // de taal bekend is, volgen de zichtbare meta-teksten de actieve taal.
  const beschrijving = t("meta.beschrijving");
  for (const meta of document.querySelectorAll(
    'meta[name="description"], meta[property="og:description"], meta[name="twitter:description"]',
  )) {
    meta.setAttribute("content", beschrijving);
  }
  const alt = document.querySelector('meta[property="og:image:alt"]');
  if (alt) alt.setAttribute("content", t("meta.alt"));
  const locale = document.querySelector('meta[property="og:locale"]');
  if (locale) {
    locale.setAttribute("content", actieveTaal === "nl" ? "nl_NL" : "en_US");
  }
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

function kiesVorm(
  bericht: Bericht,
  aantal: number,
  taal: string,
): string {
  if (typeof bericht === "string") return bericht;
  let regels: Intl.PluralRules;
  try {
    regels = taal === actieveTaal ? pluralRegels : new Intl.PluralRules(taal);
  } catch {
    regels = pluralRegels;
  }
  const regel = regels.select(aantal);
  return bericht[regel] ?? bericht.other;
}

/**
 * Vertaalt een sleutel en vult `{naam}`-plaatsaanduidingen in. Ontbreekt de
 * sleutel in de actieve taal, dan valt de app terug op de standaardtaal. Een
 * sleutel die nergens staat blijft zichtbaar als sleutel, zodat een ontbrekende
 * module meteen opvalt.
 */
export function t(
  sleutel: BerichtSleutel,
  params: Record<string, string | number> = {},
): string {
  // Deze read maakt elk scherm dat `t()` gebruikt reactief voor taalwissels.
  leesTaalSignaal();

  const eigen = catalogi.get(actieveTaal)?.get(sleutel);
  const basis = catalogi.get(STANDAARD_TAAL)?.get(sleutel);
  const bericht = eigen ?? basis;
  if (!bericht) return sleutel;
  const taal = eigen ? actieveTaal : STANDAARD_TAAL;
  return vulIn(kiesVorm(bericht, Number(params.aantal ?? 0), taal), params);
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

/** Een datum in de taal van de app. Een onleesbare datum blijft ongewijzigd. */
export function formatteerDatum(
  waarde: string | number | Date,
  opties: Intl.DateTimeFormatOptions = { year: "numeric", month: "long", day: "numeric" },
): string {
  const datum = waarde instanceof Date ? waarde : new Date(waarde);
  if (Number.isNaN(datum.getTime())) return String(waarde);
  return new Intl.DateTimeFormat(actieveTaal, opties).format(datum);
}

export function registreerTaal(
  code: string,
  info: TaalInfo,
  lader: TaalLader,
): void {
  TALEN[code] = info;
  if (!TAAL_CODES.includes(code)) TAAL_CODES.push(code);
  laders.set(code, lader);
}

/** Laadt een taal lui. De standaardtaal blijft altijd als terugval staan. */
export async function laadTaal(code: string): Promise<boolean> {
  const lader = laders.get(code);
  if (!lader) return false;

  let module: { default?: Catalogus };
  try {
    module = await lader();
  } catch {
    return false;
  }
  if (module?.default) {
    // Samenvoegen, niet vervangen. Schermen die al Engelse teksten hebben
    // geregistreerd, houden die vast na een taalwissel.
    const bestaand = catalogi.get(code) ?? new Map<string, Bericht>();
    for (const [sleutel, bericht] of Object.entries(module.default)) {
      bestaand.set(sleutel, bericht);
    }
    catalogi.set(code, bestaand);
  }

  actieveTaal = code;
  richting = TALEN[code]?.richting ?? "ltr";
  try {
    pluralRegels = new Intl.PluralRules(code);
  } catch {
    pluralRegels = new Intl.PluralRules(STANDAARD_TAAL);
  }
  pasDocumentAan();
  meldTaalWissel?.();
  return true;
}

export function beschikbareTalen(): Array<{ code: string } & TaalInfo> {
  return TAAL_CODES.filter((code) => laders.has(code)).map((code) => ({
    code,
    ...(TALEN[code] ?? { naam: code, richting: "ltr" as const }),
  }));
}

export function heeftTaal(code: string): boolean {
  return laders.has(code);
}

export function huidigeTaal(): string {
  // Ook een lezer buiten een component, zoals de pakketkeuze, moet bij een
  // taalwissel opnieuw tekenen. Daarom leest deze functie het signaal.
  leesTaalSignaal();
  return actieveTaal;
}

export function huidigeRichting(): "ltr" | "rtl" {
  return richting;
}

/** De starttaal. Zonder buildvariabele is dat Nederlands. */
export function standaardTaal(): string {
  return STANDAARD_TAAL;
}

/**
 * Kiest de taal bij het starten. Een opgeslagen keuze gaat voor. Zonder keuze
 * volgt de app de apparaattaal als die beschikbaar is. Anders Nederlands.
 */
export function kiesStartTaal(voorkeur?: string): string {
  const beschikbaar = beschikbareTalen().map((taal) => taal.code);
  if (voorkeur && voorkeur !== "systeem") {
    const gekozen = normaliseerTaalcode(voorkeur);
    if (gekozen && beschikbaar.includes(gekozen)) return gekozen;
  }
  if (!voorkeur || voorkeur === "systeem") {
    for (const code of apparaatTalen()) {
      if (beschikbaar.includes(code)) return code;
    }
  }
  return beschikbaar.includes(STANDAARD_TAAL)
    ? STANDAARD_TAAL
    : (beschikbaar[0] ?? STANDAARD_TAAL);
}

/**
 * Laadt de taal waarmee de app opent. Een apparaat dat Engels prefereert ziet
 * meteen Engels, tenzij de gebruiker eerder Nederlands koos.
 */
export async function laadStartTaal(voorkeur?: string): Promise<void> {
  const code = kiesStartTaal(voorkeur);
  if (await laadTaal(code)) return;
  await laadTaal(STANDAARD_TAAL);
}

/** Blijft bestaan voor bestaande aanroepen; laadt nu de gekozen starttaal. */
export async function laadStandaardTaal(): Promise<void> {
  await laadStartTaal();
}
