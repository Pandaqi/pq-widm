import type { ToolModule } from "../core/types";
import { codeModule } from "./code";
import { executieModule } from "./executie";
import { hoofdkwartierModule } from "./hoofdkwartier";
import { molModule } from "./mol";
import { portofoonModule } from "./portofoon";
import { spellenModule } from "./spellen";
import { timerModule } from "./timer";

declare const __PQ_CODE__: boolean;
declare const __PQ_TIMER__: boolean;
declare const __PQ_EXECUTIE__: boolean;
declare const __PQ_PORTOFOON__: boolean;
declare const __PQ_HOOFDKWARTIER__: boolean;
declare const __PQ_MOL__: boolean;
declare const __PQ_SPELLEN__: boolean;

/**
 * De ingebouwde tools van deze build. Elke tool heeft zijn eigen map met code,
 * schema, teksten en data; de build kan hem hier weglaten. Een nieuwe tool
 * kost dus één regel plus een vlag, geen wijziging in de app zelf.
 */
export function ingebouwdeTools(): ToolModule[] {
  return [
    ...(__PQ_CODE__ ? [codeModule] : []),
    ...(__PQ_TIMER__ ? [timerModule] : []),
    ...(__PQ_EXECUTIE__ ? [executieModule] : []),
    ...(__PQ_PORTOFOON__ ? [portofoonModule] : []),
    ...(__PQ_HOOFDKWARTIER__ ? [hoofdkwartierModule] : []),
    ...(__PQ_MOL__ ? [molModule] : []),
    ...(__PQ_SPELLEN__ ? [spellenModule] : []),
  ];
}
