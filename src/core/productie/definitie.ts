/**
 * Leest het `### Productie`-blok en de voorbereidingsregels van elke opdracht.
 * Het draaiboek leest het pakket, zodat er geen tweede lijst ontstaat die uit
 * de pas kan lopen. De stand van de voorbereiding komt pas bij de start.
 */
import type { WidmPakket, WidmRecord, WidmTool } from "../widm/types";
import type { Leeftijdsgroep } from "../bibliotheek/types";
import { isLeeftijdsgroep } from "../bibliotheek/leeftijd";
import {
  isProductieTaakStatus,
  type DraaiboekRegel,
  type ProductieBudgetpost,
  type ProductieChecklistRecord,
  type ProductieCrew,
  type ProductieDefinitie,
  type ProductieLocatie,
  type ProductieMateriaal,
  type ProductieTaak,
  type ProductieTaakStatus,
} from "./types";

function tekst(waarde: unknown, standaard = ""): string {
  return typeof waarde === "string" && waarde.trim()
    ? waarde.trim()
    : standaard;
}

function getal(waarde: unknown, standaard = 0, min = 0): number {
  return typeof waarde === "number" && Number.isFinite(waarde) && waarde >= min
    ? Math.floor(waarde)
    : standaard;
}

function jaNee(waarde: unknown, standaard = false): boolean {
  return typeof waarde === "boolean" ? waarde : standaard;
}

function lijst(waarde: unknown): string[] {
  if (Array.isArray(waarde)) {
    return waarde
      .filter((item): item is string => typeof item === "string")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  if (typeof waarde !== "string") return [];
  return waarde
    .split("|")
    .map((item) => item.trim())
    .filter(Boolean);
}

function uniekeLijst(...lijsten: string[][]): string[] {
  const gezien = new Set<string>();
  const uit: string[] = [];
  for (const item of lijsten.flat()) {
    const schoon = item.trim();
    if (!schoon) continue;
    const sleutel = schoon.toLowerCase();
    if (gezien.has(sleutel)) continue;
    gezien.add(sleutel);
    uit.push(schoon);
  }
  return uit;
}

function status(waarde: unknown): ProductieTaakStatus {
  if (typeof waarde === "string") {
    const schoon = waarde.trim().toLowerCase();
    if (isProductieTaakStatus(schoon)) return schoon;
  }
  return "open";
}

function perSoort(records: readonly WidmRecord[], soort: string): WidmRecord[] {
  return records.filter(
    (record) => record.soort.trim().toLowerCase() === soort,
  );
}

function leesTaken(records: readonly WidmRecord[]): ProductieTaak[] {
  return perSoort(records, "taak").map((record) => ({
    naam: record.naam,
    wie: tekst(record.waarden.wie),
    wanneer: tekst(record.waarden.wanneer),
    status: status(record.waarden.status),
  }));
}

function leesMaterialen(records: readonly WidmRecord[]): ProductieMateriaal[] {
  return perSoort(records, "materiaal").map((record) => ({
    naam: record.naam,
    aantal: getal(record.waarden.aantal, 1),
    waar: tekst(record.waarden.waar),
    opdracht: tekst(record.waarden.opdracht),
    wie: tekst(record.waarden.wie),
    status: status(record.waarden.status),
  }));
}

function leesCrew(records: readonly WidmRecord[]): ProductieCrew[] {
  return perSoort(records, "crew").map((record) => ({
    naam: record.naam,
    rol: tekst(record.waarden.rol),
    telefoon: tekst(record.waarden.telefoon),
    status: status(record.waarden.status),
  }));
}

function leesLocaties(records: readonly WidmRecord[]): ProductieLocatie[] {
  return perSoort(records, "locatie").map((record) => ({
    naam: record.naam,
    adres: tekst(record.waarden.adres),
    binnen:
      typeof record.waarden.binnen === "boolean"
        ? record.waarden.binnen
        : null,
    parkeren: jaNee(record.waarden.parkeren),
    ov: tekst(record.waarden.ov),
    toegankelijk: jaNee(record.waarden.toegankelijk),
    vergunning: jaNee(record.waarden.vergunning),
    wie: tekst(record.waarden.wie),
    status: status(record.waarden.status),
  }));
}

function leesChecklist(
  records: readonly WidmRecord[],
): ProductieChecklistRecord[] {
  return perSoort(records, "checklist").map((record) => ({
    naam: record.naam,
    klaar: jaNee(record.waarden.klaar),
    wie: tekst(record.waarden.wie),
  }));
}

function leesBudgetposten(
  records: readonly WidmRecord[],
): ProductieBudgetpost[] {
  return perSoort(records, "budgetpost").map((record) => ({
    naam: record.naam,
    bedrag: getal(record.waarden.bedrag),
    soort:
      tekst(record.waarden.soort).toLowerCase() === "dekking"
        ? "dekking"
        : "kost",
    betaald: jaNee(record.waarden.betaald),
    status: status(record.waarden.status),
  }));
}

function timerDuur(pakket: WidmPakket, opdrachtIndex: number): number | null {
  const opdracht = pakket.opdrachten[opdrachtIndex];
  if (!opdracht) return null;
  const timer = opdracht.tools.find((tool) => tool.type === "timer");
  if (!timer) return null;
  const duur = timer.waarden.duur;
  return typeof duur === "number" && Number.isFinite(duur) && duur >= 0
    ? duur
    : null;
}

function maakDraaiboek(pakket: WidmPakket): DraaiboekRegel[] {
  return pakket.opdrachten.map((opdracht, index) => ({
    id: opdracht.id,
    naam: opdracht.naam,
    tijdMs: opdracht.tijd ?? timerDuur(pakket, index),
    materiaal: [...(opdracht.materiaal ?? [])],
    crew: [...(opdracht.crew ?? [])],
    opzet: opdracht.opzet ?? "",
    reserve: opdracht.reserve ?? "",
    checklist: [...(opdracht.checklist ?? [])],
    print: [...(opdracht.print ?? [])],
    binnen: opdracht.binnen ?? null,
  }));
}

export function vindProductieTool(
  pakket: WidmPakket,
): WidmTool | undefined {
  for (const opdracht of pakket.opdrachten) {
    const tool = opdracht.tools.find((item) => item.type === "productie");
    if (tool) return tool;
  }
  return undefined;
}

export function productieDefinitieVanPakket(
  pakket: WidmPakket,
  tool: WidmTool | undefined = vindProductieTool(pakket),
): ProductieDefinitie {
  const waarden = tool?.waarden ?? {};
  const records = tool?.records ?? [];
  const taken = leesTaken(records);
  const materialen = leesMaterialen(records);
  const crew = leesCrew(records);
  const locaties = leesLocaties(records);
  const checklistRecords = leesChecklist(records);
  const budgetposten = leesBudgetposten(records);
  const draaiboek = maakDraaiboek(pakket);
  const leeftijdWaarde = tekst(waarden.leeftijd, "16+");

  const checklist = uniekeLijst(
    lijst(waarden.checklist),
    checklistRecords.map((record) => record.naam),
    draaiboek.flatMap((regel) => regel.checklist),
  );

  return {
    toolId: tool?.id ?? "productie",
    heeftTool: Boolean(tool),
    naam: tekst(waarden.naam, tool?.naam || "Productie"),
    locatie: tekst(waarden.locatie),
    binnen:
      typeof waarden.binnen === "boolean" ? waarden.binnen : null,
    weer: tekst(waarden.weer),
    bereikbaarheid: tekst(waarden.bereikbaarheid),
    vergunning: jaNee(waarden.vergunning),
    ehbo: tekst(waarden.ehbo),
    verzekering: jaNee(waarden.verzekering),
    noodplan: tekst(waarden.noodplan),
    privacy: jaNee(waarden.privacy, true),
    budget: getal(waarden.budget),
    leeftijd: isLeeftijdsgroep(leeftijdWaarde)
      ? (leeftijdWaarde as Leeftijdsgroep)
      : "16+",
    groep: getal(waarden.groep),
    teams: getal(waarden.teams),
    presentatoren: getal(waarden.presentatoren, 1, 1),
    print: lijst(waarden.print),
    checklist,
    taken,
    materialen,
    crew,
    locaties,
    budgetposten,
    draaiboek,
    problemen: [],
  };
}
