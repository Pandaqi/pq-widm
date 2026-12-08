import type { ToolInstance, ToolModule } from "../../core/types";
import { opdrachtenMeta } from "./meta";
import { opdrachtenSchema } from "./schema";

export function maakOpdrachten(
  waarden: Record<string, unknown>,
): ToolInstance {
  const naam =
    typeof waarden.naam === "string" && waarden.naam.trim()
      ? waarden.naam.trim()
      : "Opdrachten";
  return {
    state: () => ({ toolId: "opdrachten", naam }),
    load: () => {},
    summary: () => naam,
    commands: {},
  };
}

export const opdrachtenModule: ToolModule = {
  meta: opdrachtenMeta,
  schema: opdrachtenSchema,
  create(_ctx, waarden): ToolInstance {
    return maakOpdrachten(waarden);
  },
};
