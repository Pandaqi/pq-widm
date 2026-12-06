import { t } from "../i18n";
import { leesKleur } from "../widm/waarde";
import { normaliseer } from "../widm/normaliseer";
import { leesZipBestanden } from "../widmpakket";
import { schrijfZip, type ZipItem } from "../zip-schrijven";
import {
  leesDocument,
  schrijfDocument,
  zoekSleutel,
  type FormaatDiagnose,
} from "./document";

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

const TOKEN_PER_SLEUTEL = new Map(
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

const FONT_EXTENSIES = [".woff2", ".woff", ".ttf", ".otf"];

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

function leegThema(): WidmThemaBestand {
  return {
    naam: "Naamloos thema",
    versie: 1,
    waarden: { ...THEMA_DEFAULTS },
    extra: {},
    bestanden: {},
  };
}

/** Een gewichtsachtervoegsel hoort niet bij de familienaam. */
const FONT_GEWICHTEN = new Set([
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

function fontBestaat(font: string, bestanden: readonly string[]): boolean {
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

function padBestaat(pad: string, bestanden: readonly string[]): boolean {
  if (normaliseer(pad) === "geen") return true;
  const doel = normaliseer(pad.replace(/\\/g, "/"));
  return bestanden.some(
    (bestand) => normaliseer(bestand.replace(/\\/g, "/")) === doel,
  );
}

function isVeiligPad(pad: string): boolean {
  if (!pad || pad.startsWith("/") || /^[a-zA-Z]:/.test(pad)) return false;
  return !pad
    .replace(/\\/g, "/")
    .split("/")
    .some((deel) => deel === ".." || deel === "");
}

interface LeesOpties {
  bestanden?: readonly string[];
}

/**
 * Leest `thema.txt`. Ontbrekende tokens krijgen de default uit de canonieke
 * tabel; een onbekende sleutel is een waarschuwing en blijft bewaard.
 */
export function parseThema(
  tekst: string,
  opties: LeesOpties = {},
): ThemaResultaat {
  const document = leesDocument(tekst);
  const diagnoses = [...document.diagnoses];
  const thema = leegThema();
  const bestanden = opties.bestanden ?? [];

  const sectie = document.secties.find(
    (item) => normaliseer(item.titel) === normaliseer("Thema"),
  );
  if (!sectie) {
    diagnoses.push({
      ernst: "fout",
      regel: 1,
      code: "THEMA_GEEN_THEMA",
      bericht: t("thema.geenThema"),
    });
    return { thema, diagnoses };
  }

  for (const andere of document.secties) {
    if (andere === sectie) continue;
    diagnoses.push({
      ernst: "waarschuwing",
      regel: andere.regel,
      code: "THEMA_ONBEKENDE_SECTIE",
      bericht: t("thema.onbekendeSectie", { titel: andere.titel }),
    });
  }

  const naam = zoekSleutel(sectie.sleutels, "Naam");
  thema.naam = naam?.waarde.trim() ?? "";
  if (!thema.naam) {
    diagnoses.push({
      ernst: "fout",
      regel: naam?.regel ?? sectie.regel,
      code: "THEMA_NAAM",
      bericht: t("thema.naamVerplicht"),
    });
    thema.naam = "Naamloos thema";
  }

  for (const { sleutel, waarde, regel } of sectie.sleutels) {
    if (normaliseer(sleutel) === normaliseer("Naam")) continue;
    const token = TOKEN_PER_SLEUTEL.get(normaliseer(sleutel));
    if (!token) {
      thema.extra[sleutel] = waarde;
      diagnoses.push({
        ernst: "waarschuwing",
        regel,
        code: "THEMA_ONBEKENDE_SLEUTEL",
        bericht: t("thema.onbekendeSleutel", { sleutel }),
      });
      continue;
    }

    switch (token.type) {
      case "kleur": {
        const kleur = leesKleur(waarde);
        if (!kleur) {
          diagnoses.push({
            ernst: "fout",
            regel,
            code: "THEMA_KLEUR",
            bericht: t("thema.ongeldigeKleur", {
              sleutel: token.sleutel,
              waarde,
            }),
          });
          continue;
        }
        thema.waarden[token.sleutel] = kleur;
        continue;
      }
      case "font": {
        if (!waarde.trim()) {
          diagnoses.push({
            ernst: "fout",
            regel,
            code: "THEMA_FONT",
            bericht: t("thema.ongeldigFont", { sleutel: token.sleutel }),
          });
          continue;
        }
        if (/url\s*\(|@font-face/i.test(waarde)) {
          diagnoses.push({
            ernst: "fout",
            regel,
            code: "THEMA_FONT",
            bericht: t("thema.ongeldigFont", { sleutel: token.sleutel }),
          });
          continue;
        }
        thema.waarden[token.sleutel] = waarde.trim();
        if (!fontBestaat(waarde, bestanden)) {
          diagnoses.push({
            ernst: "waarschuwing",
            regel,
            code: "THEMA_FONT_ONTBREEKT",
            bericht: t("thema.fontOntbreekt", { waarde }),
          });
        }
        continue;
      }
      case "lengte": {
        const schoon = waarde.trim();
        if (!/^(?:0|\d+(?:[.,]\d+)?(?:px|rem))$/.test(schoon)) {
          diagnoses.push({
            ernst: "fout",
            regel,
            code: "THEMA_LENGTE",
            bericht: t("thema.ongeldigeLengte", { sleutel: token.sleutel }),
          });
          continue;
        }
        thema.waarden[token.sleutel] = schoon.replace(",", ".");
        continue;
      }
      case "keuze": {
        const gekozen = token.keuzes?.find(
          (keuze) => normaliseer(keuze) === normaliseer(waarde),
        );
        if (!gekozen) {
          diagnoses.push({
            ernst: "fout",
            regel,
            code: "THEMA_KEUZE",
            bericht: t("thema.ongeldigeKeuze", {
              sleutel: token.sleutel,
              opties: (token.keuzes ?? []).join(", "),
            }),
          });
          continue;
        }
        thema.waarden[token.sleutel] = gekozen;
        continue;
      }
      case "getal": {
        const getal = Number(waarde.trim().replace(",", "."));
        if (
          !Number.isFinite(getal) ||
          (token.min !== undefined && getal < token.min) ||
          (token.max !== undefined && getal > token.max)
        ) {
          diagnoses.push({
            ernst: "fout",
            regel,
            code: "THEMA_GETAL",
            bericht: t("thema.ongeldigGetal", {
              sleutel: token.sleutel,
              min: token.min ?? 0,
              max: token.max ?? "…",
            }),
          });
          continue;
        }
        thema.waarden[token.sleutel] = getal;
        continue;
      }
      case "pad": {
        const pad = waarde.trim();
        if (normaliseer(pad) !== "geen" && !isVeiligPad(pad)) {
          diagnoses.push({
            ernst: "fout",
            regel,
            code: "THEMA_PAD",
            bericht: t("thema.ongeldigPad", { sleutel: token.sleutel }),
          });
          continue;
        }
        thema.waarden[token.sleutel] = pad;
        if (!padBestaat(pad, bestanden)) {
          diagnoses.push({
            ernst: "waarschuwing",
            regel,
            code: "THEMA_PAD_ONTBREEKT",
            bericht: t("thema.padOntbreekt", { pad }),
          });
        }
        continue;
      }
      case "tekst": {
        thema.waarden[token.sleutel] = waarde;
        continue;
      }
    }
  }

  const versie = thema.waarden.versie;
  thema.versie =
    typeof versie === "number" && Number.isInteger(versie) && versie >= 1
      ? versie
      : 1;
  if (thema.versie > 1) {
    diagnoses.push({
      ernst: "waarschuwing",
      regel: zoekSleutel(sectie.sleutels, "Versie")?.regel ?? sectie.regel,
      code: "THEMA_VERSIE",
      bericht: t("thema.versie", { versie: thema.versie }),
    });
  }

  return { thema, diagnoses };
}

function schrijfWaarde(waarde: string | number): string {
  return typeof waarde === "number" ? String(waarde) : waarde;
}

/** Schrijft een volledig, canoniek `thema.txt`. */
export function serialiseerThema(thema: WidmThemaBestand): string {
  const sleutels: Array<readonly [string, string]> = [
    ["Naam", thema.naam || "Naamloos thema"],
    ["Versie", String(thema.versie)],
  ];

  for (const token of THEMA_TOKEN_DEFINITIES) {
    if (token.sleutel === "versie") continue;
    const waarde = thema.waarden[token.sleutel] ?? token.standaard;
    if (
      token.type === "tekst" &&
      (waarde === "" || waarde === token.standaard)
    ) {
      continue;
    }
    sleutels.push([token.sleutel, schrijfWaarde(waarde)]);
  }

  for (const [sleutel, waarde] of Object.entries(thema.extra)) {
    sleutels.push([sleutel, waarde]);
  }

  return schrijfDocument([{ titel: "Thema", sleutels }]);
}

const THEMA_BESTANDEN = new Set(["thema.txt", "thema.css", "LICENTIE.txt"]);

/** Schrijft een `.widm-thema`-zip met tekst, css, licentie en assets. */
export function schrijfWidmThema(thema: WidmThemaBestand): Uint8Array {
  const encoder = new TextEncoder();
  const items: ZipItem[] = [
    { naam: "thema.txt", data: encoder.encode(serialiseerThema(thema)) },
  ];

  if (thema.css !== undefined) {
    items.push({ naam: "thema.css", data: encoder.encode(thema.css) });
  }
  if (thema.licentie !== undefined) {
    items.push({
      naam: "LICENTIE.txt",
      data: encoder.encode(thema.licentie),
    });
  }

  for (const [naam, data] of Object.entries(thema.bestanden)) {
    if (THEMA_BESTANDEN.has(naam)) continue;
    items.push({ naam, data });
  }

  return schrijfZip(items);
}

function telSoort(
  bestanden: readonly string[],
  extensies: readonly string[],
): number {
  return bestanden.filter((naam) =>
    extensies.some((extensie) => naam.toLowerCase().endsWith(extensie)),
  ).length;
}

/**
 * Leest een `.widm-thema`-zip. Zipfouten gooien; inhoudelijke fouten worden
 * diagnostiek, zodat de import altijd iets kan laten zien.
 */
export async function leesWidmThema(
  data: Uint8Array,
): Promise<ThemaResultaat> {
  if (data.byteLength > 8 * 1024 * 1024) {
    throw new ThemaZipError(t("thema.grootte"));
  }

  let bestanden: Record<string, Uint8Array>;
  try {
    bestanden = await leesZipBestanden(data);
  } catch (fout) {
    throw new ThemaZipError(
      fout instanceof Error ? fout.message : t("thema.zipFout"),
    );
  }

  const namen = Object.keys(bestanden);
  if (namen.length > 20) {
    throw new ThemaZipError(t("thema.teVeelBestanden"));
  }
  for (const naam of namen) {
    const bytes = bestanden[naam];
    if (bytes && bytes.byteLength > 2 * 1024 * 1024) {
      throw new ThemaZipError(t("thema.bestandTeGroot", { naam }));
    }
  }

  const decoder = new TextDecoder("utf-8");
  const tekstBytes = bestanden["thema.txt"];
  if (!tekstBytes) {
    const leeg = leegThema();
    leeg.bestanden = {};
    return {
      thema: leeg,
      diagnoses: [
        {
          ernst: "fout",
          regel: 1,
          code: "THEMA_BESTAND_ONTBREEKT",
          bericht: t("thema.bestandOntbreekt"),
        },
      ],
    };
  }

  const assets = namen.filter((naam) => !THEMA_BESTANDEN.has(naam));
  const resultaat = parseThema(decoder.decode(tekstBytes).replace(/^\uFEFF/, ""), {
    bestanden: assets,
  });
  const thema = resultaat.thema;
  thema.bestanden = Object.fromEntries(
    assets.map((naam) => [naam, bestanden[naam] as Uint8Array]),
  );

  const cssBytes = bestanden["thema.css"];
  if (cssBytes) {
    thema.css = decoder.decode(cssBytes).replace(/^\uFEFF/, "");
    resultaat.diagnoses.push({
      ernst: "waarschuwing",
      regel: 1,
      code: "THEMA_CSS",
      bericht: t("thema.css"),
    });
  }

  const licentieBytes = bestanden["LICENTIE.txt"];
  if (licentieBytes) {
    thema.licentie = decoder.decode(licentieBytes).replace(/^\uFEFF/, "");
  } else if (assets.length > 0) {
    resultaat.diagnoses.push({
      ernst: "waarschuwing",
      regel: 1,
      code: "THEMA_LICENTIE",
      bericht: t("thema.licentie"),
    });
  }

  const fonts = telSoort(assets, FONT_EXTENSIES);
  if (fonts > 4) {
    resultaat.diagnoses.push({
      ernst: "fout",
      regel: 1,
      code: "THEMA_TE_VEEL_FONTS",
      bericht: t("thema.teVeelFonts"),
    });
  }
  if (telSoort(assets, [".png", ".jpg", ".jpeg", ".webp", ".gif"]) > 6) {
    resultaat.diagnoses.push({
      ernst: "fout",
      regel: 1,
      code: "THEMA_TE_VEEL_BEELDEN",
      bericht: t("thema.teVeelBeelden"),
    });
  }

  return resultaat;
}
