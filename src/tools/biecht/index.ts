import type { ToolInstance, ToolModule } from "../../core/types";
import { biechtMeta } from "./meta";
import { biechtSchema } from "./schema";

export function maakBiecht(
  waarden: Record<string, unknown>,
): ToolInstance {
  const naam =
    typeof waarden.naam === "string" && waarden.naam.trim()
      ? waarden.naam.trim()
      : "Biecht";
  return {
    state: () => ({ toolId: "biecht", naam }),
    load: () => {},
    summary: () => naam,
    commands: {},
  };
}

export const biechtModule: ToolModule = {
  meta: biechtMeta,
  schema: biechtSchema,
  create(_ctx, waarden): ToolInstance {
    return maakBiecht(waarden);
  },
};
