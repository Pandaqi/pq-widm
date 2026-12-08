import { normaliseer } from "../widm/normaliseer";
import type { WidmPakket, WidmTool } from "../widm/types";
import type {
  TestDefinitie,
  TestModus,
  TestOnthul,
  TestProjectie,
  TestSessie,
  TestSpelerStand,
  TestTroef,
  TestVraag,
  TestVraagType,
  TestWinst,
} from "./types";

const TROEVEN: readonly TestTroef[] = [
  "joker",
  "antwoordweg",
  "tijd",
  "overslaan",
];

function tekst(waarde: unknown): string {
  return typeof waarde === "string" ? waarde.trim() : "";
}

function getal(waarde: unknown, standaard: number): number {
  return typeof waarde === "number" && Number.isFinite(waarde) && waarde >= 0
    ? waarde
    : standaard;
}

function jaNee(waarde: unknown, standaard: boolean): boolean {
  return typeof waarde === "boolean" ? waarde : standaard;
}

function lijst(waarde: unknown): string[] {
  if (Array.isArray(waarde)) {
    return waarde
      .filter((item): item is string => typeof item === "string")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  if (typeof waarde === "string" && waarde.trim()) {
    return waarde
      .split("|")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function uniek(lijst: string[]): string[] {
  const gezien = new Set<string>();
  return lijst.filter((item) => {
    const sleutel = normaliseer(item);
    if (!sleutel || gezien.has(sleutel)) return false;
    gezien.add(sleutel);
    return true;
  });
}

function winst(waarde: unknown): TestWinst {
  const schoon = normaliseer(tekst(waarde));
  if (schoon === "snelste" || schoon === "snelstetijd") return "snelste";
  if (schoon === "minstefouten") return "minsteFouten";
  return "meesteGoed";
}

function onthul(waarde: unknown): TestOnthul {
  const schoon = normaliseer(tekst(waarde));
  if (schoon === "nooit") return "nooit";
  if (schoon === "naelkevraag") return "naElkeVraag";
  return "aanHetEind";
}

function modus(waarde: unknown): TestModus {
  const schoon = normaliseer(tekst(waarde));
  if (schoon === "los" || schoon === "papier") return "los";
  if (schoon === "gedeeld" || schoon === "projector") return "gedeeld";
  return "live";
}

function troeven(waarde: unknown): TestTroef[] {
  if (waarde === undefined) return [...TROEVEN];
  const gevonden: TestTroef[] = [];
  for (const item of lijst(waarde)) {
    const schoon = normaliseer(item);
    const troef = TROEVEN.find((kandidaat) => normaliseer(kandidaat) === schoon);
    if (troef && !gevonden.includes(troef)) gevonden.push(troef);
  }
  return gevonden;
}

function vraagType(waarde: unknown, opties: string[]): TestVraagType {
  const schoon = normaliseer(tekst(waarde));
  if (schoon === "getal") return "getal";
  if (schoon === "tekst" || schoon === "open") return "tekst";
  if (schoon === "waarne" || schoon === "janee") return "waarne";
  if (schoon === "meerkeuze") {
    return opties.length > 0 ? "meerkeuze" : "tekst";
  }
  return opties.length > 0 ? "meerkeuze" : "tekst";
}

function leesVraag(
  record: WidmTool["records"][number],
  index: number,
  standaardPunten: number,
  problemen: string[],
): TestVraag | null {
  const vraagTekst = record.naam.trim();
  if (!vraagTekst) return null;

  const opties = uniek(lijst(record.waarden.antwoorden));
  const type = vraagType(record.waarden.type, opties);
  const nummer = index + 1;
  let correct = uniek(lijst(record.waarden.correct));
  const accepteer = uniek(lijst(record.waarden.accepteer));
  const punten = getal(record.waarden.punten, standaardPunten);
  const marge = getal(record.waarden.marge, 0);
  const uitleg = tekst(record.waarden.uitleg);

  if (type === "meerkeuze") {
    if (opties.length === 0) {
      problemen.push(`Vraag ${nummer} is meerkeuze zonder antwoorden.`);
    } else if (opties.length === 1) {
      problemen.push(`Vraag ${nummer} heeft maar één antwoordoptie.`);
    }
    const geldig = correct.filter((item) =>
      opties.some((optie) => normaliseer(optie) === normaliseer(item)),
    );
    if (geldig.length !== correct.length) {
      problemen.push(
        `Vraag ${nummer} heeft een Correct dat niet bij de antwoorden staat.`,
      );
    }
    correct = geldig;
  }

  if (correct.length === 0) {
    problemen.push(
      `Vraag ${nummer} heeft geen Correct en telt daarom niet mee.`,
    );
  }

  return {
    id: `v${nummer}`,
    nummer,
    tekst: vraagTekst,
    type,
    opties,
    correct,
    accepteer,
    punten,
    ...(uitleg ? { uitleg } : {}),
    marge,
    scorebaar: correct.length > 0,
  };
}

export function testDefinitieVanTool(tool: WidmTool): TestDefinitie {
  const problemen: string[] = [];
  const naam = tekst(tool.waarden.naam) || tool.naam || "Test";
  const standaardPunten = getal(tool.waarden.punten, 1);
  const vragen: TestVraag[] = [];

  for (const record of tool.records) {
    if (record.soort !== "vraag") continue;
    const vraag = leesVraag(
      record,
      vragen.length,
      standaardPunten,
      problemen,
    );
    if (vraag) vragen.push(vraag);
  }

  if (vragen.length === 0) {
    problemen.push("Deze test heeft nog geen vragen.");
  }

  return {
    toolId: tool.id,
    toolNaam: tool.naam || "Test",
    naam,
    vragen,
    punten: standaardPunten,
    straf: getal(tool.waarden.straf, 0),
    winst: winst(tool.waarden.winst),
    ...(typeof tool.waarden.maximaletijd === "number" &&
    tool.waarden.maximaletijd > 0
      ? { maxTijd: tool.waarden.maximaletijd }
      : {}),
    troeven: troeven(tool.waarden.troeven),
    troefPerSpeler: Math.floor(getal(tool.waarden.troefperspeler, 1)),
    jokerPunten: getal(tool.waarden.jokerpunten, 1),
    troefTijd:
      typeof tool.waarden.troeftijd === "number" && tool.waarden.troeftijd > 0
        ? tool.waarden.troeftijd
        : 30_000,
    onthul: onthul(tool.waarden.onthul),
    feedback: jaNee(tool.waarden.feedback, false),
    terug: jaNee(tool.waarden.terug, true),
    schudAntwoorden: jaNee(tool.waarden.schudantwoorden, false),
    modus: modus(tool.waarden.modus),
    problemen,
  };
}

/** Alle tests in een pakket, in de volgorde van het bestand. */
export function testenUitPakket(pakket: WidmPakket): TestDefinitie[] {
  const testen: TestDefinitie[] = [];
  for (const opdracht of pakket.opdrachten) {
    for (const tool of opdracht.tools) {
      if (tool.type === "test") testen.push(testDefinitieVanTool(tool));
    }
  }
  return testen;
}

export function vindTest(
  pakket: WidmPakket,
  toolId: string,
): TestDefinitie | undefined {
  return testenUitPakket(pakket).find((test) => test.toolId === toolId);
}

/** Alleen wat een speler of scherm mag weten. Geen sleutel, geen uitleg. */
function geschud(waarden: readonly string[], zaad: string): string[] {
  if (waarden.length < 2) return [...waarden];
  let toestand = 2166136261;
  for (const teken of zaad) {
    toestand = Math.imul(toestand ^ teken.charCodeAt(0), 16777619) >>> 0;
  }
  const lijst = [...waarden];
  for (let index = lijst.length - 1; index > 0; index -= 1) {
    toestand = (Math.imul(toestand, 1664525) + 1013904223) >>> 0;
    const doel = toestand % (index + 1);
    [lijst[index], lijst[doel]] = [lijst[doel]!, lijst[index]!];
  }
  return lijst;
}

export function maakTestProjectie(
  definitie: TestDefinitie,
  sessie: TestSessie,
  spellen?: TestProjectie["spellen"],
): TestProjectie {
  return {
    id: sessie.id,
    toolId: definitie.toolId,
    toolNaam: definitie.toolNaam,
    naam: definitie.naam,
    status: sessie.status,
    gestartOp: sessie.gestartOp,
    vragen: definitie.vragen.map((vraag) => ({
      id: vraag.id,
      nummer: vraag.nummer,
      tekst: vraag.tekst,
      type: vraag.type,
      opties: definitie.schudAntwoorden
        ? geschud(vraag.opties, `${sessie.id}:${vraag.id}`)
        : [...vraag.opties],
      punten: vraag.punten,
      marge: vraag.marge,
    })),
    ...(definitie.maxTijd ? { maxTijd: definitie.maxTijd } : {}),
    ...(sessie.eindTijd ? { eindTijd: sessie.eindTijd } : {}),
    onthul: definitie.onthul,
    feedback: definitie.feedback,
    terug: definitie.modus === "gedeeld" ? false : definitie.terug,
    schudAntwoorden: definitie.schudAntwoorden,
    troeven: [...definitie.troeven],
    troefPerSpeler: definitie.troefPerSpeler,
    jokerPunten: definitie.jokerPunten,
    troefTijd: definitie.troefTijd,
    gedeeld: Boolean(sessie.gedeeld) || definitie.modus === "gedeeld",
    ...(spellen ? { spellen } : {}),
  };
}

function isRecord(waarde: unknown): waarde is Record<string, unknown> {
  return Boolean(waarde) && typeof waarde === "object" && !Array.isArray(waarde);
}

export function isTestProjectie(waarde: unknown): waarde is TestProjectie {
  if (!isRecord(waarde)) return false;
  if (
    typeof waarde.id !== "string" ||
    typeof waarde.toolId !== "string" ||
    typeof waarde.naam !== "string" ||
    !Array.isArray(waarde.vragen)
  ) {
    return false;
  }
  return waarde.vragen.every((vraag) => {
    if (!isRecord(vraag)) return false;
    return (
      typeof vraag.id === "string" &&
      typeof vraag.nummer === "number" &&
      typeof vraag.tekst === "string" &&
      (vraag.type === "meerkeuze" ||
        vraag.type === "tekst" ||
        vraag.type === "getal" ||
        vraag.type === "waarne") &&
      Array.isArray(vraag.opties) &&
      vraag.opties.every((optie) => typeof optie === "string") &&
      typeof vraag.punten === "number"
    );
  });
}

export function isTestSpelerStand(waarde: unknown): waarde is TestSpelerStand {
  if (!isRecord(waarde)) return false;
  if (typeof waarde.klaar !== "boolean") return false;
  if (!isRecord(waarde.antwoorden)) return false;
  if (!isRecord(waarde.troeven)) return false;
  if (!isRecord(waarde.hints)) return false;
  return Object.values(waarde.antwoorden).every((antwoord) => {
    if (!isRecord(antwoord)) return false;
    return (
      typeof antwoord.waarde === "string" && typeof antwoord.tijd === "number"
    );
  });
}

export function isTestSessie(waarde: unknown): waarde is TestSessie {
  if (!isRecord(waarde)) return false;
  if (waarde.versie !== 1) return false;
  if (
    typeof waarde.id !== "string" ||
    typeof waarde.toolId !== "string" ||
    typeof waarde.naam !== "string" ||
    (waarde.status !== "actief" &&
      waarde.status !== "gesloten" &&
      waarde.status !== "onthuld") ||
    typeof waarde.gestartOp !== "string" ||
    !isRecord(waarde.antwoorden)
  ) {
    return false;
  }
  return Object.values(waarde.antwoorden).every(isTestSpelerStand);
}

/** Leest de teststand uit de sessie. Een kapotte waarde telt als geen test. */
export function leesTestSessie(
  sessie: { extra: Record<string, unknown> } | null | undefined,
): TestSessie | null {
  if (!sessie) return null;
  return isTestSessie(sessie.extra.test) ? sessie.extra.test : null;
}
