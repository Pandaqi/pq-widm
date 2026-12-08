import type { WidmRecord } from "../widm/types";
import { maakId, normaliseer } from "../widm/normaliseer";
import type { KnopDefinitie, KnopOnthul } from "./types";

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
    ? Math.trunc(waarde)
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

function lijst(waarde: unknown): string[] {
  if (Array.isArray(waarde)) {
    return waarde
      .filter((item): item is string => typeof item === "string")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  if (typeof waarde === "string") {
    return waarde
      .split("|")
      .map((deel) => deel.trim())
      .filter(Boolean);
  }
  return [];
}

function kiesOnthul(waarde: unknown): KnopOnthul {
  const naam = typeof waarde === "string" ? normaliseer(waarde) : "";
  if (naam === "direct") return "Direct";
  if (naam === "nooit") return "Nooit";
  return "NaAfloop";
}

export interface KnopDefinitieOpties {
  toolId: string;
  naam: string;
  spelers?: string[];
}

export function knopDefinitieVanWaarden(
  waarden: Record<string, unknown>,
  records: readonly WidmRecord[],
  opties: KnopDefinitieOpties,
): KnopDefinitie {
  const vraag = tekst(waarden, "vraag", "Wie drukt eerst?");
  const beloning = tekst(waarden, "beloning");
  const straf = tekst(waarden, "straf");
  const gebruikt = new Set<string>();
  const rondes = records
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
        vraag: tekst(record.waarden, "vraag", vraag),
        beloning: tekst(record.waarden, "beloning", beloning),
        straf: tekst(record.waarden, "straf", straf),
      };
    });

  if (rondes.length === 0) {
    rondes.push({
      id: "ronde-1",
      naam: "Ronde 1",
      vraag,
      beloning,
      straf,
    });
  }

  return {
    toolId: opties.toolId,
    naam: tekst(waarden, "naam", opties.naam),
    vraag,
    venster: Math.max(0, getal(waarden, "venster", 50)),
    onthul: kiesOnthul(waarden.onthul),
    beloning,
    straf,
    toetsen: lijst(waarden.toetsen),
    geluid: jaNee(waarden, "geluid", true),
    spelers: [...(opties.spelers ?? [])],
    rondes,
  };
}
