import type { ToolInstance, ToolModule } from "../../core/types";
import { molboekjeMeta } from "./meta";
import { molboekjeSchema } from "./schema";

export function maakMolboekje(
  waarden: Record<string, unknown>,
): ToolInstance {
  const naam =
    typeof waarden.naam === "string" && waarden.naam.trim()
      ? waarden.naam.trim()
      : "Molboekje";
  return {
    state: () => ({ toolId: "molboekje", naam }),
    load: () => {},
    summary: () => naam,
    commands: {},
  };
}

export const molboekjeModule: ToolModule = {
  meta: molboekjeMeta,
  schema: molboekjeSchema,
  create(_ctx, waarden): ToolInstance {
    return maakMolboekje(waarden);
  },
};
