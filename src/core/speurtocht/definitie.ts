import type { WidmRecord } from "../widm/types";
import { maakId, normaliseer } from "../widm/normaliseer";
import { parseCoordinaat, type Coordinaat } from "./coordinaat";
import type {
  SpeurtochtCheckpoint,
  SpeurtochtDefinitie,
  SpeurtochtModus,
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
    ? Math.trunc(waarde)
    : standaard;
}

function positief(
  waarden: Record<string, unknown>,
  sleutel: string,
  standaard: number,
): number {
  const waarde = waarden[sleutel];
  if (typeof waarde !== "number" || !Number.isFinite(waarde)) return standaard;
  return Math.max(0, Math.trunc(waarde));
}

function jaNee(
  waarden: Record<string, unknown>,
  sleutel: string,
  standaard = false,
): boolean {
  const waarde = waarden[sleutel];
  return typeof waarde === "boolean" ? waarde : standaard;
}

function kiesModus(waarde: unknown): SpeurtochtModus {
  const naam = typeof waarde === "string" ? normaliseer(waarde) : "";
  if (naam === "gps") return "GPS";
  if (naam === "code") return "Code";
  if (naam === "foto") return "Foto";
  return "QR";
}

function lijst(waarde: unknown): string[] {
  if (Array.isArray(waarde)) {
    return waarde.filter((item): item is string => typeof item === "string");
  }
  if (typeof waarde === "string") {
    return waarde
      .split("|")
      .map((deel) => deel.trim())
      .filter(Boolean);
  }
  return [];
}

function perSoort(
  records: readonly WidmRecord[],
  soort: string,
): WidmRecord[] {
  return records.filter(
    (record) => normaliseer(record.soort) === normaliseer(soort),
  );
}

export interface SpeurtochtDefinitieOpties {
  toolId: string;
  naam: string;
}

export function speurtochtDefinitieVanWaarden(
  waarden: Record<string, unknown>,
  records: readonly WidmRecord[],
  opties: SpeurtochtDefinitieOpties,
): SpeurtochtDefinitie {
  const hintKosten = positief(waarden, "hintkosten", 0);
  const gebruikt = new Set<string>();
  const checkpoints: SpeurtochtCheckpoint[] = perSoort(
    records,
    "checkpoint",
  ).map((record) => {
    let id = maakId(record.naam);
    let nummer = 2;
    while (gebruikt.has(id)) {
      id = `${maakId(record.naam)}-${nummer}`;
      nummer += 1;
    }
    gebruikt.add(id);
    const locatieTekst = tekst(record.waarden, "locatie");
    const locatie: Coordinaat | undefined = locatieTekst
      ? parseCoordinaat(locatieTekst)
      : undefined;
    return {
      id,
      naam: record.naam,
      ...(locatie ? { locatie } : {}),
      code: tekst(record.waarden, "code"),
      tekst: tekst(record.waarden, "tekst"),
      hint: tekst(record.waarden, "hint"),
      hintKosten:
        typeof record.waarden.hintkosten === "number"
          ? positief(record.waarden, "hintkosten", hintKosten)
          : hintKosten,
      foto: jaNee(record.waarden, "foto", false),
    };
  });

  const perNaam = new Map<string, string>();
  for (const checkpoint of checkpoints) {
    perNaam.set(normaliseer(checkpoint.naam), checkpoint.id);
    perNaam.set(normaliseer(checkpoint.id), checkpoint.id);
  }
  const gevraagd = lijst(waarden.volgorde)
    .map((naam) => perNaam.get(normaliseer(naam)))
    .filter((id): id is string => Boolean(id));
  const volgorde = [
    ...new Set([
      ...gevraagd,
      ...checkpoints.map((checkpoint) => checkpoint.id),
    ]),
  ];

  const startTekst = tekst(waarden, "start");
  const eindTekst = tekst(waarden, "eind");
  const start = startTekst ? parseCoordinaat(startTekst) : undefined;
  const eind = eindTekst ? parseCoordinaat(eindTekst) : undefined;

  return {
    toolId: opties.toolId,
    naam: tekst(waarden, "naam", opties.naam),
    ...(start ? { start } : {}),
    ...(eind ? { eind } : {}),
    radius: Math.max(1, positief(waarden, "radius", 25)),
    volgorde,
    modus: kiesModus(waarden.modus),
    hintKosten,
    timer: positief(waarden, "timer", 0),
    kaart: jaNee(waarden, "kaart", false),
    checkpoints,
  };
}
