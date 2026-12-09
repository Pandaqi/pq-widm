import type { ToolInstance, ToolModule } from "../../core/types";
import { mediaMeta } from "./meta";
import { mediaSchema } from "./schema";

export function maakMedia(waarden: Record<string, unknown>): ToolInstance {
  const naam =
    typeof waarden.naam === "string" && waarden.naam.trim()
      ? waarden.naam.trim()
      : "Media";
  return {
    state: () => ({ toolId: "media", naam }),
    load: () => {},
    summary: () => naam,
    commands: {},
  };
}

export const mediaModule: ToolModule = {
  meta: mediaMeta,
  schema: mediaSchema,
  create(_ctx, waarden): ToolInstance {
    return maakMedia(waarden);
  },
};
