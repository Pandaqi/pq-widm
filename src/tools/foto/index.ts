import type { ToolInstance, ToolModule } from "../../core/types";
import { fotoMeta } from "./meta";
import { fotoSchema } from "./schema";

export function maakFoto(
  waarden: Record<string, unknown>,
): ToolInstance {
  const naam =
    typeof waarden.naam === "string" && waarden.naam.trim()
      ? waarden.naam.trim()
      : "Foto";
  return {
    state: () => ({ toolId: "foto", naam }),
    load: () => {},
    summary: () => naam,
    commands: {},
  };
}

export const fotoModule: ToolModule = {
  meta: fotoMeta,
  schema: fotoSchema,
  create(_ctx, waarden): ToolInstance {
    return maakFoto(waarden);
  },
};
