import type { ToolModule } from "../core/types";
import { biechtModule } from "./biecht";
import { codeModule } from "./code";
import { executieModule } from "./executie";
import { fotoModule } from "./foto";
import { hintsModule } from "./hints";
import { hoofdkwartierModule } from "./hoofdkwartier";
import { knopModule } from "./knop";
import { mediaModule } from "./media";
import { molModule } from "./mol";
import { molboekjeModule } from "./molboekje";
import { opdrachtenModule } from "./opdrachten";
import { portofoonModule } from "./portofoon";
import { productieModule } from "./productie";
import { spellenModule } from "./spellen";
import { speurtochtModule } from "./speurtocht";
import { timerModule } from "./timer";
import { videoModule } from "./video";
import {
  afvallersModule,
  bommenModule,
  dilemmaModule,
  inzendingModule,
  juryModule,
  koffersModule,
  potModule,
  troevenModule,
  veilingModule,
  verhoorModule,
} from "./extra-tools";

declare const __PQ_CODE__: boolean;
declare const __PQ_TIMER__: boolean;
declare const __PQ_EXECUTIE__: boolean;
declare const __PQ_PORTOFOON__: boolean;
declare const __PQ_HOOFDKWARTIER__: boolean;
declare const __PQ_MOL__: boolean;
declare const __PQ_SPELLEN__: boolean;
declare const __PQ_SPEURTOCHT__: boolean;
declare const __PQ_FOTO__: boolean;
declare const __PQ_VIDEO__: boolean;
declare const __PQ_KNOP__: boolean;
declare const __PQ_BIECHT__: boolean;
declare const __PQ_MOLBOEKJE__: boolean;
declare const __PQ_HINTS__: boolean;
declare const __PQ_MEDIA__: boolean;
declare const __PQ_OPDRACHTEN__: boolean;
declare const __PQ_PRODUCTIE__: boolean;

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
    ...(__PQ_SPELLEN__
      ? [
          potModule,
          troevenModule,
          afvallersModule,
          veilingModule,
          koffersModule,
          bommenModule,
          dilemmaModule,
          juryModule,
          spellenModule,
        ]
      : []),
    ...(__PQ_SPEURTOCHT__ ? [speurtochtModule] : []),
    ...(__PQ_FOTO__ || __PQ_VIDEO__ ? [inzendingModule] : []),
    ...(__PQ_FOTO__ ? [fotoModule] : []),
    ...(__PQ_VIDEO__ ? [videoModule] : []),
    ...(__PQ_KNOP__ ? [knopModule] : []),
    ...(__PQ_BIECHT__ ? [biechtModule, verhoorModule] : []),
    ...(__PQ_MOLBOEKJE__ ? [molboekjeModule] : []),
    ...(__PQ_HINTS__ ? [hintsModule] : []),
    ...(__PQ_MEDIA__ ? [mediaModule] : []),
    ...(__PQ_OPDRACHTEN__ ? [opdrachtenModule] : []),
    ...(__PQ_PRODUCTIE__ ? [productieModule] : []),
  ];
}
