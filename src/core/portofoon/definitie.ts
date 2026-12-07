/**
 * Leest het `### Portofoon`-blok uit een pakket. De parser controleert de
 * sleutels, hier worden ze een definitie met vaste namen en standaardwaarden.
 */
import type { WidmPakket } from "../widm/types";
import type { PortofoonDefinitie } from "./types";

export interface PortofoonBasis {
  toolId: string;
  toolNaam: string;
  naam: string;
}

function tekst(waarde: unknown): string {
  return typeof waarde === "string" ? waarde.trim() : "";
}

function jaNee(waarde: unknown, standaard: boolean): boolean {
  return typeof waarde === "boolean" ? waarde : standaard;
}

function getal(waarde: unknown, standaard: number, min = 0): number {
  return typeof waarde === "number" && Number.isFinite(waarde) && waarde >= min
    ? Math.floor(waarde)
    : standaard;
}

export function portofoonDefinitieVanWaarden(
  waarden: Record<string, unknown>,
  basis: PortofoonBasis,
): PortofoonDefinitie {
  const problemen: string[] = [];
  const kanaal = tekst(waarden.kanaal);
  if (kanaal && kanaal.length < 8) {
    problemen.push(
      `Kanaal \"${kanaal}\" is kort. Kies een lange, specifieke naam zodat je niet per ongeluk bij een andere groep komt.`,
    );
  }

  return {
    toolId: basis.toolId,
    toolNaam: basis.toolNaam,
    naam: tekst(waarden.naam) || basis.naam || basis.toolNaam || "Portofoon",
    kanaal,
    anoniem: jaNee(waarden.anoniem, false),
    maximaleBerichten: getal(waarden.maximaleberichten, 0, 0),
    geschiedenis: Math.min(50, getal(waarden.geschiedenis, 10, 0)),
    afbeeldingen: jaNee(waarden.afbeeldingen, false),
    video: jaNee(waarden.video, false),
    audio: jaNee(waarden.audio, false),
    moderatie: jaNee(waarden.moderatie, true),
    snelheid: getal(waarden.snelheid, 10, 1),
    problemen,
  };
}

export function portofoonDefinitieVanTool(
  tool: import("../widm/types").WidmTool,
): PortofoonDefinitie {
  return portofoonDefinitieVanWaarden(tool.waarden, {
    toolId: tool.id,
    toolNaam: tool.typeNaam || "Portofoon",
    naam: tool.naam,
  });
}

/** Alle portofoons in een pakket, in de volgorde van het bestand. */
export function portofoonsUitPakket(pakket: WidmPakket): PortofoonDefinitie[] {
  const lijst: PortofoonDefinitie[] = [];
  for (const opdracht of pakket.opdrachten) {
    for (const tool of opdracht.tools) {
      if (tool.type === "portofoon") lijst.push(portofoonDefinitieVanTool(tool));
    }
  }
  return lijst;
}

export function vindPortofoon(
  pakket: WidmPakket,
  toolId: string,
): PortofoonDefinitie | undefined {
  return portofoonsUitPakket(pakket).find((chat) => chat.toolId === toolId);
}
