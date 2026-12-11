import type { RecordSchema, ToolSchema, VeldDef } from "../../types";


export const tekst = (label: string, extra: Partial<VeldDef> = {}): VeldDef => ({
  type: "tekst",
  label,
  ...extra,
});

export const blok = (label: string, extra: Partial<VeldDef> = {}): VeldDef => ({
  type: "tekstblok",
  label,
  ...extra,
});

export const getal = (label: string, extra: Partial<VeldDef> = {}): VeldDef => ({
  type: "getal",
  label,
  ...extra,
});

export const duur = (label: string, extra: Partial<VeldDef> = {}): VeldDef => ({
  type: "duur",
  label,
  ...extra,
});

export const jaNee = (label: string, standaard?: boolean): VeldDef => ({
  type: "jaNee",
  label,
  ...(standaard === undefined ? {} : { default: standaard }),
});

export const keuze = (
  label: string,
  waarden: readonly string[],
  standaard?: string,
): VeldDef => ({
  type: "keuze",
  label,
  waarden,
  ...(standaard === undefined ? {} : { default: standaard }),
});

export const lijst = (label: string, extra: Partial<VeldDef> = {}): VeldDef => ({
  type: "lijst",
  label,
  ...extra,
});

export const kleur = (label: string): VeldDef => ({ type: "kleur", label });

export const record = (
  starter: string,
  label: string,
  velden: Record<string, VeldDef>,
): RecordSchema => ({ starter, label, velden });

/**
 * De canonieke tools van het formaat. Deze schema's zijn de enige bron voor
 * validatie, de instellingen-UI, de documentatie en de serialisatie. Een tool
 * die nog geen eigen logica heeft, heeft hier al wel zijn formaat.
 */
export type FormaatToolId =
  | "timer"
  | "test"
  | "schermen"
  | "executie"
  | "code"
  | "portofoon"
  | "hoofdkwartier"
  | "mol"
  | "spelleider"
  | "spellen"
  | "speurtocht"
  | "foto"
  | "video"
  | "knop"
  | "biecht"
  | "molboekje"
  | "hints"
  | "media"
  | "productie";

export interface FormaatTool {
  id: FormaatToolId;
  naam: string;
  schema: ToolSchema;
}
