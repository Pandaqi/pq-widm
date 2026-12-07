import type { ToolInstance, ToolModule } from "../../core/types";
import type { WidmRecord } from "../../core/widm";
import {
  codeDefinitieVanWaarden,
  gebruikMastercode,
  isCodeState,
  maakCodeState,
  ontgrendelCode,
  probeerCode,
  resetCode,
  resetCodeSlot,
  volgendeCode,
  type CodeState,
} from "../../core/code";
import { codeMeta } from "./meta";
import { codeSchema } from "./schema";

/**
 * De losse toolvariant, voor de pakketweergave. De spelleider gebruikt de
 * sessielaag, want daar zit de stand die alle telefoons delen.
 */
export function maakCode(
  waarden: Record<string, unknown>,
  records: readonly WidmRecord[] = [],
): ToolInstance {
  const definitie = codeDefinitieVanWaarden(
    waarden,
    {
      toolId: "code",
      toolNaam: "Code",
      naam: "Code",
    },
    records,
  );
  let state: CodeState = maakCodeState(definitie);

  return {
    state: () => ({ ...state }),
    load: (nieuweState: unknown) => {
      if (isCodeState(nieuweState)) state = nieuweState;
    },
    summary: () => {
      const totaal = definitie.volgorde.length;
      const index = definitie.volgorde.indexOf(state.actief);
      if (state.status === "klaar") return `${definitie.naam} · klaar`;
      return `${definitie.naam} · slot ${index + 1} van ${totaal}`;
    },
    commands: {
      volgende: () => {
        state = volgendeCode(definitie, state);
      },
      ontgrendel: () => {
        state = ontgrendelCode(definitie, state);
      },
      reset: () => {
        state = resetCode(definitie);
      },
      resetSlot: () => {
        state = resetCodeSlot(definitie, state);
      },
      master: (waarde?: string) => {
        const uitkomst = gebruikMastercode(
          definitie,
          state,
          waarde ?? "",
        );
        if (uitkomst.gelukt) state = uitkomst.state;
      },
      antwoord: (waarde?: string) => {
        const invoer = (waarde ?? "").split("|");
        state = probeerCode(definitie, state, invoer);
      },
    },
  };
}

export const codeModule: ToolModule = {
  meta: codeMeta,
  schema: codeSchema,
  create(_ctx, waarden): ToolInstance {
    return maakCode(waarden);
  },
};
