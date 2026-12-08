import { parseWidm, type WidmOpdracht, type WidmPakket } from "../widm";

/**
 * Elke import krijgt een eigen installatie-id. Een sessie verwijst daarnaar,
 * dus een nieuwe versie van hetzelfde pakket raakt een lopende avond nooit.
 */
export function maakInstallatieId(naam: string, uniek?: string): string {
  const slug = naam
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const rest =
    uniek ??
    (typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(16).slice(2, 10));
  return `${slug || "pakket"}-${rest}`;
}

export interface VerschilLijst {
  toegevoegd: string[];
  verwijderd: string[];
  gewijzigd: string[];
}

export interface CodeVerschil {
  toegevoegd: boolean;
  verwijderd: boolean;
  gewijzigd: boolean;
  bestanden: string[];
}

export interface PakketVerschillen {
  vanVersie: number;
  naarVersie: number;
  opdrachten: VerschilLijst;
  vragen: VerschilLijst;
  code: CodeVerschil;
  samenvatting: string[];
}

function opdrachtVingerafdruk(opdracht: WidmOpdracht): string {
  return JSON.stringify({
    intro: opdracht.intro ?? "",
    pot: opdracht.pot ?? null,
    tools: opdracht.tools.map((tool) => ({
      type: tool.type,
      waarden: tool.waarden,
      records: tool.records.map((record) => ({
        soort: record.soort,
        naam: record.naam,
        waarden: record.waarden,
      })),
    })),
  });
}

function vraagNamen(pakket: WidmPakket): string[] {
  const namen: string[] = [];
  for (const opdracht of pakket.opdrachten) {
    for (const tool of opdracht.tools) {
      if (tool.type !== "test") continue;
      for (const record of tool.records) namen.push(record.naam);
    }
  }
  return namen;
}

function vraagVingerafdrukken(pakket: WidmPakket): Map<string, string> {
  const kaart = new Map<string, string>();
  for (const opdracht of pakket.opdrachten) {
    for (const tool of opdracht.tools) {
      if (tool.type !== "test") continue;
      for (const record of tool.records) {
        kaart.set(record.naam, JSON.stringify(record.waarden));
      }
    }
  }
  return kaart;
}

function vergelijkLijsten(
  oud: Map<string, string>,
  nieuw: Map<string, string>,
): VerschilLijst {
  const toegevoegd: string[] = [];
  const verwijderd: string[] = [];
  const gewijzigd: string[] = [];

  for (const [naam, waarde] of nieuw) {
    if (!oud.has(naam)) toegevoegd.push(naam);
    else if (oud.get(naam) !== waarde) gewijzigd.push(naam);
  }
  for (const naam of oud.keys()) {
    if (!nieuw.has(naam)) verwijderd.push(naam);
  }
  return { toegevoegd, verwijderd, gewijzigd };
}

/**
 * Vergelijkt twee teksten van hetzelfde pakket. De uitkomst is bewust in
 * gewone taal: de maker ziet wat er in de nieuwe versie verandert, zonder
 * zelf twee bestanden naast elkaar te leggen.
 */
export function vergelijkPakketVersies(
  oudTekst: string,
  nieuwTekst: string,
  oudCode?: string,
  nieuwCode?: string,
): PakketVerschillen {
  const oud = parseWidm(oudTekst).pakket;
  const nieuw = parseWidm(nieuwTekst).pakket;

  const oudOpdrachten = new Map(
    oud.opdrachten.map((opdracht) => [opdracht.naam, opdrachtVingerafdruk(opdracht)]),
  );
  const nieuwOpdrachten = new Map(
    nieuw.opdrachten.map((opdracht) => [
      opdracht.naam,
      opdrachtVingerafdruk(opdracht),
    ]),
  );
  const opdrachten = vergelijkLijsten(oudOpdrachten, nieuwOpdrachten);

  const vragen = vergelijkLijsten(
    vraagVingerafdrukken(oud),
    vraagVingerafdrukken(nieuw),
  );

  const code: CodeVerschil = {
    toegevoegd: !oudCode && Boolean(nieuwCode),
    verwijderd: Boolean(oudCode) && !nieuwCode,
    gewijzigd: Boolean(oudCode && nieuwCode && oudCode !== nieuwCode),
    bestanden: nieuwCode || oudCode ? ["code/main.js"] : [],
  };

  const samenvatting: string[] = [];
  for (const naam of opdrachten.toegevoegd) {
    samenvatting.push(`Nieuwe opdracht: ${naam}.`);
  }
  for (const naam of opdrachten.verwijderd) {
    samenvatting.push(`Opdracht verdwenen: ${naam}.`);
  }
  for (const naam of opdrachten.gewijzigd) {
    samenvatting.push(`Opdracht gewijzigd: ${naam}.`);
  }
  for (const naam of vragen.toegevoegd) {
    samenvatting.push(`Nieuwe vraag: ${naam}.`);
  }
  for (const naam of vragen.verwijderd) {
    samenvatting.push(`Vraag verdwenen: ${naam}.`);
  }
  for (const naam of vragen.gewijzigd) {
    samenvatting.push(`Vraag gewijzigd: ${naam}.`);
  }
  if (code.toegevoegd) samenvatting.push("De pakketcode is nieuw.");
  if (code.verwijderd) samenvatting.push("De pakketcode is verdwenen.");
  if (code.gewijzigd) samenvatting.push("De pakketcode is gewijzigd.");

  return {
    vanVersie: oud.versie,
    naarVersie: nieuw.versie,
    opdrachten,
    vragen,
    code,
    samenvatting,
  };
}
