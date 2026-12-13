import type { ToolSchema } from "../types";
import { normaliseer } from "./normaliseer";
import type { FormaatTool, FormaatToolId } from "./schemas-delen/basis";
import {
  code,
  executie,
  schermen,
  test,
  timer,
} from "./schemas-delen/tools-a";
import {
  hoofdkwartier,
  mol,
  portofoon,
  speurtocht,
} from "./schemas-delen/tools-b";
import {
  afvallers,
  bommen,
  dilemma,
  jury,
  koffers,
  pot,
  spellen,
  troeven,
  veiling,
} from "./schemas-delen/tools-spellen";
import { foto, inzending, video } from "./schemas-delen/tools-inzending";
import {
  biecht,
  hints,
  knop,
  media,
  molboekje,
  productie,
  spelleider,
  verhoor,
} from "./schemas-delen/tools-c";

export type { FormaatTool, FormaatToolId } from "./schemas-delen/basis";
export {
  OPDRACHT_VELDEN,
  PAKKET_VELDEN,
  SPELER_VELDEN,
} from "./schemas-delen/velden";

/**
 * De volgorde hier is de volgorde in de editor en de hub. Oude, brede tools
 * staan achteraan en zijn verborgen: bestaande pakketten blijven werken,
 * nieuwe pakketten kiezen de losse hulpmiddelen.
 */
export const FORMAAT_TOOLS: readonly FormaatTool[] = [
  { id: "timer", naam: "Timer", schema: timer },
  { id: "test", naam: "Test", schema: test },
  { id: "schermen", naam: "Schermen", schema: schermen },
  { id: "executie", naam: "Executie", schema: executie },
  { id: "code", naam: "Code", schema: code },
  { id: "portofoon", naam: "Portofoon", schema: portofoon },
  { id: "hoofdkwartier", naam: "Hoofdkwartier", schema: hoofdkwartier },
  { id: "mol", naam: "Rollen", schema: mol },
  { id: "spelleider", naam: "Spelleider", schema: spelleider },
  { id: "pot", naam: "Pot en penningmeester", schema: pot },
  { id: "troeven", naam: "Troeven", schema: troeven },
  { id: "afvallers", naam: "Afvallers", schema: afvallers },
  { id: "veiling", naam: "Veiling", schema: veiling },
  { id: "koffers", naam: "Koffers", schema: koffers },
  { id: "bommen", naam: "Bommen", schema: bommen },
  { id: "dilemma", naam: "Dilemma's", schema: dilemma },
  { id: "jury", naam: "Jury", schema: jury },
  { id: "speurtocht", naam: "Speurtocht", schema: speurtocht },
  { id: "inzending", naam: "Inzendingen", schema: inzending },
  { id: "knop", naam: "Knop", schema: knop },
  { id: "verhoor", naam: "Verhoor", schema: verhoor },
  { id: "biecht", naam: "Biecht", schema: biecht },
  { id: "molboekje", naam: "Molboekje", schema: molboekje },
  { id: "hints", naam: "Hints", schema: hints },
  { id: "media", naam: "Media", schema: media },
  { id: "productie", naam: "Productie", schema: productie },
  // Oude namen. Alleen voor pakketten die al bestaan.
  { id: "spellen", naam: "Spellen", schema: spellen, verborgen: true },
  { id: "foto", naam: "Foto", schema: foto, verborgen: true },
  { id: "video", naam: "Video", schema: video, verborgen: true },
];

export const FORMAAT_SCHEMAS: Record<FormaatToolId, ToolSchema> = {
  timer,
  test,
  schermen,
  executie,
  code,
  portofoon,
  hoofdkwartier,
  mol,
  spelleider,
  pot,
  troeven,
  afvallers,
  veiling,
  koffers,
  bommen,
  dilemma,
  jury,
  spellen,
  speurtocht,
  inzending,
  foto,
  video,
  knop,
  verhoor,
  biecht,
  molboekje,
  hints,
  media,
  productie,
};

export const FORMAAT_NAMEN: Record<FormaatToolId, string> = {
  timer: "Timer",
  test: "Test",
  schermen: "Schermen",
  executie: "Executie",
  code: "Code",
  portofoon: "Portofoon",
  hoofdkwartier: "Hoofdkwartier",
  mol: "Rollen",
  spelleider: "Spelleider",
  pot: "Pot en penningmeester",
  troeven: "Troeven",
  afvallers: "Afvallers",
  veiling: "Veiling",
  koffers: "Koffers",
  bommen: "Bommen",
  dilemma: "Dilemma's",
  jury: "Jury",
  spellen: "Spellen",
  speurtocht: "Speurtocht",
  inzending: "Inzendingen",
  foto: "Foto",
  video: "Video",
  knop: "Knop",
  verhoor: "Verhoor",
  biecht: "Biecht",
  molboekje: "Molboekje",
  hints: "Hints",
  media: "Media",
  productie: "Productie",
};

/** Genormaliseerde weergavenaam → tool-id. */
export const TOOLNAMEN: Readonly<Record<string, FormaatToolId>> = {
  ...Object.fromEntries(
    FORMAAT_TOOLS.map((tool) => [normaliseer(tool.naam), tool.id]),
  ),
  // Oude en alternatieve namen die in bestaande pakketten kunnen staan.
  mol: "mol",
  rollen: "mol",
  biecht: "biecht",
  verhoor: "verhoor",
  kruisverhoor: "verhoor",
  inzending: "inzending",
  inzendingen: "inzending",
  media_inzending: "inzending",
  foto: "foto",
  videos: "video",
  video: "video",
  spellen: "spellen",
  pot: "pot",
  geld: "pot",
  penningmeester: "pot",
  troeven: "troeven",
  jokers: "troeven",
  afvallers: "afvallers",
  veiling: "veiling",
  koffers: "koffers",
  bommen: "bommen",
  dilemma: "dilemma",
  dilemmas: "dilemma",
  jury: "jury",
};

export function formaatSchema(id: string): ToolSchema | undefined {
  return (FORMAAT_SCHEMAS as Record<string, ToolSchema | undefined>)[id];
}

export function formaatNaam(id: string): string | undefined {
  return (FORMAAT_NAMEN as Record<string, string | undefined>)[id];
}

/** De tools die de editor en de hub aanbieden, zonder oude brede namen. */
export function zichtbareFormaatTools(): readonly FormaatTool[] {
  return FORMAAT_TOOLS.filter((tool) => !tool.verborgen);
}
