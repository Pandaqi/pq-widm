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
 * de canonieke naam. Zie docs/roadmap/02-pakketformaat.md.
 */
export const BESTANDSNAMEN: readonly Bestandsdefinitie[] = [
  { soort: "tekst", canoniek: ".widm", aliassen: [] },
  { soort: "pakket", canoniek: ".widm-pakket", aliassen: [".widmpakket", ".zip"] },
  { soort: "thema", canoniek: ".widm-thema", aliassen: [".widmthema"] },
  { soort: "sessie", canoniek: ".widm-sessie", aliassen: [".widmsessie"] },
  { soort: "resultaat", canoniek: ".widm-resultaat", aliassen: [".widmresult"] },
  { soort: "rol", canoniek: ".widm-rol", aliassen: [".widmrol"] },
];

const ALLE_EXTENSIES = BESTANDSNAMEN.flatMap((definitie) => [
  definitie.canoniek,
  ...definitie.aliassen,
]);

export const IMPORT_ACCEPT = [
  ...ALLE_EXTENSIES,
  "application/zip",
  "text/plain",
].join(",");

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
