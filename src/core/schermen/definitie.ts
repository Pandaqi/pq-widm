/**
 * Leest de schermen uit een pakket. Alles wat de parser al heeft gecontroleerd
 * wordt hier omgezet naar een showdefinitie met leesbare problemen. De show
 * zelf rekent alleen met deze definitie, nooit met de ruwe pakkettekst.
 */
import { normaliseer } from "../widm/normaliseer";
import type { WidmPakket, WidmRecord, WidmTool } from "../widm/types";
import {
  type SchermGeluid,
  type SchermOvergang,
  type SchermScène,
  type SchermSoort,
  type SchermenDefinitie,
} from "./types";

const SOORTEN: Record<string, SchermSoort> = {
  kleur: "kleur",
  tekst: "tekst",
  beeld: "beeld",
  timer: "timer",
  testuitslag: "testuitslag",
  executie: "executie",
  vrij: "vrij",
};

const OVERGANGEN: Record<string, SchermOvergang> = {
  hard: "hard",
  zacht: "zacht",
  zwart: "zwart",
};

const GELUIDEN: Record<string, SchermGeluid> = {
  spanning: "spanning",
  goed: "goed",
  fout: "fout",
  alarm: "alarm",
  gong: "gong",
  applaus: "applaus",
};

const STANDAARD_ZICHTBAAR = 8000;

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

function soortVan(waarde: unknown): SchermSoort {
  return SOORTEN[normaliseer(tekst(waarde))] ?? "tekst";
}

function overgangVan(
  waarde: unknown,
  standaard: SchermOvergang,
): SchermOvergang {
  const schoon = normaliseer(tekst(waarde));
  if (!schoon) return standaard;
  return OVERGANGEN[schoon] ?? standaard;
}

function geluidVan(waarde: unknown): SchermGeluid | undefined {
  if (waarde === undefined) return undefined;
  return GELUIDEN[normaliseer(tekst(waarde))];
}

function uniekeId(naam: string, gebruikt: Set<string>, nummer: number): string {
  const basis = normaliseer(naam) || `scherm-${nummer}`;
  let id = basis;
  let teller = 2;
  while (gebruikt.has(id)) {
    id = `${basis}-${teller}`;
    teller += 1;
  }
  gebruikt.add(id);
  return id;
}

function leesScène(
  record: WidmRecord,
  nummer: number,
  gebruikt: Set<string>,
  definitie: Pick<
    SchermenDefinitie,
    "tijdvertraging" | "tijdzichtbaar" | "overgang"
  >,
  problemen: string[],
): SchermScène {
  const naam = record.naam.trim() || `Scherm ${nummer}`;
  const soort = soortVan(record.waarden.soort);
  const beeld = tekst(record.waarden.beeld);
  const alt = tekst(record.waarden.alt);
  const scène: SchermScène = {
    id: uniekeId(naam, gebruikt, nummer),
    naam,
    soort,
    boodschap: tekst(record.waarden.boodschap),
    ...(tekst(record.waarden.kleur)
      ? { kleur: tekst(record.waarden.kleur) }
      : {}),
    ...(beeld ? { beeld } : {}),
    ...(alt ? { alt } : {}),
    ...(geluidVan(record.waarden.geluid)
      ? { geluid: geluidVan(record.waarden.geluid)! }
      : {}),
    tijdvertraging: getal(record.waarden.tijdvertraging, definitie.tijdvertraging),
    tijdzichtbaar: getal(record.waarden.tijdzichtbaar, definitie.tijdzichtbaar),
    overgang: overgangVan(record.waarden.overgang, definitie.overgang),
    ...(tekst(record.waarden.notitie)
      ? { notitie: tekst(record.waarden.notitie) }
      : {}),
    inShow: false,
  };

  if (scène.soort === "beeld" && !scène.beeld) {
    problemen.push(`Scène "${naam}" is een Beeld zonder Beeld.`);
  }
  if (scène.soort === "beeld" && scène.beeld && !scène.alt) {
    problemen.push(
      `Scène "${naam}" heeft een Beeld zonder Alt. Vul een korte beschrijving in.`,
    );
  }

  return scène;
}

/** Vindt een scène op naam of id, zonder verschil in spaties of streepjes. */
export function vindScène(
  definitie: SchermenDefinitie,
  verwijzing: string,
): SchermScène | undefined {
  const doel = normaliseer(verwijzing);
  if (!doel) return undefined;
  return definitie.scenes.find(
    (scène) =>
      normaliseer(scène.naam) === doel || normaliseer(scène.id) === doel,
  );
}

export function schermenDefinitieVanTool(tool: WidmTool): SchermenDefinitie {
  const problemen: string[] = [];
  const basis: Pick<
    SchermenDefinitie,
    "tijdvertraging" | "tijdzichtbaar" | "overgang"
  > = {
    tijdvertraging: getal(tool.waarden.tijdvertraging, 0),
    tijdzichtbaar: getal(tool.waarden.tijdzichtbaar, STANDAARD_ZICHTBAAR),
    overgang: overgangVan(tool.waarden.overgang, "zacht"),
  };

  const gebruikt = new Set<string>();
  const scenes: SchermScène[] = [];
  for (const record of tool.records) {
    if (record.soort !== "scherm") continue;
    scenes.push(
      leesScène(record, scenes.length + 1, gebruikt, basis, problemen),
    );
  }

  const gevraagd = lijst(tool.waarden.volgorde);
  let volgorde: string[];
  if (gevraagd.length === 0) {
    volgorde = scenes.map((scène) => scène.id);
  } else {
    const perNaam = new Map(
      scenes.map((scène) => [normaliseer(scène.naam), scène.id]),
    );
    volgorde = [];
    for (const naam of gevraagd) {
      const id = perNaam.get(normaliseer(naam));
      if (!id) {
        problemen.push(
          `Scène "${naam}" staat in Volgorde maar bestaat niet in dit pakket.`,
        );
        continue;
      }
      if (!volgorde.includes(id)) volgorde.push(id);
    }
  }

  for (const scène of scenes) scène.inShow = volgorde.includes(scène.id);

  if (scenes.length === 0) {
    problemen.push(
      "Deze schermen hebben nog geen scènes. Voeg een Scherm toe, bijvoorbeeld #### welkom.",
    );
  }
  if (gevraagd.length > 0 && volgorde.length === 0 && scenes.length > 0) {
    problemen.push(
      "Geen enkele scène uit Volgorde bestaat. De show kan niet starten.",
    );
  }

  return {
    toolId: tool.id,
    toolNaam: tool.naam || "Schermen",
    naam: tekst(tool.waarden.naam) || tool.naam || "Schermen",
    scenes,
    volgorde,
    automatisch: jaNee(tool.waarden.automatisch, false),
    loop: jaNee(tool.waarden.loop, false),
    automatischDoor: jaNee(tool.waarden.automatischdoor, false),
    ...basis,
    thema: tekst(tool.waarden.thema),
    problemen,
  };
}

/** Alle schermen in een pakket, in de volgorde van het bestand. */
export function schermenUitPakket(pakket: WidmPakket): SchermenDefinitie[] {
  const schermen: SchermenDefinitie[] = [];
  for (const opdracht of pakket.opdrachten) {
    for (const tool of opdracht.tools) {
      if (tool.type === "schermen") {
        schermen.push(schermenDefinitieVanTool(tool));
      }
    }
  }
  return schermen;
}

export function vindSchermen(
  pakket: WidmPakket,
  toolId: string,
): SchermenDefinitie | undefined {
  return schermenUitPakket(pakket).find(
    (schermen) => schermen.toolId === toolId,
  );
}
