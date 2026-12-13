/**
 * Het gedeelde contract van de core. Ingebouwde tools, pakketten en de app
 * praten via deze types; geen enkele tool importeert een andere tool.
 */

export type Rol = "spelleider" | "speler" | "scherm";

export type VeldType =
  | "tekst"
  | "tekstblok"
  | "getal"
  | "duur"
  | "jaNee"
  | "keuze"
  | "kleur"
  | "lijst"
  | "verwijzing";

export interface VeldDef {
  type: VeldType;
  label: string;
  verplicht?: boolean;
  default?: unknown;
  waarden?: readonly string[];
  /** Oude of alternatieve namen die de parser ook accepteert. */
  aliassen?: readonly string[];
  meerdere?: boolean;
  help?: string;
  min?: number;
  max?: number;
  eenheid?: string;
}

/**
 * Eén herhalend blok binnen een tool. De starter is de naam die in de
 * documentatie en in de "Soort: naam"-vorm van een recordkop gebruikt wordt.
 */
export interface RecordSchema {
  starter: string;
  label: string;
  velden: Record<string, VeldDef>;
}

export interface ToolSchema {
  sleutels: Record<string, VeldDef>;
  records: Record<string, RecordSchema>;
}

export const LEEG_SCHEMA: ToolSchema = { sleutels: {}, records: {} };

export interface ToolMeta {
  id: string;
  naam: string;
  blurb: string;
  familie: string;
  rollen: Rol[];
  heeftWeergave?: boolean;
  tags: string[];
  /** Een oude brede tool die alleen voor bestaande pakketten blijft. */
  verborgen?: boolean;
}

export interface Speler {
  id: string;
  naam: string;
}

export interface OpdrachtStand {
  id: string;
  tool: string;
  waarden: Record<string, unknown>;
}

export interface LogRegel {
  tijd: string;
  tekst: string;
  data?: unknown;
}

export interface Resultaten {
  [sleutel: string]: unknown;
}

export interface Sessie {
  versie: 1;
  id: string;
  pakket: {
    id: string;
    naam: string;
    bestand: string;
    versie: number;
    codeHash?: string;
  };
  gemaakt: string;
  bijgewerkt: string;
  thema: string;
  spelers: Speler[];
  mol?: string;
  opdrachten: OpdrachtStand[];
  tools: Record<string, unknown>;
  pot: { doel: number; huidig: number };
  resultaten: Resultaten;
  log: LogRegel[];
}

export interface Opslag {
  lees(sleutel: string): string | null;
  schrijf(sleutel: string, waarde: string): void;
  verwijder(sleutel: string): void;
}

export interface Ticker {
  nu(): number;
}

export interface Audio {
  speel(cue: string): void;
  stop(): void;
}

export interface Undo {
  begin(naam: string): void;
  commit(): void;
  rollback(): void;
}

export interface Thema {
  id: string;
}

export interface Verbinding {
  online: boolean;
}

export interface ToolDiensten {
  opslag: Opslag;
  ticker: Ticker;
  audio: Audio;
  undo: Undo;
  thema: Thema;
  verbinding: Verbinding;
}

export interface ToolContext {
  root: HTMLElement;
  sessie: Sessie | null;
  diensten: ToolDiensten;
  log: (tekst: string, data?: unknown) => void;
}

export interface ToolInstance {
  state(): unknown;
  load(state: unknown): void;
  summary(): string;
  commands?: Record<string, (arg?: string) => void>;
}

export interface ToolModule {
  meta: ToolMeta;
  schema: ToolSchema;
  create(ctx: ToolContext, waarden: Record<string, unknown>): ToolInstance;
}

export interface PakketUi {
  melding(tekst: string): void;
  bevestig(tekst: string): Promise<boolean>;
}

export interface PakketContext {
  root: HTMLElement;
  app: PakketApp;
  sessie: Sessie | null;
  waarden: Record<string, unknown>;
}

export interface PakketToolBridge {
  summary(): string;
  state(): unknown;
  command(naam: string, arg?: string): void;
}

export interface PakketTool {
  id: string;
  naam: string;
  meta?: Partial<ToolMeta>;
  schema?: ToolSchema;
  start(ctx: PakketContext): void;
  stop?(): void;
  state?(): unknown;
  load?(state: unknown): void;
  summary?(): string;
  commands?: Record<string, (arg?: string) => void>;
}

export interface PakketScreen {
  id: string;
  naam: string;
  toon(ctx: PakketContext): void;
  stop?(): void;
}

export interface PakketOverride {
  start(ctx: PakketContext & { tool: PakketToolBridge }): void;
  stop?(): void;
}

export type PakketEvent = "start" | "stop";

export interface PakketApp {
  addTool(tool: PakketTool): void;
  addScreen(screen: PakketScreen): void;
  removeTool(id: string): void;
  removeScreen(id: string): void;
  override(id: string, vervanging: PakketOverride): void;
  restore(id: string): void;
  on(event: PakketEvent, cb: () => void): void;
  css(css: string): void;
  load(pad: string): void;
  readonly sessie: Sessie | null;
  readonly opslag: Opslag;
  readonly ui: PakketUi;
}
