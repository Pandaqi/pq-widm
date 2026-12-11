import { t } from "../../i18n";
import { leesKleur } from "../../widm/waarde";
import { normaliseer } from "../../widm/normaliseer";
import { leesZipBestanden } from "../../widmpakket";
import { schrijfZip, type ZipItem } from "../../zip-schrijven";
import {
  leesDocument,
  schrijfDocument,
  zoekSleutel,
  type FormaatDiagnose,
} from "../document";

/**
 * Het themaformaat. Een `.widm-thema` is een zip met `thema.txt`, optioneel
 * `thema.css` en `LICENTIE.txt`, en de fonts en beelden waar de tokens naar
 * verwijzen. De themamotor zelf hoort bij M03; dit bestand levert het model,
 * de parser, de schrijver en de controles.
 */

export type ThemaTokenType =
  | "kleur"
  | "font"
  | "lengte"
  | "keuze"
  | "getal"
  | "pad"
  | "tekst";

export interface ThemaTokenDefinitie {
  sleutel: string;
  type: ThemaTokenType;
  standaard: string | number;
  keuzes?: readonly string[];
  min?: number;
  max?: number;
}

export const THEMA_TOKEN_DEFINITIES: readonly ThemaTokenDefinitie[] = [
  { sleutel: "achtergrond", type: "kleur", standaard: "#f7f4ed" },
  { sleutel: "paneel", type: "kleur", standaard: "#ffffff" },
  { sleutel: "paneel-2", type: "kleur", standaard: "#f0ece3" },
  { sleutel: "veld", type: "kleur", standaard: "#ffffff" },
  { sleutel: "tekst", type: "kleur", standaard: "#1b1b1b" },
  { sleutel: "tekst-zwak", type: "kleur", standaard: "#55524c" },
  { sleutel: "lijn", type: "kleur", standaard: "#d8d2c6" },
  { sleutel: "accent", type: "kleur", standaard: "#14532d" },
  { sleutel: "accent-tekst", type: "kleur", standaard: "#ffffff" },
  { sleutel: "succes", type: "kleur", standaard: "#1f7a3f" },
  { sleutel: "waarschuwing", type: "kleur", standaard: "#8a5a00" },
  { sleutel: "gevaar", type: "kleur", standaard: "#a12a1f" },
  { sleutel: "focus", type: "kleur", standaard: "#0b5fff" },
  { sleutel: "scherm-achtergrond", type: "kleur", standaard: "#0b0b0b" },
  { sleutel: "scherm-tekst", type: "kleur", standaard: "#ffffff" },
  { sleutel: "font-kop", type: "font", standaard: "system-ui, sans-serif" },
  { sleutel: "font-body", type: "font", standaard: "system-ui, sans-serif" },
  {
    sleutel: "font-cijfers",
    type: "font",
    standaard: "system-ui, sans-serif",
  },
  { sleutel: "radius", type: "lengte", standaard: "0.5rem" },
  { sleutel: "radius-klein", type: "lengte", standaard: "0.25rem" },
  { sleutel: "radius-groot", type: "lengte", standaard: "0.75rem" },
  {
    sleutel: "schaduw",
    type: "keuze",
    standaard: "klein",
    keuzes: ["geen", "klein", "midden", "groot"],
  },
  { sleutel: "tekstuur", type: "pad", standaard: "geen" },
  {
    sleutel: "tekstuur-dekking",
    type: "getal",
    standaard: 0,
    min: 0,
    max: 1,
  },
  {
    sleutel: "tekstuur-modus",
    type: "keuze",
    standaard: "bedekken",
    keuzes: ["bedekken", "vermenigvuldigen", "scherm", "zacht-licht"],
  },
  { sleutel: "logo", type: "pad", standaard: "geen" },
  { sleutel: "papier", type: "kleur", standaard: "#ffffff" },
  { sleutel: "papier-inkt", type: "kleur", standaard: "#1b1b1b" },
  { sleutel: "versie", type: "getal", standaard: 1, min: 1 },
  { sleutel: "auteur", type: "tekst", standaard: "" },
  { sleutel: "licentie", type: "tekst", standaard: "" },
];

export const THEMA_DEFAULTS: Readonly<Record<string, string | number>> =
  Object.fromEntries(
    THEMA_TOKEN_DEFINITIES.map((token) => [token.sleutel, token.standaard]),
  );

export const TOKEN_PER_SLEUTEL = new Map(
  THEMA_TOKEN_DEFINITIES.map((token) => [
    normaliseer(token.sleutel),
    token,
  ]),
);

const SYSTEEMFONTS = [
  "system-ui",
  "sans-serif",
  "serif",
  "monospace",
  "cursive",
  "fantasy",
  "ui-",
  "-apple-system",
  "blinkmacsystemfont",
  "segoeui",
  "roboto",
  "helvetica",
  "arial",
  "georgia",
  "times",
  "courier",
  "verdana",
  "tahoma",
  "trebuchet",
  "impact",
  "comicsans",
];

export const FONT_EXTENSIES = [".woff2", ".woff", ".ttf", ".otf"];

export interface WidmThemaBestand {
  naam: string;
  versie: number;
  /** Alle tokens, inclusief de defaults van ontbrekende waarden. */
  waarden: Record<string, string | number>;
  /** Onbekende sleutels uit `thema.txt`; blijven bewaard bij export. */
  extra: Record<string, string>;
  css?: string;
  licentie?: string;
  /** Alle andere bestanden in de zip, op pad. */
  bestanden: Record<string, Uint8Array>;
}

export interface ThemaResultaat {
  thema: WidmThemaBestand;
  diagnoses: FormaatDiagnose[];
}

export class ThemaZipError extends Error {
  constructor(bericht: string) {
    super(bericht);
    this.name = "ThemaZipError";
  }
}

export function leegThema(): WidmThemaBestand {
  return {
    naam: "Naamloos thema",
    versie: 1,
    waarden: { ...THEMA_DEFAULTS },
    extra: {},
    bestanden: {},
  };
}

/** Een gewichtsachtervoegsel hoort niet bij de familienaam. */
export const FONT_GEWICHTEN = new Set([
  "thin",
  "extralight",
  "light",
  "book",
  "regular",
  "medium",
  "semibold",
  "bold",
  "extrabold",
  "black",
  "italic",
  "oblique",
  "mono",
]);

/**
 * De familienaam van een fontbestand: `fonts/Recursive-Black.woff2` hoort bij
 * de familie `Recursive`. Gewichtsaanduidingen horen niet bij de naam.
 */
export function fontFamilieVanBestand(pad: string): string {
  const bestandsnaam = pad.split(/[\\/]/).pop() ?? pad;
  const zonderExtensie = bestandsnaam.replace(/\.[a-z0-9]+$/i, "");
  return zonderExtensie
    .split(/[-_ ]+/)
    .filter((deel) => deel && !FONT_GEWICHTEN.has(deel.toLowerCase()))
    .join(" ");
}

export function fontBestaat(font: string, bestanden: readonly string[]): boolean {
  const doel = normaliseer(font.replace(/["']/g, ""));
  if (!doel) return false;
  if (SYSTEEMFONTS.some((systeem) => doel.includes(systeem))) return true;
  if (font.includes(",")) return true;
  return bestanden.some((pad) => {
    const bestandsnaam = pad.split("/").pop() ?? pad;
    const zonderExtensie = bestandsnaam.replace(/\.[a-z0-9]+$/i, "");
    if (normaliseer(zonderExtensie) === doel) return true;
    // `Recursive-Regular.woff2` hoort bij het token `Recursive`.
    return normaliseer(fontFamilieVanBestand(pad)) === doel;
  });
}

export function padBestaat(pad: string, bestanden: readonly string[]): boolean {
  if (normaliseer(pad) === "geen") return true;
  const doel = normaliseer(pad.replace(/\\/g, "/"));
  return bestanden.some(
    (bestand) => normaliseer(bestand.replace(/\\/g, "/")) === doel,
  );
}

export function isVeiligPad(pad: string): boolean {
  if (!pad || pad.startsWith("/") || /^[a-zA-Z]:/.test(pad)) return false;
  return !pad
    .replace(/\\/g, "/")
    .split("/")
    .some((deel) => deel === ".." || deel === "");
}

export interface LeesOpties {
  bestanden?: readonly string[];
}

/**
 * Leest `thema.txt`. Ontbrekende tokens krijgen de default uit de canonieke
 * tabel; een onbekende sleutel is een waarschuwing en blijft bewaard.
 */
