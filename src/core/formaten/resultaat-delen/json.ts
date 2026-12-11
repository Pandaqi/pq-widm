import { t } from "../../i18n";
import { leegResultaat } from "./model";
import type { ResultaatAntwoord, ResultaatBestandResultaat, WidmResultaatBestand } from "./model";
import type { FormaatDiagnose } from "../document";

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
    "Eén resultaat van één speler voor één tool. De tekstvorm blijft de bron. Deze JSON is een export daarvan.",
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

