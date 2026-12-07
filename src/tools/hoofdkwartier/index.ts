import type { ToolInstance, ToolModule } from "../../core/types";
import {
  hoofdkwartierDefinitieVanWaarden,
  type HoofdkwartierDefinitie,
} from "../../core/hoofdkwartier";
import { hoofdkwartierMeta } from "./meta";
import { hoofdkwartierSchema } from "./schema";

/**
 * De losse toolvariant. De echte controlekamer loopt via de sessie en de
 * kamer, want daar zit de spelleider die de staat bewaart.
 */
export function maakHoofdkwartier(
  waarden: Record<string, unknown>,
): ToolInstance {
  const definitie: HoofdkwartierDefinitie = hoofdkwartierDefinitieVanWaarden(
    waarden,
    {
      toolId: "hoofdkwartier",
      toolNaam: "Hoofdkwartier",
      naam: "Hoofdkwartier",
    },
  );
  return {
    state: () => ({ toolId: definitie.toolId }),
    load: () => {},
    summary: () => definitie.naam,
    commands: {},
  };
}

export const hoofdkwartierModule: ToolModule = {
  meta: hoofdkwartierMeta,
  schema: hoofdkwartierSchema,
  create(_ctx, waarden): ToolInstance {
    return maakHoofdkwartier(waarden);
  },
};
