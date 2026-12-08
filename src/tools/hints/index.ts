import type { ToolInstance, ToolModule } from "../../core/types";
import { hintsMeta } from "./meta";
import { hintsSchema } from "./schema";

export function maakHints(
  waarden: Record<string, unknown>,
): ToolInstance {
  const naam =
    typeof waarden.naam === "string" && waarden.naam.trim()
      ? waarden.naam.trim()
      : "Hints";
  return {
    state: () => ({ toolId: "hints", naam }),
    load: () => {},
    summary: () => naam,
    commands: {},
  };
}

export const hintsModule: ToolModule = {
  meta: hintsMeta,
  schema: hintsSchema,
  create(_ctx, waarden): ToolInstance {
    return maakHints(waarden);
  },
};
