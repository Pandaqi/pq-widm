import type { ToolSchema } from "../types";

export type DiagnoseErnst = "fout" | "waarschuwing" | "tip";

export type DiagnoseCode =
  | "AANTAL_SPELERS"
  | "ANTWOORD_NIET_IN_LIJST"
  | "BLOK_NOTATIE"
  | "BUITEN_BEREIK"
  | "CODE_COMBINATIE"
  | "DUBBELE_MOL"
  | "DUBBELE_NAAM"
  | "DUBBELE_TOOL"
  | "DUBBELE_SECTIE"
  | "DUBBELE_SLEUTEL"
  | "GEEN_PAKKET"
  | "GEEN_PIJL"
  | "GEEN_EIGENSCHAPSSOORT"
  | "HEADER_MET_PIJL"
  | "KOP_ZONDER_SPATIE"
  | "LEEG"
  | "LEGE_KOP"
  | "LEGE_NAAM"
  | "LEGE_SLEUTEL"
  | "LIMIET"
  | "MOL_NIET_GEVONDEN"
  | "ONBEKENDE_SECTIE"
  | "ONBEKENDE_SLEUTEL"
  | "ONBEKENDE_TOOL"
  | "ONGELDIGE_DATUM"
  | "ONGELDIGE_DUUR"
  | "ONGELDIGE_HOSTCODE"
  | "ONGELDIGE_JA_NEE"
  | "ONGELDIGE_KEUZE"
  | "ONGELDIGE_KLEUR"
  | "ONGELDIG_GETAL"
  | "EIGENSCHAPSSOORT_NODIG"
  | "SUBHEADER_NIET_TOEGESTAAN"
  | "SUBHEADER_NODIG"
  | "SUBHEADER_ZONDER_HEADER"
  | "SUBHEADER_ZONDER_SECTIE"
  | "TE_DIEP"
  | "TOEKOMSTIGE_VERSIE"
  | "VERPLICHT_VELD"
  | "VERWIJZING_NIET_GEVONDEN";

export interface WidmDiagnose {
  ernst: DiagnoseErnst;
  /** 1-based regelnummer in het bronbestand. */
  regel: number;
  code: DiagnoseCode;
  bericht: string;
  hint?: string;
  voorbeeld?: string;
}

export interface DiagnoseExtra {
  hint?: string;
  voorbeeld?: string;
}

export type DiagnoseMelder = (
  ernst: DiagnoseErnst,
  regel: number,
  code: DiagnoseCode,
  bericht: string,
  extra?: DiagnoseExtra,
) => void;

export interface WidmSpeler {
  naam: string;
  kleur?: string;
  team?: string;
  code?: string;
  /** Alleen gezet als de speler met `Mol => Ja` is gemarkeerd. */
  mol?: boolean;
  extra: Record<string, string>;
}

export interface WidmRecord {
  soort: string;
  naam: string;
  waarden: Record<string, unknown>;
  extra: Record<string, string>;
}

export interface WidmTool {
  /** Unieke id binnen dit pakket, bijvoorbeeld `timer` of `timer-2`. */
  id: string;
  /** Schema-id: `timer`, `test` of de id van een pakkettool. */
  type: string;
  /** Canonieke naam in een kop, bijvoorbeeld `Timer` of `Hallo-tool`. */
  typeNaam: string;
  /** Weergavenaam; bij een eigen tool-instantie de naam achter de dubbele punt. */
  naam: string;
  waarden: Record<string, unknown>;
  records: WidmRecord[];
  extra: Record<string, string>;
}

export interface WidmOpdracht {
  id: string;
  naam: string;
  intro?: string;
  pot?: number;
  /** Geplande duur van de opdracht in milliseconden. */
  tijd?: number;
  materiaal?: string[];
  crew?: string[];
  opzet?: string;
  reserve?: string;
  checklist?: string[];
  print?: string[];
  binnen?: boolean;
  tools: WidmTool[];
  extra: Record<string, string>;
}

export interface WidmExtraSectie {
  titel: string;
  regels: string[];
}

export interface WidmPakket {
  versie: number;
  naam: string;
  thema: string;
  spelleider?: string;
  /** Vier cijfers voor de hoststand en de verborgen knopuitslag. */
  hostcode?: string;
  beschrijving?: string;
  aantalSpelers?: number;
  /** Duur in milliseconden. */
  duur?: number;
  bijgewerkt?: string;
  /** De taal van dit pakket, bijvoorbeeld `nl` of `en`. */
  taal?: string;
  /** Pakketten met dezelfde groep horen bij elkaar als taalvarianten. */
  groep?: string;
  /**
   * Zet de digitale lobby, deelnemerslijst en verbinding aan. Zonder deze
   * sleutel staat alles uit en werkt de avond volledig handmatig.
   */
  digitaleTools?: boolean;
  spelers: WidmSpeler[];
  mol?: string;
  opdrachten: WidmOpdracht[];
  extra: Record<string, string>;
  /** Onbekende, toekomstige secties; worden bij export bewaard. */
  extraSecties: WidmExtraSectie[];
}

export interface WidmSamenvatting {
  spelers: number;
  opdrachten: number;
  tools: number;
  records: number;
  fouten: number;
  waarschuwingen: number;
  tips: number;
}

export interface WidmResultaat {
  pakket: WidmPakket;
  diagnoses: WidmDiagnose[];
  samenvatting: WidmSamenvatting;
}

export interface WidmOpties {
  /** Extra schema's van geladen pakkettools, op tool-id. */
  schemas?: Record<string, ToolSchema>;
  /** Weergavenamen van pakkettools: tool-id → naam in de kop. */
  toolNamen?: Record<string, string>;
}

export type Sectie = "pakket" | "spelers" | "mol" | "opdrachten" | "onbekend";
