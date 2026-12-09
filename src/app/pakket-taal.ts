import { huidigeTaal, STANDAARD_TAAL } from "../core/i18n";
import type { PakketRecord } from "./types";

/**
 * Pakketten in meerdere talen zijn losse bestanden, bijvoorbeeld
 * `avond.nl.widm` en `avond.en.widm`. Ze delen een groep. De app toont per
 * groep één pakket: de variant in de taal van de app, met Nederlands als
 * terugval. Zo hoeft een pakket niet één groot bestand met alle talen te zijn.
 */

export function pakketGroep(record: PakketRecord): string {
  return record.groep ?? record.pakket.groep ?? record.naam;
}

export function pakketTaal(record: PakketRecord): string | undefined {
  return record.taal ?? record.pakket.taal;
}

/** De variant van deze groep in de gevraagde taal, met een veilige terugval. */
export function kiesPakketVoorTaal(
  record: PakketRecord,
  alle: readonly PakketRecord[],
  taal: string = huidigeTaal(),
): PakketRecord {
  const groep = pakketGroep(record);
  const varianten = alle.filter((item) => pakketGroep(item) === groep);
  return (
    varianten.find((item) => pakketTaal(item) === taal) ??
    varianten.find((item) => pakketTaal(item) === STANDAARD_TAAL) ??
    varianten.find((item) => !pakketTaal(item)) ??
    record
  );
}

export interface PakketGroep {
  /** De variant die nu past. */
  record: PakketRecord;
  /** Alle varianten, ook de actieve. */
  varianten: PakketRecord[];
  /** Beschikbare talen, bijvoorbeeld `["nl", "en"]`. */
  talen: string[];
}

/** Groepeert varianten tot één kaart per avond. */
export function groepeerPakketten(
  alle: readonly PakketRecord[],
  taal: string = huidigeTaal(),
): PakketGroep[] {
  const groepen = new Map<string, PakketRecord[]>();
  for (const record of alle) {
    const groep = pakketGroep(record);
    const lijst = groepen.get(groep);
    if (lijst) lijst.push(record);
    else groepen.set(groep, [record]);
  }
  return [...groepen.values()].map((varianten) => {
    const eerste = varianten[0]!;
    return {
      record: kiesPakketVoorTaal(eerste, varianten, taal),
      varianten,
      talen: [
        ...new Set(
          varianten
            .map((item) => pakketTaal(item))
            .filter((code): code is string => Boolean(code)),
        ),
      ],
    };
  });
}
