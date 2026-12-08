import type { ToolInstance, ToolModule } from "../../core/types";
import { knopMeta } from "./meta";
import { knopSchema } from "./schema";

export function maakKnop(
  waarden: Record<string, unknown>,
): ToolInstance {
  const naam =
    typeof waarden.naam === "string" && waarden.naam.trim()
      ? waarden.naam.trim()
      : "Knop";
  return {
    state: () => ({ toolId: "knop", naam }),
    load: () => {},
    summary: () => naam,
    commands: {},
  };
}

export const knopModule: ToolModule = {
  meta: knopMeta,
  schema: knopSchema,
  create(_ctx, waarden): ToolInstance {
    return maakKnop(waarden);
  },
};
