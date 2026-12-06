import { t } from "../i18n";
import { normaliseer } from "../widm/normaliseer";
import { duurNaarTekst, leesDuur } from "../widm/waarde";
import {
  leesDocument,
  schrijfDocument,
  zoekSleutel,
  type DocumentRecord,
  type DocumentSectie,
  type DocumentUitvoerSectie,
  type FormaatDiagnose,
} from "./document";

/**
 * Het resultaatformaat. De tekstvorm is de bron: één speler levert één
 * resultaat in voor één tool. Dezelfde gegevens zijn als JSON te exporteren
 * en te importeren; die JSON is een afgeleide export, geen tweede waarheid.
 */

export interface ResultaatAntwoord {
  /** De kop van het antwoordrecord, bijvoorbeeld `Vraag 1`. */
  nummer: string;
  vraag?: string;
  antwoord?: string;
  correct?: boolean;
  punten?: number;
  troef?: string;
  extra: Record<string, string>;
}

export interface ResultaatExtraSectie {
  titel: string;
  sleutels: Array<[string, string]>;
  records: Array<{ titel: string; sleutels: Array<[string, string]> }>;
}

export interface WidmResultaatBestand {
  versie: number;
  sessieId: string;
  pakketNaam?: string;
  speler: string;
  tool: string;
  onderdeel?: string;
  ingediend?: string;
  /** Tijd in milliseconden. */
  tijd?: number;
  score?: number;
  pot?: number;
  antwoorden: ResultaatAntwoord[];
  extra: Record<string, string>;
  extraSecties: ResultaatExtraSectie[];
}

export interface ResultaatBestandResultaat {
  resultaat: WidmResultaatBestand;
  diagnoses: FormaatDiagnose[];
}

const BEKENDE_SLEUTELS = new Set(
  [
    "versie",
    "sessie",
    "pakket",
    "speler",
    "tool",
    "onderdeel",
    "ingediend",
    "tijd",
    "score",
    "pot",
  ].map(normaliseer),
);

const ANTWOORD_SLEUTELS = new Set(
  ["vraag", "antwoord", "correct", "punten", "troef"].map(normaliseer),
);

function leegResultaat(): WidmResultaatBestand {
  return {
    versie: 1,
    sessieId: "",
    speler: "",
    tool: "",
    antwoorden: [],
    extra: {},
    extraSecties: [],
  };
}

function leesGetal(waarde: string): number | null {
  if (!/^[+-]?\d+(?:[.,]\d+)?$/.test(waarde.trim())) return null;
  const getal = Number(waarde.trim().replace(",", "."));
  return Number.isFinite(getal) ? getal : null;
}

function leesJaNee(waarde: string): boolean | null {
  const schoon = normaliseer(waarde);
  if (["ja", "waar", "aan", "true", "1"].includes(schoon)) return true;
  if (["nee", "onwaar", "uit", "false", "0"].includes(schoon)) return false;
  return null;
}

function bewaarSectie(sectie: DocumentSectie): ResultaatExtraSectie {
  return {
    titel: sectie.titel,
    sleutels: sectie.sleutels.map(({ sleutel, waarde }) => [sleutel, waarde]),
    records: sectie.records.map((record) => ({
      titel: record.titel,
      sleutels: record.sleutels.map(({ sleutel, waarde }) => [
        sleutel,
        waarde,
      ]),
    })),
  };
}

function leesAntwoord(
  record: DocumentRecord,
  meld: (regel: number, code: string, bericht: string) => void,
): ResultaatAntwoord {
  const antwoord: ResultaatAntwoord = {
    nummer: record.titel,
    extra: {},
  };

  for (const { sleutel, waarde, regel } of record.sleutels) {
    const sleutelNaam = normaliseer(sleutel);
    if (!ANTWOORD_SLEUTELS.has(sleutelNaam)) {
      antwoord.extra[sleutel] = waarde;
      continue;
    }
    if (sleutelNaam === "vraag") {
      antwoord.vraag = waarde;
      continue;
    }
    if (sleutelNaam === "antwoord") {
      antwoord.antwoord = waarde;
      continue;
    }
    if (sleutelNaam === "troef") {
      antwoord.troef = waarde;
      continue;
    }
    if (sleutelNaam === "correct") {
      const juist = leesJaNee(waarde);
      if (juist === null) {
        meld(regel, "RESULTAAT_JA_NEE", t("resultaat.ongeldigJaNee", {
          veld: "Correct",
        }));
        continue;
      }
      antwoord.correct = juist;
      continue;
    }
    const punten = leesGetal(waarde);
    if (punten === null) {
      meld(regel, "RESULTAAT_GETAL", t("resultaat.ongeldigGetal", {
        veld: "Punten",
      }));
      continue;
    }
    antwoord.punten = punten;
  }

  return antwoord;
}

/** Leest een `.widm-resultaat`-tekstbestand. Gooit nooit. */
export function parseResultaatBestand(tekst: string): ResultaatBestandResultaat {
  const document = leesDocument(tekst);
  const diagnoses = [...document.diagnoses];
  const resultaat = leegResultaat();
  const meld = (regel: number, code: string, bericht: string): void => {
    diagnoses.push({ ernst: "fout", regel: Math.max(1, regel), code, bericht });
  };

  const secties = document.secties.filter(
    (sectie) => normaliseer(sectie.titel) === normaliseer("Resultaat"),
  );
  const antwoordSecties = document.secties.filter(
    (sectie) => normaliseer(sectie.titel) === normaliseer("Antwoorden"),
  );

  if (secties.length > 1) {
    diagnoses.push({
      ernst: "waarschuwing",
      regel: secties[1]?.regel ?? 1,
      code: "RESULTAAT_DUBBELE_SECTIE",
      bericht: t("resultaat.dubbeleSectie"),
    });
  }

  const sectie = secties[0];
  if (!sectie) {
    meld(1, "RESULTAAT_GEEN_RESULTAAT", t("resultaat.geenResultaat"));
  } else {
    for (const { sleutel, waarde, regel } of sectie.sleutels) {
      const sleutelNaam = normaliseer(sleutel);
      if (!BEKENDE_SLEUTELS.has(sleutelNaam)) {
        resultaat.extra[sleutel] = waarde;
        continue;
      }
      switch (sleutelNaam) {
        case "versie": {
          const versie = leesGetal(waarde);
          if (versie === null || !Number.isInteger(versie) || versie < 1) {
            meld(regel, "RESULTAAT_VERSIE", t("resultaat.ongeldigeVersie"));
            break;
          }
          resultaat.versie = versie;
          if (versie > 1) {
            diagnoses.push({
              ernst: "waarschuwing",
              regel,
              code: "RESULTAAT_TOEKOMSTIGE_VERSIE",
              bericht: t("resultaat.versie", { versie }),
            });
          }
          break;
        }
        case "sessie":
          resultaat.sessieId = waarde.trim();
          break;
        case "pakket":
          resultaat.pakketNaam = waarde.trim() || undefined;
          break;
        case "speler":
          resultaat.speler = waarde.trim();
          break;
        case "tool":
          resultaat.tool = waarde.trim();
          break;
        case "onderdeel":
          resultaat.onderdeel = waarde.trim() || undefined;
          break;
        case "ingediend":
          resultaat.ingediend = waarde.trim() || undefined;
          break;
        case "tijd": {
          const tijd = leesDuur(waarde);
          if (tijd === null) {
            meld(regel, "RESULTAAT_DUUR", t("resultaat.ongeldigeDuur", {
              veld: "Tijd",
            }));
            break;
          }
          resultaat.tijd = tijd;
          break;
        }
        		case "score":
		case "pot": {
		  const getal = leesGetal(waarde);
		  if (getal === null) {
			meld(regel, "RESULTAAT_GETAL", t("resultaat.ongeldigGetal", {
			  veld: sleutel,
			}));
			break;
		  }
		  if (sleutelNaam === "score") resultaat.score = getal;
		  else resultaat.pot = getal;
		  break;
		}
      }
    }

    if (!resultaat.sessieId) {
      meld(
        zoekSleutel(sectie.sleutels, "Sessie")?.regel ?? sectie.regel,
        "RESULTAAT_SESSIE",
        t("resultaat.verplicht", { veld: "Sessie" }),
      );
    }
    if (!resultaat.speler) {
      meld(
        zoekSleutel(sectie.sleutels, "Speler")?.regel ?? sectie.regel,
        "RESULTAAT_SPELER",
        t("resultaat.verplicht", { veld: "Speler" }),
      );
    }
    if (!resultaat.tool) {
      meld(
        zoekSleutel(sectie.sleutels, "Tool")?.regel ?? sectie.regel,
        "RESULTAAT_TOOL",
        t("resultaat.verplicht", { veld: "Tool" }),
      );
    }
  }

  for (const antwoordSectie of antwoordSecties) {
    for (const record of antwoordSectie.records) {
      resultaat.antwoorden.push(leesAntwoord(record, meld));
    }
  }

  for (const andere of document.secties) {
    if (andere === sectie || antwoordSecties.includes(andere)) continue;
    resultaat.extraSecties.push(bewaarSectie(andere));
  }

  return { resultaat, diagnoses };
}

/** Schrijft een canoniek `.widm-resultaat`. */
export function serialiseerResultaatBestand(
  resultaat: WidmResultaatBestand,
): string {
  const sleutels: Array<readonly [string, string]> = [
    ["Versie", String(resultaat.versie)],
    ["Sessie", resultaat.sessieId],
  ];
  if (resultaat.pakketNaam) sleutels.push(["Pakket", resultaat.pakketNaam]);
  sleutels.push(
    ["Speler", resultaat.speler],
    ["Tool", resultaat.tool],
  );
  if (resultaat.onderdeel) sleutels.push(["Onderdeel", resultaat.onderdeel]);
  if (resultaat.ingediend) sleutels.push(["Ingediend", resultaat.ingediend]);
  if (resultaat.tijd !== undefined) {
    sleutels.push(["Tijd", duurNaarTekst(resultaat.tijd)]);
  }
  if (resultaat.score !== undefined) {
    sleutels.push(["Score", String(resultaat.score)]);
  }
  if (resultaat.pot !== undefined) {
    sleutels.push(["Pot", String(resultaat.pot)]);
  }
  for (const [sleutel, waarde] of Object.entries(resultaat.extra)) {
    sleutels.push([sleutel, waarde]);
  }

  const secties: DocumentUitvoerSectie[] = [
    { titel: "Resultaat", sleutels },
  ];

  if (resultaat.antwoorden.length > 0) {
    secties.push({
      titel: "Antwoorden",
      records: resultaat.antwoorden.map((antwoord) => {
        const antwoordSleutels: Array<readonly [string, string]> = [];
        if (antwoord.vraag !== undefined) {
          antwoordSleutels.push(["Vraag", antwoord.vraag]);
        }
        if (antwoord.antwoord !== undefined) {
          antwoordSleutels.push(["Antwoord", antwoord.antwoord]);
        }
        if (antwoord.correct !== undefined) {
          antwoordSleutels.push(["Correct", antwoord.correct ? "Ja" : "Nee"]);
        }
        if (antwoord.punten !== undefined) {
          antwoordSleutels.push(["Punten", String(antwoord.punten)]);
        }
        if (antwoord.troef !== undefined) {
          antwoordSleutels.push(["Troef", antwoord.troef]);
        }
        for (const [sleutel, waarde] of Object.entries(antwoord.extra)) {
          antwoordSleutels.push([sleutel, waarde]);
        }
        return { titel: antwoord.nummer, sleutels: antwoordSleutels };
      }),
    });
  }

  for (const extra of resultaat.extraSecties) {
    secties.push({
      titel: extra.titel,
      sleutels: extra.sleutels,
      records: extra.records,
    });
  }

  return schrijfDocument(secties);
}

export interface ResultaatJson {
  formaat: "widm-resultaat";
  versie: number;
  sessie: string;
  pakket?: string;
  speler: string;
  tool: string;
  onderdeel?: string;
  ingediend?: string;
  tijd?: number;
  score?: number;
  pot?: number;
  antwoorden: Array<{
    nummer: string;
    vraag?: string;
    antwoord?: string;
    correct?: boolean;
    punten?: number;
    troef?: string;
    extra?: Record<string, string>;
  }>;
  extra?: Record<string, string>;
}

export const RESULTAAT_JSON_VERSIE = 1;

export const RESULTAAT_JSON_SCHEMA = {
  $schema: "https://json-schema.org/draft/2020-12/schema",
  $id: "https://pq-widm.example/schema/widm-resultaat-v1.json",
  title: "PQ WIDM-resultaat",
  description:
    "Eén resultaat van één speler voor één tool. De tekstvorm blijft de bron; deze JSON is een export daarvan.",
  type: "object",
  required: ["formaat", "versie", "sessie", "speler", "tool", "antwoorden"],
  properties: {
    formaat: { const: "widm-resultaat" },
    versie: { type: "integer", minimum: 1 },
    sessie: { type: "string", minLength: 1 },
    pakket: { type: "string" },
    speler: { type: "string", minLength: 1 },
    tool: { type: "string", minLength: 1 },
    onderdeel: { type: "string" },
    ingediend: { type: "string" },
    tijd: { type: "number", minimum: 0 },
    score: { type: "number" },
    pot: { type: "number" },
    antwoorden: {
      type: "array",
      items: {
        type: "object",
        required: ["nummer"],
        properties: {
          nummer: { type: "string", minLength: 1 },
          vraag: { type: "string" },
          antwoord: { type: "string" },
          correct: { type: "boolean" },
          punten: { type: "number" },
          troef: { type: "string" },
          extra: { type: "object" },
        },
        additionalProperties: true,
      },
    },
    extra: { type: "object" },
  },
  additionalProperties: true,
} as const;

/** De canonieke JSON-export van een resultaat. */
export function naarResultaatJson(
  resultaat: WidmResultaatBestand,
): ResultaatJson {
  const json: ResultaatJson = {
    formaat: "widm-resultaat",
    versie: resultaat.versie,
    sessie: resultaat.sessieId,
    speler: resultaat.speler,
    tool: resultaat.tool,
    antwoorden: resultaat.antwoorden.map((antwoord) => {
      const item: ResultaatJson["antwoorden"][number] = {
        nummer: antwoord.nummer,
      };
      if (antwoord.vraag !== undefined) item.vraag = antwoord.vraag;
      if (antwoord.antwoord !== undefined) item.antwoord = antwoord.antwoord;
      if (antwoord.correct !== undefined) item.correct = antwoord.correct;
      if (antwoord.punten !== undefined) item.punten = antwoord.punten;
      if (antwoord.troef !== undefined) item.troef = antwoord.troef;
      if (Object.keys(antwoord.extra).length > 0) {
        item.extra = antwoord.extra;
      }
      return item;
    }),
  };
  if (resultaat.pakketNaam) json.pakket = resultaat.pakketNaam;
  if (resultaat.onderdeel) json.onderdeel = resultaat.onderdeel;
  if (resultaat.ingediend) json.ingediend = resultaat.ingediend;
  if (resultaat.tijd !== undefined) json.tijd = resultaat.tijd;
  if (resultaat.score !== undefined) json.score = resultaat.score;
  if (resultaat.pot !== undefined) json.pot = resultaat.pot;
  if (Object.keys(resultaat.extra).length > 0) json.extra = resultaat.extra;
  return json;
}

export function resultaatNaarJson(
  resultaat: WidmResultaatBestand,
  pretty = true,
): string {
  return `${JSON.stringify(naarResultaatJson(resultaat), null, pretty ? 2 : 0)}\n`;
}

function leesTekst(waarde: unknown): string | undefined {
  return typeof waarde === "string" ? waarde : undefined;
}

function leesGetalWaarde(waarde: unknown): number | undefined {
  return typeof waarde === "number" && Number.isFinite(waarde)
    ? waarde
    : undefined;
}

/** Leest een resultaat uit een al geparseerde JSON-waarde. Gooit nooit. */
export function resultaatVanJsonWaarde(
  waarde: unknown,
): ResultaatBestandResultaat {
  const diagnoses: FormaatDiagnose[] = [];
  const resultaat = leegResultaat();
  const meld = (code: string, bericht: string): void => {
    diagnoses.push({ ernst: "fout", regel: 1, code, bericht });
  };

  if (!waarde || typeof waarde !== "object" || Array.isArray(waarde)) {
    meld("RESULTAAT_JSON_GEEN", t("resultaat.jsonGeenResultaat"));
    return { resultaat, diagnoses };
  }

  const object = waarde as Record<string, unknown>;
  if (object.formaat !== "widm-resultaat") {
    meld("RESULTAAT_JSON_GEEN", t("resultaat.jsonGeenResultaat"));
    return { resultaat, diagnoses };
  }

  const versie = leesGetalWaarde(object.versie);
  if (versie === undefined || !Number.isInteger(versie) || versie < 1) {
    meld("RESULTAAT_JSON_VERSIE", t("resultaat.ongeldigeVersie"));
  } else {
    resultaat.versie = versie;
    if (versie > RESULTAAT_JSON_VERSIE) {
      diagnoses.push({
        ernst: "waarschuwing",
        regel: 1,
        code: "RESULTAAT_JSON_TOEKOMSTIGE_VERSIE",
        bericht: t("resultaat.jsonVersie", { versie }),
      });
    }
  }

  const sessie = leesTekst(object.sessie)?.trim() ?? "";
  const speler = leesTekst(object.speler)?.trim() ?? "";
  const tool = leesTekst(object.tool)?.trim() ?? "";
  resultaat.sessieId = sessie;
  resultaat.speler = speler;
  resultaat.tool = tool;
  if (!sessie) meld("RESULTAAT_SESSIE", t("resultaat.verplicht", { veld: "Sessie" }));
  if (!speler) meld("RESULTAAT_SPELER", t("resultaat.verplicht", { veld: "Speler" }));
  if (!tool) meld("RESULTAAT_TOOL", t("resultaat.verplicht", { veld: "Tool" }));

  resultaat.pakketNaam = leesTekst(object.pakket)?.trim() || undefined;
  resultaat.onderdeel = leesTekst(object.onderdeel)?.trim() || undefined;
  resultaat.ingediend = leesTekst(object.ingediend)?.trim() || undefined;
  resultaat.tijd = leesGetalWaarde(object.tijd);
  resultaat.score = leesGetalWaarde(object.score);
  resultaat.pot = leesGetalWaarde(object.pot);

  const antwoorden = object.antwoorden;
  if (antwoorden !== undefined && !Array.isArray(antwoorden)) {
    meld("RESULTAAT_JSON_ANTWOORDEN", t("resultaat.jsonAntwoorden"));
  } else if (Array.isArray(antwoorden)) {
    for (const [index, item] of antwoorden.entries()) {
      if (!item || typeof item !== "object" || Array.isArray(item)) {
        meld("RESULTAAT_JSON_ANTWOORD", t("resultaat.jsonAntwoord"));
        continue;
      }
      const rij = item as Record<string, unknown>;
      const nummer = leesTekst(rij.nummer)?.trim() || `Vraag ${index + 1}`;
      const antwoord: ResultaatAntwoord = { nummer, extra: {} };
      antwoord.vraag = leesTekst(rij.vraag);
      antwoord.antwoord = leesTekst(rij.antwoord);
      if (typeof rij.correct === "boolean") antwoord.correct = rij.correct;
      antwoord.punten = leesGetalWaarde(rij.punten);
      antwoord.troef = leesTekst(rij.troef);
      if (rij.extra && typeof rij.extra === "object" && !Array.isArray(rij.extra)) {
        for (const [sleutel, waarde] of Object.entries(
          rij.extra as Record<string, unknown>,
        )) {
          if (typeof waarde === "string") antwoord.extra[sleutel] = waarde;
        }
      }
      resultaat.antwoorden.push(antwoord);
    }
  }

  if (object.extra && typeof object.extra === "object" && !Array.isArray(object.extra)) {
    for (const [sleutel, waarde] of Object.entries(
      object.extra as Record<string, unknown>,
    )) {
      if (typeof waarde === "string") resultaat.extra[sleutel] = waarde;
    }
  }

  return { resultaat, diagnoses };
}

/** Leest een JSON-export. Een onbekende versie waarschuwt maar blijft leesbaar. */
export function resultaatVanJson(tekst: string): ResultaatBestandResultaat {
  let waarde: unknown;
  try {
    waarde = JSON.parse(tekst);
  } catch {
    return {
      resultaat: leegResultaat(),
      diagnoses: [
        {
          ernst: "fout",
          regel: 1,
          code: "RESULTAAT_JSON",
          bericht: t("resultaat.jsonOngeldig"),
        },
      ],
    };
  }
  return resultaatVanJsonWaarde(waarde);
}

export interface SamenvoegbareSessie {
  id: string;
  spelers: ReadonlyArray<{ naam: string }>;
  resultaten: WidmResultaatBestand[];
}

export type SamenvoegUitkomst<T extends SamenvoegbareSessie> =
  | { ok: true; sessie: T; toegevoegd: boolean }
  | { ok: false; code: SamenvoegCode; bericht: string };

export type SamenvoegCode =
  | "VERKEERDE_SESSIE"
  | "SPELER_NIET_GEVONDEN"
  | "DUBBEL_RESULTAAT";

export interface SamenvoegOpties {
  /** Overschrijf een bestaand resultaat bewust; standaard nooit. */
  vervang?: boolean;
}

/**
 * Voegt één resultaat toe aan een hostsessie. De hostsessie en het pakket
 * worden niet aangepast; de functie geeft een kopie terug. Onbekende spelers
 * en dubbele inzendingen hebben een expliciete uitkomst.
 */
export function voegResultaatToe<T extends SamenvoegbareSessie>(
  sessie: T,
  resultaat: WidmResultaatBestand,
  opties: SamenvoegOpties = {},
): SamenvoegUitkomst<T> {
  if (resultaat.sessieId !== sessie.id) {
    return {
      ok: false,
      code: "VERKEERDE_SESSIE",
      bericht: t("resultaat.merge.verkeerdeSessie"),
    };
  }

  const speler = sessie.spelers.find(
    (item) => normaliseer(item.naam) === normaliseer(resultaat.speler),
  );
  if (!speler) {
    return {
      ok: false,
      code: "SPELER_NIET_GEVONDEN",
      bericht: t("resultaat.merge.spelerNietGevonden", {
        naam: resultaat.speler,
      }),
    };
  }

  const kopie: WidmResultaatBestand = {
    ...resultaat,
    speler: speler.naam,
    antwoorden: resultaat.antwoorden.map((antwoord) => ({
      ...antwoord,
      extra: { ...antwoord.extra },
    })),
    extra: { ...resultaat.extra },
    extraSecties: resultaat.extraSecties.map((sectie) => ({
      ...sectie,
      sleutels: sectie.sleutels.map(([sleutel, waarde]) => [sleutel, waarde]),
      records: sectie.records.map((record) => ({
        ...record,
        sleutels: record.sleutels.map(([sleutel, waarde]) => [sleutel, waarde]),
      })),
    })),
  };

  const bestaand = sessie.resultaten.findIndex(
    (item) =>
      normaliseer(item.speler) === normaliseer(kopie.speler) &&
      normaliseer(item.tool) === normaliseer(kopie.tool) &&
      normaliseer(item.onderdeel ?? "") === normaliseer(kopie.onderdeel ?? ""),
  );

  if (bestaand >= 0 && !opties.vervang) {
    return {
      ok: false,
      code: "DUBBEL_RESULTAAT",
      bericht: t("resultaat.merge.dubbel", {
        naam: speler.naam,
        tool: kopie.tool,
      }),
    };
  }

  const resultaten = [...sessie.resultaten];
  if (bestaand >= 0) resultaten[bestaand] = kopie;
  else resultaten.push(kopie);

  return {
    ok: true,
    sessie: { ...sessie, resultaten },
    toegevoegd: bestaand < 0,
  };
}
