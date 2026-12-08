import type { ToolInstance, ToolModule } from "../../core/types";
import {
  molDefinitieVanWaarden,
  type MolDefinitie,
} from "../../core/mol";
import { molMeta } from "./meta";
import { molSchema } from "./schema";

/**
 * De losse toolvariant. De echte rolcheck, molpost en hints lopen via de
 * sessie, want daar zit de spelleider die de codes en geheimen bewaart.
 */
export function maakMol(waarden: Record<string, unknown>): ToolInstance {
  const definitie: MolDefinitie = molDefinitieVanWaarden(waarden, [], {
    toolId: "mol",
    toolNaam: "Mol",
    naam: "Mol",
  });
  return {
    state: () => ({ toolId: definitie.toolId }),
    load: () => {},
    summary: () => definitie.naam,
    commands: {},
  };
}

export const molModule: ToolModule = {
  meta: molMeta,
  schema: molSchema,
  create(_ctx, waarden): ToolInstance {
    return maakMol(waarden);
  },
};
