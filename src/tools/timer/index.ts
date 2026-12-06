import type { ToolInstance, ToolModule } from "../../core/types";
import { timerMeta } from "./meta";
import { timerSchema } from "./schema";
import {
  STANDAARD_DUUR,
  duurNaarSeconden,
  secondenNaarKlok,
} from "./logic";

interface TimerState {
  loopt: boolean;
  resterend: number;
  duur: string | number;
  eindigtOp: number | null;
}

export interface TimerZichtbaar {
  loopt: boolean;
  resterend: number;
  duur: string | number;
}

const STANDAARD_TIMER: TimerZichtbaar = {
  loopt: false,
  resterend: STANDAARD_DUUR,
  duur: "5m",
};

function leesState(waarde: unknown): TimerState {
  if (!waarde || typeof waarde !== "object") {
    return { ...STANDAARD_TIMER, eindigtOp: null };
  }

  const kandidaat = waarde as Partial<TimerState>;
  const resterend =
    typeof kandidaat.resterend === "number" &&
    Number.isFinite(kandidaat.resterend) &&
    kandidaat.resterend >= 0
      ? Math.floor(kandidaat.resterend)
      : STANDAARD_TIMER.resterend;
  const duur =
    typeof kandidaat.duur === "string" ||
    (typeof kandidaat.duur === "number" && Number.isFinite(kandidaat.duur))
      ? kandidaat.duur
      : STANDAARD_TIMER.duur;
  const loopt = kandidaat.loopt === true;
  const eindigtOp =
    typeof kandidaat.eindigtOp === "number" &&
    Number.isFinite(kandidaat.eindigtOp)
      ? kandidaat.eindigtOp
      : loopt
        ? Date.now() + resterend * 1000
        : null;

  return { loopt, resterend, duur, eindigtOp };
}

function synchroniseer(state: TimerState): TimerState {
  if (!state.loopt || state.eindigtOp === null) return state;

  const rest = Math.max(
    0,
    Math.ceil((state.eindigtOp - Date.now()) / 1000),
  );
  if (rest <= 0) {
    return { ...state, loopt: false, resterend: 0, eindigtOp: null };
  }
  return { ...state, resterend: rest };
}

function zichtbaar(state: TimerState): TimerZichtbaar {
  return {
    loopt: state.loopt,
    resterend: state.resterend,
    duur: state.duur,
  };
}

/**
 * De timer bewaart een eindtijd, niet alleen een aftellend getal. Daardoor
 * loopt hij ook goed door als de tab even geen ticks krijgt. De view leest
 * dezelfde state via state() en stuurt dezelfde commando's aan.
 */
export function maakTimer(waarden: Record<string, unknown>): ToolInstance {
  let state: TimerState = {
    loopt: false,
    resterend: duurNaarSeconden(waarden.duur),
    duur:
      typeof waarden.duur === "string" || typeof waarden.duur === "number"
        ? waarden.duur
        : "5m",
    eindigtOp: null,
  };

  return {
    state: () => {
      state = synchroniseer(state);
      return zichtbaar(state);
    },
    load: (nieuweState: unknown) => {
      state = leesState(nieuweState);
    },
    summary: () => {
      state = synchroniseer(state);
      return `${state.loopt ? "loopt" : "stil"} · ${secondenNaarKlok(state.resterend)}`;
    },
    commands: {
      start: () => {
        state = synchroniseer(state);
        if (state.loopt) return;
        const rest =
          state.resterend > 0
            ? state.resterend
            : duurNaarSeconden(state.duur);
        state = {
          ...state,
          loopt: true,
          resterend: rest,
          eindigtOp: Date.now() + rest * 1000,
        };
      },
      stop: () => {
        state = synchroniseer(state);
        state = { ...state, loopt: false, eindigtOp: null };
      },
      reset: () => {
        state = {
          ...state,
          loopt: false,
          resterend: duurNaarSeconden(state.duur),
          eindigtOp: null,
        };
      },
    },
  };
}

export const timerModule: ToolModule = {
  meta: timerMeta,
  schema: timerSchema,
  create(_ctx, waarden): ToolInstance {
    return maakTimer(waarden);
  },
};
