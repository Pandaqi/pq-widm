import type { WidmRecord } from "../widm/types";
import { maakId, normaliseer } from "../widm/normaliseer";
import type {
  BiechtBetaal,
  BiechtDefinitie,
  BiechtLiegen,
  BiechtModus,
  BiechtVraag,
} from "./types";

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

function kiesModus(waarde: unknown): BiechtModus {
  const naam = typeof waarde === "string" ? normaliseer(waarde) : "";
  if (naam === "tekst") return "Tekst";
  if (naam === "vrij") return "Vrij";
  return "WaarOnwaar";
}

function kiesLiegen(waarde: unknown): BiechtLiegen {
  const naam = typeof waarde === "string" ? normaliseer(waarde) : "";
  if (naam === "ja") return "Ja";
  if (naam === "wissel") return "Wissel";
  if (naam === "vrij") return "Vrij";
  return "Nee";
}

function kiesBetaal(waarde: unknown): BiechtBetaal {
  const naam = typeof waarde === "string" ? normaliseer(waarde) : "";
  if (naam === "punten") return "Punten";
  if (naam === "geld") return "Geld";
  if (naam === "joker") return "Joker";
  return "Gratis";
}

export interface BiechtDefinitieOpties {
  toolId: string;
  naam: string;
  /** Alleen voor de host. De mol komt nooit in de UI of de staat. */
  mol?: string;
}

export function biechtDefinitieVanWaarden(
  waarden: Record<string, unknown>,
  records: readonly WidmRecord[],
  opties: BiechtDefinitieOpties,
): BiechtDefinitie {
  const gebruikt = new Set<string>();
  const vragen: BiechtVraag[] = records
    .filter((record) => normaliseer(record.soort) === "vraag")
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
        vraag: tekst(record.waarden, "vraag", record.naam),
        van: tekst(record.waarden, "van"),
        onderwerp: tekst(record.waarden, "onderwerp"),
        kosten: getal(record.waarden, "kosten", 0),
        betaal: kiesBetaal(record.waarden.betaal),
      };
    });

  return {
    toolId: opties.toolId,
    naam: tekst(waarden, "naam", opties.naam),
    modus: kiesModus(waarden.modus),
    liegen: kiesLiegen(waarden.liegen),
    kosten: getal(waarden, "kosten", 0),
    betaal: kiesBetaal(waarden.betaal),
    hint: tekst(waarden, "hint"),
    maxVragen: getal(waarden, "maxvragen", 0),
    vragen,
  };
}
