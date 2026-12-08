import type { WidmRecord } from "../widm/types";
import { maakId, normaliseer } from "../widm/normaliseer";
import type {
  MolboekjeDefinitie,
  MolboekjeRonde,
  MolboekjeSamenvatting,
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

function jaNee(
  waarden: Record<string, unknown>,
  sleutel: string,
  standaard = false,
): boolean {
  const waarde = waarden[sleutel];
  return typeof waarde === "boolean" ? waarde : standaard;
}

function kiesSamenvatting(waarde: unknown): MolboekjeSamenvatting {
  const naam = typeof waarde === "string" ? normaliseer(waarde) : "";
  if (naam === "beide") return "Beide";
  if (naam === "slim") return "Slim";
  return "PerSpeler";
}

export interface MolboekjeDefinitieOpties {
  toolId: string;
  naam: string;
  spelers?: string[];
}

export function molboekjeDefinitieVanWaarden(
  waarden: Record<string, unknown>,
  records: readonly WidmRecord[],
  opties: MolboekjeDefinitieOpties,
): MolboekjeDefinitie {
  const gebruikt = new Set<string>();
  const rondes: MolboekjeRonde[] = records
    .filter((record) => normaliseer(record.soort) === "ronde")
    .map((record, index) => {
      let id = maakId(record.naam) || `ronde-${index + 1}`;
      let nummer = 2;
      while (gebruikt.has(id)) {
        id = `${maakId(record.naam)}-${nummer}`;
        nummer += 1;
      }
      gebruikt.add(id);
      return {
        id,
        naam: record.naam,
        vraag: tekst(record.waarden, "vraag", "Wie verdenk je?"),
      };
    });

  if (rondes.length === 0) {
    rondes.push({
      id: "ronde-1",
      naam: "Ronde 1",
      vraag: "Wie verdenk je?",
    });
  }

  return {
    toolId: opties.toolId,
    naam: tekst(waarden, "naam", opties.naam),
    rondes,
    reden: jaNee(waarden, "reden", true),
    export: jaNee(waarden, "export", true),
    finale: jaNee(waarden, "finale", true),
    samenvatting: kiesSamenvatting(waarden.samenvatting),
    spelers: [...(opties.spelers ?? [])],
  };
}
