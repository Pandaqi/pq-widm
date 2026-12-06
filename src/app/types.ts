import type { GeladenPakket } from "../core/package-runtime";
import type { MiniPakket } from "./pakket-import";

export interface PakketRecord {
  id: string;
  naam: string;
  bestand: string;
  mini: MiniPakket;
  /** Alleen aanwezig als het pakket code/main.js had en geladen is. */
  geladen?: GeladenPakket;
}
