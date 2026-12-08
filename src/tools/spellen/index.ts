import type { ToolInstance, ToolModule } from "../../core/types";
import { spellenMeta } from "./meta";
import { spellenSchema } from "./schema";

/**
 * De echte administratie draait in de spelleider en de Spellen-weergave, waar
 * de sessie en de spelers bekend zijn. Deze instantie zorgt dat de tool in de
 * registry staat en een korte samenvatting kan geven.
 */
export function maakSpellen(waarden: Record<string, unknown>): ToolInstance {
  const naam =
    typeof waarden.naam === "string" && waarden.naam.trim()
      ? waarden.naam.trim()
      : "Spellen";
  return {
    state: () => ({ toolId: "spellen", naam }),
    load: () => {},
    summary: () => naam,
    commands: {},
  };
}

export const spellenModule: ToolModule = {
  meta: spellenMeta,
  schema: spellenSchema,
  create(_ctx, waarden): ToolInstance {
    return maakSpellen(waarden);
  },
};
