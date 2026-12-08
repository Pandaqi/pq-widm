import type { WidmRecord } from "../widm/types";
import { normaliseer } from "../widm/normaliseer";
import type {
  JuryModus,
  SpellenDefinitie,
  SpellenKas,
  SpellenRecords,
  VrijstellingSoort,
} from "./types";

export interface SpellenDefinitieOpties {
  toolId: string;
  naam: string;
  spelers: readonly string[];
  teams?: readonly string[];
  afgevallen?: readonly string[];
  testPunten?: number;
}

function tekst(waarden: Record<string, unknown>, sleutel: string, standaard = ""): string {
  const waarde = waarden[sleutel];
  return typeof waarde === "string" && waarde.trim() ? waarde.trim() : standaard;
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

function jaNee(
  waarden: Record<string, unknown>,
  sleutel: string,
  standaard = false,
): boolean {
  const waarde = waarden[sleutel];
  return typeof waarde === "boolean" ? waarde : standaard;
}

function kiesKas(waarde: unknown): SpellenKas {
  const naam = typeof waarde === "string" ? normaliseer(waarde) : "";
  return naam === "team" || naam === "speler" ? naam : "groep";
}

function kiesJury(waarde: unknown): JuryModus {
  const naam = typeof waarde === "string" ? normaliseer(waarde) : "";
  if (naam === "afgevallen") return "afgevallen";
  if (naam === "tienmollen") return "tienMollen";
  return "nee";
}

function kiesVrijstellingen(waarde: unknown): VrijstellingSoort[] {
  const lijst = Array.isArray(waarde)
    ? waarde
    : typeof waarde === "string"
      ? waarde.split("|")
      : [];
  const gekozen: VrijstellingSoort[] = [];
  for (const item of lijst) {
    if (typeof item !== "string") continue;
    const naam = normaliseer(item);
    if (naam === "groen" || naam === "zwart" || naam === "groep") {
      if (!gekozen.includes(naam)) gekozen.push(naam);
    }
  }
  return gekozen;
}

function perSoort(records: readonly WidmRecord[], soort: string): WidmRecord[] {
  return records.filter((record) => normaliseer(record.soort) === soort);
}

function leesRecords(records: readonly WidmRecord[]): SpellenRecords {
  return {
    jokers: perSoort(records, "joker").map((record) => ({
      naam: record.naam,
      aantal: getal(record.waarden, "aantal", 1),
      waarde: tekst(record.waarden, "waarde", "1 punt"),
      verhandelbaar: jaNee(record.waarden, "verhandelbaar", false),
    })),
    vrijstellingen: perSoort(records, "vrijstelling").map((record) => {
      const soort = normaliseer(String(record.waarden.soort ?? "groen"));
      return {
        naam: record.naam,
        soort:
          soort === "zwart" || soort === "groep"
            ? (soort as VrijstellingSoort)
            : "groen",
        ...(tekst(record.waarden, "voor")
          ? { voor: tekst(record.waarden, "voor") }
          : {}),
        verloopt: jaNee(record.waarden, "verloopt", true),
      };
    }),
    koffers: perSoort(records, "koffer").map((record) => ({
      naam: record.naam,
      bedrag: getal(record.waarden, "bedrag"),
      open: jaNee(record.waarden, "open", false),
    })),
    veilingen: perSoort(records, "veiling").map((record) => ({
      naam: record.naam,
      kavel: tekst(record.waarden, "kavel", "Joker"),
      startbod: getal(record.waarden, "startbod"),
      stap: Math.max(1, getal(record.waarden, "stap", 50)),
      gesloten: jaNee(record.waarden, "gesloten", false),
    })),
    bommen: perSoort(records, "bom").map((record) => ({
      naam: record.naam,
      tijd: getal(record.waarden, "tijd", 60_000),
      geld: getal(record.waarden, "geld"),
      zichtbaar: jaNee(record.waarden, "zichtbaar", false),
    })),
    dilemmas: perSoort(records, "dilemma").map((record) => ({
      naam: record.naam,
      optieA: tekst(record.waarden, "optiea", "Optie A"),
      optieB: tekst(record.waarden, "optieb", "Optie B"),
      gevolgA: tekst(record.waarden, "gevolga"),
      gevolgB: tekst(record.waarden, "gevolgb"),
    })),
    schulden: perSoort(records, "schuld").map((record) => ({
      naam: record.naam,
      speler: tekst(record.waarden, "speler"),
      bedrag: getal(record.waarden, "bedrag"),
    })),
  };
}

export function spellenDefinitieVanWaarden(
  waarden: Record<string, unknown>,
  records: readonly WidmRecord[],
  opties: SpellenDefinitieOpties,
): SpellenDefinitie {
  return {
    toolId: opties.toolId,
    naam: tekst(waarden, "naam", opties.naam),
    munteenheid: tekst(waarden, "munteenheid", "euro"),
    kas: kiesKas(waarden.kas),
    potDoel: getal(waarden, "potdoel"),
    jokers: jaNee(waarden, "jokers", false),
    vrijstellingen: kiesVrijstellingen(waarden.vrijstellingen),
    pasvragen: jaNee(waarden, "pasvragen", false),
    verdubbelaars: jaNee(waarden, "verdubbelaars", false),
    inzet: getal(waarden, "inzet"),
    veiling: jaNee(waarden, "veiling", false),
    koffers: jaNee(waarden, "koffers", false),
    bommen: jaNee(waarden, "bommen", false),
    dilemmas: jaNee(waarden, "dilemmas", false),
    penningmeester: tekst(waarden, "penningmeester"),
    jury: kiesJury(waarden.jury),
    finale: jaNee(waarden, "finale", false),
    spelers: [...opties.spelers],
    teams: [...(opties.teams ?? [])],
    afgevallen: [...(opties.afgevallen ?? [])],
    testPunten: Math.max(0, opties.testPunten ?? 1),
    records: leesRecords(records),
  };
}
