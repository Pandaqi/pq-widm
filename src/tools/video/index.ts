import type { ToolInstance, ToolModule } from "../../core/types";
import { videoMeta } from "./meta";
import { videoSchema } from "./schema";

export function maakVideo(
  waarden: Record<string, unknown>,
): ToolInstance {
  const naam =
    typeof waarden.naam === "string" && waarden.naam.trim()
      ? waarden.naam.trim()
      : "Video";
  return {
    state: () => ({ toolId: "video", naam }),
    load: () => {},
    summary: () => naam,
    commands: {},
  };
}

export const videoModule: ToolModule = {
  meta: videoMeta,
  schema: videoSchema,
  create(_ctx, waarden): ToolInstance {
    return maakVideo(waarden);
  },
};
