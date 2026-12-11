import { FORMAAT_TOOLS, formaatSchema, type WidmOpties, type WidmTool } from "../core/widm";
import type { ToolSchema } from "../core/types";
import { toolNaam } from "../tools/meta-teksten";

export function schemaVoorTool(
  tool: WidmTool,
  opties?: WidmOpties,
): ToolSchema | undefined {
  return opties?.schemas?.[tool.type] ?? formaatSchema(tool.type);
}

export function maakBeschikbareTools(opties?: WidmOpties) {
  return [
    ...FORMAAT_TOOLS.map((tool) => ({ id: tool.id, naam: toolNaam(tool.id) })),
    ...Object.entries(opties?.schemas ?? {})
      .filter(([id]) => !FORMAAT_TOOLS.some((tool) => tool.id === id))
      .map(([id]) => ({ id, naam: opties?.toolNamen?.[id] ?? id })),
  ];
}
