import type { ToolModule } from "../core/types";
import { executieModule } from "./executie";
import { timerModule } from "./timer";

declare const __PQ_TIMER__: boolean;
declare const __PQ_EXECUTIE__: boolean;

/**
 * De ingebouwde tools van deze build. Elke tool heeft zijn eigen map met code,
 * schema, teksten en data; de build kan hem hier weglaten. Een nieuwe tool
 * kost dus één regel plus een vlag, geen wijziging in de app zelf.
 */
export function ingebouwdeTools(): ToolModule[] {
  return [
    ...(__PQ_TIMER__ ? [timerModule] : []),
    ...(__PQ_EXECUTIE__ ? [executieModule] : []),
  ];
}
