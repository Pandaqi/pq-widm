import type { ToolInstance, ToolModule } from "../../core/types";
import {
  executieDefinitieVanWaarden,
  isExecutieState,
  onthullingenVan,
  type ExecutieState,
} from "../../core/executie";
import { executieMeta } from "./meta";
import { executieSchema } from "./schema";

/**
 * De ceremonie zelf hoort bij het spelleiderpaneel, waar de presentator op de
 * kamerstand zit. Deze toolinstelling geeft de catalogus en de losse toolpagina
 * een samenvatting en bewaart de laatste stand van de ceremonie.
 */
interface ExecutieToolState {
  state: ExecutieState | null;
}

export function maakExecutie(waarden: Record<string, unknown>): ToolInstance {
  const definitie = executieDefinitieVanWaarden(waarden, {
    toolId: "executie",
    toolNaam: "Executie",
    naam: "",
  });
  let staat: ExecutieToolState = { state: null };

  return {
    state: () => ({
      stap: staat.state?.stap ?? "intro",
      afvallers: staat.state ? [...staat.state.afvallers] : [],
      onthullingen: staat.state ? onthullingenVan(staat.state).length : 0,
    }),
    load: (waarde: unknown) => {
      const kandidaat =
        waarde && typeof waarde === "object"
          ? (waarde as Record<string, unknown>).state
          : undefined;
      staat = { state: isExecutieState(kandidaat) ? kandidaat : null };
    },
    summary: () => `${definitie.naam} · ${definitie.weergave} · ${definitie.timing}`,
  };
}

export const executieModule: ToolModule = {
  meta: executieMeta,
  schema: executieSchema,
  create(_ctx, waarden): ToolInstance {
    return maakExecutie(waarden);
  },
};
