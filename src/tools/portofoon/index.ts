import type { ToolInstance, ToolModule } from "../../core/types";
import {
  portofoonDefinitieVanWaarden,
  type PortofoonDefinitie,
} from "../../core/portofoon";
import { portofoonMeta } from "./meta";
import { portofoonSchema } from "./schema";

/**
 * De losse toolvariant. De echte chat loopt via de sessie en de kamer, want
 * daar zit de spelleider die berichten bewaart en grenzen handhaaft.
 */
export function maakPortofoon(
  waarden: Record<string, unknown>,
): ToolInstance {
  const definitie: PortofoonDefinitie = portofoonDefinitieVanWaarden(waarden, {
    toolId: "portofoon",
    toolNaam: "Portofoon",
    naam: "Portofoon",
  });
  return {
    state: () => ({ toolId: definitie.toolId }),
    load: () => {},
    summary: () => definitie.naam,
    commands: {},
  };
}

export const portofoonModule: ToolModule = {
  meta: portofoonMeta,
  schema: portofoonSchema,
  create(_ctx, waarden): ToolInstance {
    return maakPortofoon(waarden);
  },
};
