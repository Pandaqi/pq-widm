import { parseWidm, type WidmOpties, type WidmPakket } from "../widm";

/**
 * De kaart van een pakket in de galerij. Hij komt uit de tekst zelf, zodat een
 * import en een meegeleverd pakket dezelfde vorm hebben.
 */
export interface PakketKaart {
  id: string;
  naam: string;
  versie: number;
  bijgewerkt?: string;
  beschrijving?: string;
  /** Duur in milliseconden. */
  duur?: number;
  spelers: number;
  opdrachten: number;
  thema: string;
  tools: string[];
  toolNamen: string[];
  tags: string[];
  licentie?: string;
  heeftCode: boolean;
  codeBestanden: string[];
  bron: "meegeleverd" | "import";
  /** Varianten met dezelfde groep horen bij elkaar. */
  groep?: string;
}

export interface PakketKaartOpties {
  id: string;
  heeftCode?: boolean;
  codeBestanden?: string[];
  tags?: string[];
  licentie?: string;
  bron?: "meegeleverd" | "import";
  groep?: string;
  /** Schema's van pakketcode, zodat eigen tools geen waarschuwing geven. */
  widmOpties?: WidmOpties;
}

function uniek(lijst: readonly string[]): string[] {
  return [...new Set(lijst.map((item) => item.trim()).filter(Boolean))];
}

function legeKaart(id: string, opties: PakketKaartOpties): PakketKaart {
  return {
    id,
    naam: id,
    versie: 1,
    spelers: 0,
    opdrachten: 0,
    thema: "basis",
    tools: [],
    toolNamen: [],
    tags: uniek(opties.tags ?? []),
    heeftCode: opties.heeftCode ?? false,
    codeBestanden: uniek(opties.codeBestanden ?? []),
    bron: opties.bron ?? "import",
    ...(opties.licentie ? { licentie: opties.licentie } : {}),
    ...(opties.groep ? { groep: opties.groep } : {}),
  };
}

/**
 * Leest de galerijkaart uit een `.widm`. Een kapotte tekst levert een kaart
 * met alleen de id, zodat de galerij nooit op een import stukloopt.
 */
export function pakketKaart(
  tekst: string,
  opties: PakketKaartOpties,
): PakketKaart {
  let pakket: WidmPakket;
  try {
    pakket = parseWidm(tekst, opties.widmOpties).pakket;
  } catch {
    return legeKaart(opties.id, opties);
  }

  const tools: string[] = [];
  const toolNamen: string[] = [];
  for (const opdracht of pakket.opdrachten) {
    for (const tool of opdracht.tools) {
      tools.push(tool.type);
      toolNamen.push(tool.typeNaam);
    }
  }

  return {
    id: opties.id,
    naam: pakket.naam.trim() || opties.id,
    versie: pakket.versie,
    ...(pakket.bijgewerkt ? { bijgewerkt: pakket.bijgewerkt } : {}),
    ...(pakket.beschrijving ? { beschrijving: pakket.beschrijving } : {}),
    ...(pakket.duur !== undefined ? { duur: pakket.duur } : {}),
    spelers: pakket.spelers.length,
    opdrachten: pakket.opdrachten.length,
    thema: pakket.thema || "basis",
    tools: uniek(tools),
    toolNamen: uniek(toolNamen),
    tags: uniek(opties.tags ?? []),
    ...(opties.licentie ? { licentie: opties.licentie } : {}),
    heeftCode: opties.heeftCode ?? false,
    codeBestanden: uniek(opties.codeBestanden ?? []),
    bron: opties.bron ?? "import",
    ...(opties.groep ? { groep: opties.groep } : {}),
  };
}

export interface PakketStatus {
  nieuw: boolean;
  bijgewerkt: boolean;
}

const NIEUW_DAGEN = 30;

/**
 * De badges van de galerij. Een versie boven 1 is een update. Een pakket
 * zonder datum of met een datum van de laatste 30 dagen is nieuw.
 */
export function pakketStatus(
  kaart: Pick<PakketKaart, "versie" | "bijgewerkt">,
  nu = new Date().toISOString(),
): PakketStatus {
  const bijgewerkt = kaart.versie > 1;
  if (!kaart.bijgewerkt) return { nieuw: true, bijgewerkt };
  const datum = Date.parse(kaart.bijgewerkt);
  if (Number.isNaN(datum)) return { nieuw: true, bijgewerkt };
  const dagen = (Date.parse(nu) - datum) / (1000 * 60 * 60 * 24);
  return { nieuw: dagen <= NIEUW_DAGEN, bijgewerkt };
}
