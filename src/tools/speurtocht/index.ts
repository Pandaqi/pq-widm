import type { ToolInstance, ToolModule } from "../../core/types";
import { speurtochtMeta } from "./meta";
import { speurtochtSchema } from "./schema";

export function maakSpeurtocht(
  waarden: Record<string, unknown>,
): ToolInstance {
  const naam =
    typeof waarden.naam === "string" && waarden.naam.trim()
      ? waarden.naam.trim()
      : "Speurtocht";
  return {
    state: () => ({ toolId: "speurtocht", naam }),
    load: () => {},
    summary: () => naam,
    commands: {},
  };
}

export const speurtochtModule: ToolModule = {
  meta: speurtochtMeta,
  schema: speurtochtSchema,
  create(_ctx, waarden): ToolInstance {
    return maakSpeurtocht(waarden);
  },
};
