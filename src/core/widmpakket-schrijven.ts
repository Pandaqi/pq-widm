import { schrijfZip, type ZipItem } from "./zip-schrijven";

export interface WidmpakketInvoer {
  /** De pakkettekst; wordt `pakket.widm` in de zip. */
  tekst: string;
  /** Optionele code; wordt `code/main.js`. */
  code?: string;
  /** Extra bestanden, bijvoorbeeld een thema of afbeeldingen. */
  bestanden?: Record<string, Uint8Array>;
  /** Vaste datum voor herhaalbare bestanden, bijvoorbeeld in een generator. */
  datum?: Date;
}

/**
 * Schrijft een `.widm-pakket`: een zip met `pakket.widm`, eventueel
 * `code/main.js` en de meegegeven bestanden. Dezelfde vorm die de lezer
 * verwacht.
 */
export function schrijfWidmpakket(invoer: WidmpakketInvoer): Uint8Array {
  const encoder = new TextEncoder();
  const items: ZipItem[] = [
    { naam: "pakket.widm", data: encoder.encode(invoer.tekst) },
  ];
  if (invoer.code !== undefined) {
    items.push({ naam: "code/main.js", data: encoder.encode(invoer.code) });
  }
  for (const [naam, data] of Object.entries(invoer.bestanden ?? {})) {
    if (naam === "pakket.widm" || naam === "code/main.js") continue;
    items.push({ naam, data });
  }
  return schrijfZip(items, { ...(invoer.datum ? { datum: invoer.datum } : {}) });
}
