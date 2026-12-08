/**
 * Leest het `### Spelleider`-blok en bouwt het draaiboek uit de opdrachten.
 * Het draaiboek leest het pakket, zodat er geen tweede lijst ontstaat die uit
 * de pas kan lopen. De stand van de avond komt pas bij de start van de sessie.
 */
import { leesDuur } from "../timer";
import { normaliseer } from "../widm/normaliseer";
import type { WidmPakket, WidmTool } from "../widm/types";
import {
  POT_STAPPEN,
  type DraaiboekItem,
  type NoodknopModus,
  type PotStap,
  type SpelleiderDefinitie,
  type SpelleiderTool,
} from "./types";

export interface SpelleiderBasis {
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

function potStap(waarde: unknown): PotStap {
  const alsGetal =
    typeof waarde === "string" ? Number(waarde.trim()) : waarde;
  return POT_STAPPEN.find((stap) => stap === alsGetal) ?? 100;
}

/** `Direct` of `Bevestigen`; een oude ja/nee blijft leesbaar. */
function noodknopModus(waarde: unknown): NoodknopModus {
  if (typeof waarde === "boolean") return waarde ? "bevestigen" : "direct";
  return normaliseer(tekst(waarde)) === "direct" ? "direct" : "bevestigen";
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

function maakId(naam: string, index: number, bestaand: Set<string>): string {
  const basis =
    naam
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || `opdracht-${index + 1}`;
  let id = basis;
  let teller = 2;
  while (bestaand.has(id)) {
    id = `${basis}-${teller}`;
    teller += 1;
  }
  bestaand.add(id);
  return id;
}

/** De verwachte duur is de timer van de opdracht, als die er is. */
function duurVanOpdracht(tools: readonly WidmTool[]): number | null {
  const timer = tools.find((tool) => tool.type === "timer");
  if (!timer) return null;
  return leesDuur(timer.waarden.duur);
}

function toolsVanOpdracht(tools: readonly WidmTool[]): SpelleiderTool[] {
  return tools.map((tool) => ({
    id: tool.id,
    type: tool.type,
    naam: tool.naam || tool.typeNaam || tool.type,
  }));
}

/**
 * Het draaiboek volgt de `Draaiboek`-lijst als die er is. Onbekende namen
 * worden een leesbaar probleem en verdwijnen niet stil.
 */
function maakDraaiboek(
  pakket: WidmPakket,
  gekozen: readonly string[],
  problemen: string[],
): DraaiboekItem[] {
  const ids = new Set<string>();
  const alle: DraaiboekItem[] = pakket.opdrachten.map((opdracht, index) => ({
    id: maakId(opdracht.naam, index, ids),
    naam: opdracht.naam,
    intro: opdracht.intro ?? "",
    duurMs: duurVanOpdracht(opdracht.tools),
    pot: opdracht.pot ?? null,
    tools: toolsVanOpdracht(opdracht.tools),
  }));

  if (pakket.opdrachten.length === 0) {
    problemen.push("Het pakket heeft geen enkele opdracht.");
    return [];
  }
  if (gekozen.length === 0) return alle;

  const gekozenLijst: DraaiboekItem[] = [];
  const gebruikt = new Set<string>();
  for (const naam of gekozen) {
    const gevonden = alle.find(
      (item) => normaliseer(item.naam) === normaliseer(naam),
    );
    if (!gevonden) {
      problemen.push(
        `Draaiboek verwijst naar de onbekende opdracht "${naam}".`,
      );
      continue;
    }
    if (gebruikt.has(gevonden.id)) continue;
    gebruikt.add(gevonden.id);
    gekozenLijst.push(gevonden);
  }
  return gekozenLijst;
}

export function spelleiderDefinitieVanPakket(
  pakket: WidmPakket,
  tool: WidmTool,
): SpelleiderDefinitie {
  const waarden = tool.waarden;
  const problemen: string[] = [];
  const draaiboek = maakDraaiboek(
    pakket,
    lijst(waarden.draaiboek),
    problemen,
  );
  return {
    toolId: tool.id,
    toolNaam: tool.typeNaam || "Spelleider",
    naam: tekst(waarden.naam) || tool.naam || "Spelleider",
    thema: tekst(waarden.thema) || null,
    potDoel: getal(waarden.potdoel, 5000, 1),
    potStap: potStap(waarden.potstap),
    geluid: jaNee(waarden.geluid, true),
    noodknop: noodknopModus(waarden.noodknop),
    draaiboek,
    problemen,
  };
}

export function spelleiderDefinitieVanTool(
  pakket: WidmPakket,
  tool: WidmTool,
): SpelleiderDefinitie {
  return spelleiderDefinitieVanPakket(pakket, tool);
}

/** Alle spelleiderblokken in een pakket, in de volgorde van het bestand. */
export function spelleidersUitPakket(
  pakket: WidmPakket,
): SpelleiderDefinitie[] {
  const lijst: SpelleiderDefinitie[] = [];
  for (const opdracht of pakket.opdrachten) {
    for (const tool of opdracht.tools) {
      if (tool.type === "spelleider") lijst.push(spelleiderDefinitieVanTool(pakket, tool));
    }
  }
  return lijst;
}

export function vindSpelleider(
  pakket: WidmPakket,
  toolId: string,
): SpelleiderDefinitie | undefined {
  return spelleidersUitPakket(pakket).find((item) => item.toolId === toolId);
}
