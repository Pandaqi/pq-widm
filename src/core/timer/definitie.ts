/**
 * Leest het `### Timer`-blok uit een pakket. De parser controleert de sleutels,
 * hier worden ze omgezet naar een definitie met vaste namen. Ontbrekende
 * sleutels krijgen de standaard uit de specificatie van M09.
 */
import { normaliseer } from "../widm/normaliseer";
import type { WidmPakket, WidmTool } from "../widm/types";
import { duurTekst, leesDuur } from "./duur";
import type {
  TimerDefinitie,
  TimerFase,
  TimerModus,
  TimerStart,
  TimerWeergave,
} from "./types";

const MODUSSEN: Record<string, TimerModus> = {
  aftellen: "aftellen",
  opbouwen: "opbouwen",
  knop: "knop",
  bom: "bom",
  veiling: "veiling",
};

const STARTS: Record<string, TimerStart> = {
  handmatig: "handmatig",
  automatisch: "automatisch",
};

const WEERGAVEN: Record<string, TimerWeergave> = {
  groot: "groot",
  compact: "compact",
};

const STANDAARD_DUUR = 5 * 60_000;
const STANDAARD_VERLENG = 60_000;
const STANDAARD_BOM_MIN = 30_000;
const STANDAARD_BOM_MAX = 120_000;
const STANDAARD_BOD = 50;

function tekst(waarde: unknown): string {
  return typeof waarde === "string" ? waarde.trim() : "";
}

function jaNee(waarde: unknown, standaard: boolean): boolean {
  return typeof waarde === "boolean" ? waarde : standaard;
}

function keuze<T>(
  kaart: Record<string, T>,
  waarde: unknown,
  standaard: T,
): T {
  const schoon = normaliseer(tekst(waarde));
  if (!schoon) return standaard;
  return kaart[schoon] ?? standaard;
}

function lijst(waarde: unknown): string[] {
  if (Array.isArray(waarde)) {
    return waarde.filter((item): item is string => typeof item === "string");
  }
  if (typeof waarde !== "string") return [];
  return waarde
    .split("|")
    .map((item) => item.trim())
    .filter(Boolean);
}

function getal(waarde: unknown, standaard: number, min = 0): number {
  return typeof waarde === "number" && Number.isFinite(waarde) && waarde >= min
    ? Math.floor(waarde)
    : standaard;
}

export interface TimerBasis {
  toolId: string;
  toolNaam: string;
  naam: string;
}

/** Dezelfde lezer voor een pakket en voor de losse toolpagina. */
export function timerDefinitieVanWaarden(
  waarden: Record<string, unknown>,
  basis: TimerBasis,
): TimerDefinitie {
  const namen = lijst(waarden.fasenamen);
  const ruweFases = lijst(waarden.fases);
  const fases: TimerFase[] = [];
  let ongeldigeFase = false;
  for (const [index, ruw] of ruweFases.entries()) {
    const duurMs = leesDuur(ruw);
    if (duurMs === null || duurMs <= 0) {
      ongeldigeFase = true;
      continue;
    }
    const naam = namen[index]?.trim();
    fases.push({ duurMs, ...(naam ? { naam } : {}) });
  }

  const gegevenDuur = leesDuur(waarden.duur);
  const som = fases.reduce((totaal, fase) => totaal + fase.duurMs, 0);
  const duurMs = gegevenDuur ?? (fases.length > 0 ? som : STANDAARD_DUUR);
  const bomMinMs = Math.max(
    1000,
    leesDuur(waarden.bommin) ?? STANDAARD_BOM_MIN,
  );
  const bomMaxMs = Math.max(
    bomMinMs,
    leesDuur(waarden.bommax) ?? STANDAARD_BOM_MAX,
  );
  const waarschuwing = leesDuur(waarden.waarschuwing);

  const problemen: string[] = [];
  if (duurMs < 1000) {
    problemen.push("Een timer moet minstens één seconde lopen.");
  }
  if (gegevenDuur !== null && fases.length > 0 && gegevenDuur !== som) {
    problemen.push(
      `De duur (${duurTekst(gegevenDuur)}) past niet bij de som van de fasen (${duurTekst(som)}).`,
    );
  }
  if (ongeldigeFase) {
    problemen.push("Een fase heeft geen geldige duur en is overgeslagen.");
  }
  if (bomMaxMs <= bomMinMs) {
    problemen.push("BomMax moet groter zijn dan BomMin.");
  }

  const aftellen = jaNee(waarden.aftellen, true);
  return {
    toolId: basis.toolId,
    toolNaam: basis.toolNaam,
    naam: tekst(waarden.naam) || basis.naam || basis.toolNaam || "Timer",
    duurMs,
    aftellen,
    interactief: keuze(
      { nee: "nee", stop: "stop", ja: "ja" },
      waarden.interactief,
      "stop",
    ),
    alarm: jaNee(waarden.alarm, true),
    waarschuwingMs: waarschuwing !== null && waarschuwing > 0 ? waarschuwing : null,
    fases,
    start: keuze(STARTS, waarden.start, "handmatig"),
    geluid: jaNee(waarden.geluid, true),
    weergave: keuze(WEERGAVEN, waarden.weergave, "groot"),
    verlengMs: Math.max(1000, leesDuur(waarden.verlengen) ?? STANDAARD_VERLENG),
    perSpeler: jaNee(waarden.perspeler, false),
    // `Aftellen => Nee` is de oudere schrijfwijze voor een opbouwtimer.
    modus: aftellen
      ? keuze(MODUSSEN, waarden.modus, "aftellen")
      : "opbouwen",
    bomMinMs,
    bomMaxMs,
    bodStap: Math.max(1, getal(waarden.bodstap, STANDAARD_BOD, 1)),
    synchroniseer: jaNee(waarden.synchroniseer, false),
    verborgen: jaNee(waarden.verborgen, false),
    tijdAlsGeld: jaNee(waarden.tijdalsgeld, false),
    strafMs: leesDuur(waarden.straf) ?? 0,
    problemen,
  };
}

export function timerDefinitieVanTool(tool: WidmTool): TimerDefinitie {
  return timerDefinitieVanWaarden(tool.waarden, {
    toolId: tool.id,
    toolNaam: tool.typeNaam || "Timer",
    naam: tool.naam,
  });
}

/** Alle timers in een pakket, in de volgorde van het bestand. */
export function timersUitPakket(pakket: WidmPakket): TimerDefinitie[] {
  const timers: TimerDefinitie[] = [];
  for (const opdracht of pakket.opdrachten) {
    for (const tool of opdracht.tools) {
      if (tool.type === "timer") timers.push(timerDefinitieVanTool(tool));
    }
  }
  return timers;
}

export function vindTimer(
  pakket: WidmPakket,
  toolId: string,
): TimerDefinitie | undefined {
  return timersUitPakket(pakket).find((timer) => timer.toolId === toolId);
}
