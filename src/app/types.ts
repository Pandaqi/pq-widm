import type { GeladenPakket } from "../core/package-runtime";
import type { WidmDiagnose, WidmPakket } from "../core/widm";

export interface PakketRecord {
  id: string;
  naam: string;
  bestand: string;
  /** De originele tekst, zodat de editor en export niets verliezen. */
  tekst: string;
  pakket: WidmPakket;
  diagnoses: WidmDiagnose[];
  /** Alleen aanwezig als het pakket code/main.js had en geladen is. */
  geladen?: GeladenPakket;
}
