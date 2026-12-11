export type Bestandssoort =
  | "tekst"
  | "pakket"
  | "thema"
  | "sessie"
  | "resultaat"
  | "rol"
  | "onbekend";

export interface Bestandsdefinitie {
  soort: Exclude<Bestandssoort, "onbekend">;
  canoniek: string;
  aliassen: readonly string[];
}

/**
 * De canonieke bestandsnamen hebben een streepje tussen `widm` en het soort.
 * De oude aaneengeschreven namen blijven importeerbaar; exporteren doet altijd
 * de canonieke naam. Zie docs/formaten/widm.md.
 */
export const BESTANDSNAMEN: readonly Bestandsdefinitie[] = [
  { soort: "tekst", canoniek: ".widm", aliassen: [] },
  { soort: "pakket", canoniek: ".widm-pakket", aliassen: [".widmpakket", ".zip"] },
  { soort: "thema", canoniek: ".widm-thema", aliassen: [".widmthema"] },
  { soort: "sessie", canoniek: ".widm-sessie", aliassen: [".widmsessie"] },
  { soort: "resultaat", canoniek: ".widm-resultaat", aliassen: [".widmresult"] },
  { soort: "rol", canoniek: ".widm-rol", aliassen: [".widmrol"] },
];

/**
 * De bestandskiezer toont alles. Het soort wordt daarna uit de naam en de
 * inhoud geraden. Zo hoeft niemand een bestand eerst te hernoemen.
 */
export const IMPORT_ACCEPT = "*/*";

export function extensieVoor(soort: Bestandssoort): string | undefined {
  return BESTANDSNAMEN.find((definitie) => definitie.soort === soort)?.canoniek;
}

export function herkenBestand(naam: string): Bestandssoort {
  const lager = naam.trim().toLowerCase();
  if (!lager) return "onbekend";
  for (const definitie of BESTANDSNAMEN) {
    for (const extensie of [definitie.canoniek, ...definitie.aliassen]) {
      if (lager.endsWith(extensie)) return definitie.soort;
    }
  }
  return "onbekend";
}

const ZIP_MAGIC = [
  [0x50, 0x4b, 0x03, 0x04],
  [0x50, 0x4b, 0x05, 0x06],
  [0x50, 0x4b, 0x07, 0x08],
] as const;

function heeftZipMagic(bytes: Uint8Array): boolean {
  if (bytes.byteLength < 4) return false;
  return ZIP_MAGIC.some((magic) =>
    magic.every((waarde, index) => bytes[index] === waarde),
  );
}

function bevatAscii(bytes: Uint8Array, tekst: string): boolean {
  const naald = new TextEncoder().encode(tekst);
  if (naald.byteLength === 0 || bytes.byteLength < naald.byteLength) return false;
  for (let start = 0; start <= bytes.byteLength - naald.byteLength; start += 1) {
    let gelijk = true;
    for (let index = 0; index < naald.byteLength; index += 1) {
      if (bytes[start + index] !== naald[index]) {
        gelijk = false;
        break;
      }
    }
    if (gelijk) return true;
  }
  return false;
}

/** Een zip zonder bekende pakketbestanden blijft een zip: de lezer geeft dan
 * een duidelijke fout over het ontbrekende `pakket.widm`. De structuur telt
 * alleen voor binaire bestanden, zodat een tekst die `pakket.widm` noemt geen
 * zip wordt. */
function isZipZonderMagic(bytes: Uint8Array): boolean {
  return (
    bytes.byteLength > 4 &&
    (bevatAscii(bytes, "pakket.widm") || bevatAscii(bytes, "code/main.js"))
  );
}

const WIDM_SECTIE = /^#\s*(Pakket|Spelers|Opdrachten|Mol)\s*$/im;

function leesTekst(bytes: Uint8Array): string | undefined {
  try {
    const decoder = new TextDecoder("utf-8", { fatal: true });
    const tekst = decoder.decode(bytes).replace(/^\uFEFF/, "");
    if (tekst.includes("\u0000")) return undefined;
    return tekst;
  } catch {
    return undefined;
  }
}

function raadJsonSoort(tekst: string): Bestandssoort | undefined {
  const schoon = tekst.trimStart();
  if (!schoon.startsWith("{")) return undefined;
  try {
    const waarde: unknown = JSON.parse(schoon);
    if (!waarde || typeof waarde !== "object" || Array.isArray(waarde)) {
      return undefined;
    }
    const object = waarde as Record<string, unknown>;
    if (object.formaat === "widm-sessie") return "sessie";
    if (object.formaat === "widm-resultaat") return "resultaat";
    if (object.formaat === "widm-rol") return "rol";

    // Oudere exports hebben soms geen `formaat`, maar wel dezelfde vorm.
    if (
      typeof object.id === "string" &&
      typeof object.pakket === "object" &&
      Array.isArray(object.spelers)
    ) {
      return "sessie";
    }
    if (
      typeof object.speler === "string" &&
      typeof object.tool === "string" &&
      Array.isArray(object.antwoorden)
    ) {
      return "resultaat";
    }
    if (typeof object.speler === "string" && typeof object.rol === "string") {
      return "rol";
    }
    return undefined;
  } catch {
    return undefined;
  }
}

/**
 * Raadt het soort bestand. Een expliciete extensie wint altijd. Daarna kijkt
 * de functie naar de bytes: zip, JSON-soort of WIDM-secties.
 */
export function raadBestandssoort(
  naam: string,
  bytes: Uint8Array,
): Bestandssoort {
  const expliciet = herkenBestand(naam);
  if (expliciet !== "onbekend") return expliciet;
  if (heeftZipMagic(bytes)) return "pakket";

  const tekst = leesTekst(bytes);
  if (tekst === undefined) {
    return isZipZonderMagic(bytes) ? "pakket" : "onbekend";
  }

  const json = raadJsonSoort(tekst);
  if (json) return json;
  if (WIDM_SECTIE.test(tekst)) return "tekst";
  return "onbekend";
}

export function isZipSoort(soort: Bestandssoort): boolean {
  return soort === "pakket" || soort === "thema";
}

const TAAL_IN_NAAM = /\.([a-z]{2,3})(?:[-_][a-z]{2,4})?\.(?:widm|widm-pakket|widmpakket|zip)$/i;

/**
 * De taal uit een bestandsnaam: `avond.en.widm` is Engels, `avond.widm` niet.
 * Zo kan iemand per taal een los bestand maken zonder de inhoud te wijzigen.
 */
export function taalVanBestandsnaam(naam: string): string | undefined {
  const gevonden = naam.trim().match(TAAL_IN_NAAM);
  return gevonden?.[1]?.toLowerCase();
}

/** De naam zonder extensie en zonder taalsuffix: `avond.en.widm` wordt `avond`. */
export function basisVanBestandsnaam(naam: string): string | undefined {
  const zonderExtensie = naam
    .trim()
    .replace(/\.(?:widm|widm-pakket|widmpakket|zip)$/i, "");
  const taalVrij = zonderExtensie.replace(
    /\.([a-z]{2,3})(?:[-_][a-z]{2,4})?$/i,
    "",
  );
  return (taalVrij || zonderExtensie).trim() || undefined;
}

const BEKENDE_EXTENSIE =
  /\.(?:widm|widm-[a-z]+|widmpakket|widmthema|widmsessie|widmresult|widmrol|zip)$/i;

/** Geeft een downloadnaam met de canonieke extensie. */
export function bestandsnaamVoor(naam: string, soort: Bestandssoort): string {
  const extensie = extensieVoor(soort) ?? ".widm";
  const basis = naam
    .replace(BEKENDE_EXTENSIE, "")
    .replace(/[^\p{L}\p{N}._-]+/gu, "-")
    .replace(/^-+|-+$/g, "");
  return `${basis || "pakket"}${extensie}`;
}
