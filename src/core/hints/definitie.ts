import type { WidmRecord } from "../widm/types";
import { maakId, normaliseer } from "../widm/normaliseer";
import type { HintsBetaal, HintsDefinitie, HintsHint } from "./types";

function tekst(
  waarden: Record<string, unknown>,
  sleutel: string,
  standaard = "",
): string {
  const waarde = waarden[sleutel];
  return typeof waarde === "string" && waarde.trim()
    ? waarde.trim()
    : standaard;
}

function getal(
  waarden: Record<string, unknown>,
  sleutel: string,
  standaard = 0,
): number {
  const waarde = waarden[sleutel];
  return typeof waarde === "number" && Number.isFinite(waarde)
    ? Math.max(0, Math.trunc(waarde))
    : standaard;
}

export function kiesHintsBetaal(waarde: unknown): HintsBetaal {
  const naam = typeof waarde === "string" ? normaliseer(waarde) : "";
  if (naam === "punten") return "Punten";
  if (naam === "geld") return "Geld";
  if (naam === "joker") return "Joker";
  return "Gratis";
}

export interface HintsDefinitieOpties {
  toolId: string;
  naam: string;
}

export function hintsDefinitieVanWaarden(
  waarden: Record<string, unknown>,
  records: readonly WidmRecord[],
  opties: HintsDefinitieOpties,
): HintsDefinitie {
  const gebruikt = new Set<string>();
  const hints: HintsHint[] = records
    .filter((record) => normaliseer(record.soort) === "hint")
    .map((record) => {
      let id = maakId(record.naam);
      let nummer = 2;
      while (gebruikt.has(id)) {
        id = `${maakId(record.naam)}-${nummer}`;
        nummer += 1;
      }
      gebruikt.add(id);
      return {
        id,
        naam: record.naam,
        tekst: tekst(record.waarden, "tekst"),
        prijs: getal(record.waarden, "prijs", 0),
        betaal: kiesHintsBetaal(record.waarden.betaal),
        moment: tekst(record.waarden, "moment", "Altijd"),
        voor: tekst(record.waarden, "voor", "Iedereen"),
        max: getal(record.waarden, "max", 0),
        categorie: tekst(record.waarden, "categorie", "algemeen"),
      };
    });

  return {
    toolId: opties.toolId,
    naam: tekst(waarden, "naam", opties.naam),
    munteenheid: tekst(waarden, "munteenheid", "euro"),
    puntennaam: tekst(waarden, "puntennaam", "punten"),
    hints,
  };
}
