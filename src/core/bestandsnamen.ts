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
