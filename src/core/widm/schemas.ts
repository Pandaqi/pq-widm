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
  foto,
  hoofdkwartier,
  mol,
  portofoon,
  spellen,
  speurtocht,
  video,
} from "./schemas-delen/tools-b";
import {
  biecht,
  hints,
  knop,
  media,
  molboekje,
  productie,
  spelleider,
} from "./schemas-delen/tools-c";

export type { FormaatTool, FormaatToolId } from "./schemas-delen/basis";
export {
  OPDRACHT_VELDEN,
  PAKKET_VELDEN,
  SPELER_VELDEN,
} from "./schemas-delen/velden";

export const FORMAAT_TOOLS: readonly FormaatTool[] = [
  { id: "timer", naam: "Timer", schema: timer },
  { id: "test", naam: "Test", schema: test },
  { id: "schermen", naam: "Schermen", schema: schermen },
  { id: "executie", naam: "Executie", schema: executie },
  { id: "code", naam: "Code", schema: code },
  { id: "portofoon", naam: "Portofoon", schema: portofoon },
  { id: "hoofdkwartier", naam: "Hoofdkwartier", schema: hoofdkwartier },
  { id: "mol", naam: "Mol", schema: mol },
  { id: "spelleider", naam: "Spelleider", schema: spelleider },
  { id: "spellen", naam: "Spellen", schema: spellen },
  { id: "speurtocht", naam: "Speurtocht", schema: speurtocht },
  { id: "foto", naam: "Foto", schema: foto },
  { id: "video", naam: "Video", schema: video },
  { id: "knop", naam: "Knop", schema: knop },
  { id: "biecht", naam: "Biecht", schema: biecht },
  { id: "molboekje", naam: "Molboekje", schema: molboekje },
  { id: "hints", naam: "Hints", schema: hints },
  { id: "media", naam: "Media", schema: media },
  { id: "productie", naam: "Productie", schema: productie },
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
  spellen,
  speurtocht,
  foto,
  video,
  knop,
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
  mol: "Mol",
  spelleider: "Spelleider",
  spellen: "Spellen",
  speurtocht: "Speurtocht",
  foto: "Foto",
  video: "Video",
  knop: "Knop",
  biecht: "Biecht",
  molboekje: "Molboekje",
  hints: "Hints",
  media: "Media",
  productie: "Productie",
};

/** Genormaliseerde weergavenaam → tool-id. */
export const TOOLNAMEN: Readonly<Record<string, FormaatToolId>> =
  Object.fromEntries(
    FORMAAT_TOOLS.map((tool) => [normaliseer(tool.naam), tool.id]),
  );

export function formaatSchema(id: string): ToolSchema | undefined {
  return (FORMAAT_SCHEMAS as Record<string, ToolSchema | undefined>)[id];
}

export function formaatNaam(id: string): string | undefined {
  return (FORMAAT_NAMEN as Record<string, string | undefined>)[id];
}
