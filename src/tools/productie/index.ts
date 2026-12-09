import type { ToolInstance, ToolModule } from "../../core/types";
import { productieMeta } from "./meta";
import { productieSchema } from "./schema";

export function maakProductie(waarden: Record<string, unknown>): ToolInstance {
  const naam =
    typeof waarden.naam === "string" && waarden.naam.trim()
      ? waarden.naam.trim()
      : "Productie";
  const locatie =
    typeof waarden.locatie === "string" ? waarden.locatie.trim() : "";
  return {
    state: () => ({ toolId: "productie", naam, locatie }),
    load: () => {},
    summary: () => (locatie ? `${naam} · ${locatie}` : naam),
    commands: {},
  };
}

export const productieModule: ToolModule = {
  meta: productieMeta,
  schema: productieSchema,
  create(_ctx, waarden): ToolInstance {
    return maakProductie(waarden);
  },
};
