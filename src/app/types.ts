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
  /** De code van code/main.js, zodat een kopie of export niets verliest. */
  code?: string;
  /** Alle extra bestanden uit de zip, op pad. */
  bestanden?: Record<string, Uint8Array>;
  /** Een thema uit thema/ dat als voorstel klaarstaat. */
  themaVoorstel?: { id: string; naam: string };
  /** Beelden die niet mee konden, in gewone taal. */
  beeldWaarschuwing?: string;
  /** Waar het pakket vandaan komt. Een concept groeit vanuit de hulpmiddelen. */
  bron?: "meegeleverd" | "import" | "concept";
  /** De id van het meegeleverde galerijpakket, als het daaruit komt. */
  galerijId?: string;
  /** De taal van dit bestand, bijvoorbeeld `nl` of `en`. */
  taal?: string;
  /** Varianten met dezelfde groep horen bij elkaar. */
  groep?: string;
}
