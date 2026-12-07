/**
 * Leest het `### Executie`-blok uit een pakket. De parser heeft de sleutels al
 * gecontroleerd; hier worden ze omgezet naar een definitie met vaste namen.
 * Ontbrekende sleutels krijgen de standaard uit de specificatie van M08.
 */
import { normaliseer } from "../widm/normaliseer";
import type { WidmPakket, WidmTool } from "../widm/types";
import type {
  ExecutieBron,
  ExecutieDefinitie,
  ExecutieJury,
  ExecutieOnthulMol,
  ExecutieTieBreak,
  ExecutieTiming,
  ExecutieVolgorde,
  ExecutieVrijstelling,
  ExecutieWeergave,
} from "./types";

const WEERGAVEN: Record<string, ExecutieWeergave> = {
  projector: "projector",
  eigenscherm: "eigenScherm",
  handmatig: "handmatig",
};

const TIMINGS: Record<string, ExecutieTiming> = {
  handmatig: "handmatig",
  automatisch: "automatisch",
};

const VOLGORDEN: Record<string, ExecutieVolgorde> = {
  ranglijst: "ranglijst",
  willekeurig: "willekeurig",
  handmatig: "handmatig",
};

const ONTHULMOL: Record<string, ExecutieOnthulMol> = {
  aanheteind: "aanHetEind",
  nooit: "nooit",
  direct: "direct",
};

const BRONNEN: Record<string, ExecutieBron> = {
  test: "test",
  handmatig: "handmatig",
};

const TIEBREAKS: Record<string, ExecutieTieBreak> = {
  spelleider: "spelleider",
  snelste: "snelste",
  minstefouten: "minsteFouten",
};

const VRIJSTELLINGEN: Record<string, ExecutieVrijstelling> = {
  geen: "geen",
  groen: "groen",
  zwart: "zwart",
  groep: "groep",
};

const JURY: Record<string, ExecutieJury> = {
  nee: "nee",
  afgevallen: "afgevallen",
  tienmollen: "tienMollen",
};

const STANDAARD_TIJD_PER_SPELER = 3000;
const STANDAARD_TIJD_ONTHULLING = 2000;

function tekst(waarde: unknown): string {
  return typeof waarde === "string" ? waarde.trim() : "";
}

function getal(waarde: unknown, standaard: number): number {
  return typeof waarde === "number" && Number.isFinite(waarde) && waarde >= 0
    ? Math.floor(waarde)
    : standaard;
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

export interface ExecutieBasis {
  toolId: string;
  toolNaam: string;
  naam: string;
}

/** Dezelfde lezer voor een pakket en voor de losse toolpagina. */
export function executieDefinitieVanWaarden(
  waarden: Record<string, unknown>,
  basis: ExecutieBasis,
): ExecutieDefinitie {
  const tijdPerSpeler = getal(
    waarden.tijdperspeler,
    STANDAARD_TIJD_PER_SPELER,
  );
  const tijdOnthulling = getal(
    waarden.tijdonthulling,
    STANDAARD_TIJD_ONTHULLING,
  );
  const problemen: string[] = [];
  if (tijdOnthulling === 0) {
    problemen.push(
      "TijdOnthulling staat op 0s. Het rode scherm verdwijnt dan meteen.",
    );
  }

  return {
    toolId: basis.toolId,
    toolNaam: basis.toolNaam,
    naam: tekst(waarden.naam) || basis.toolNaam || "Executie",
    weergave: keuze(WEERGAVEN, waarden.weergave, "projector"),
    timing: keuze(TIMINGS, waarden.timing, "handmatig"),
    afvallers: getal(waarden.afvallers, 1),
    molRegel: jaNee(waarden.molregel, true),
    volgorde: keuze(VOLGORDEN, waarden.volgorde, "ranglijst"),
    onthulMol: keuze(ONTHULMOL, waarden.onthulmol, "aanHetEind"),
    tijdPerSpeler,
    tijdOnthulling,
    geluid: jaNee(waarden.geluid, true),
    bron: keuze(BRONNEN, waarden.bron, "test"),
    tieBreak: keuze(TIEBREAKS, waarden.tiebreak, "spelleider"),
    vrijstelling: keuze(VRIJSTELLINGEN, waarden.vrijstelling, "geen"),
    comeback: jaNee(waarden.comeback, false),
    finale: jaNee(waarden.finale, false),
    jury: keuze(JURY, waarden.jury, "nee"),
    molbrief: jaNee(waarden.molbrief, false),
    problemen,
  };
}

export function executieDefinitieVanTool(tool: WidmTool): ExecutieDefinitie {
  return executieDefinitieVanWaarden(tool.waarden, {
    toolId: tool.id,
    toolNaam: tool.typeNaam || "Executie",
    naam: tool.naam,
  });
}

/** Alle executies in een pakket, in de volgorde van het bestand. */
export function executiesUitPakket(pakket: WidmPakket): ExecutieDefinitie[] {
  const executies: ExecutieDefinitie[] = [];
  for (const opdracht of pakket.opdrachten) {
    for (const tool of opdracht.tools) {
      if (tool.type === "executie") {
        executies.push(executieDefinitieVanTool(tool));
      }
    }
  }
  return executies;
}

export function vindExecutie(
  pakket: WidmPakket,
  toolId: string,
): ExecutieDefinitie | undefined {
  return executiesUitPakket(pakket).find(
    (executie) => executie.toolId === toolId,
  );
}
