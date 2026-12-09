/**
 * De dev-server kent geen build-define. Deze module zet alle onderdelen aan
 * voordat de rest van de app laadt. De productiebuild vervangt de vlaggen,
 * waardoor de controle hieronder onwaar is en er niets gebeurt.
 */
import { ONDERDELEN } from "../core/onderdelen";

if (
  typeof __PQ_VERSIE__ === "undefined" ||
  __PQ_VERSIE__ === "dev"
) {
  const globaal = globalThis as Record<string, unknown>;
  for (const naam of ONDERDELEN) {
    globaal[`__PQ_${naam.toUpperCase()}__`] = true;
  }
  globaal.__PQ_HEEFT_EN__ = true;
  globaal.__PQ_TALEN__ = ["nl", "en"];
  globaal.__PQ_PAD_ROUTER__ = true;
}
