import { t } from "../../i18n";
import { normaliseer } from "../../widm/normaliseer";
import { duurNaarTekst, leesDuur } from "../../widm/waarde";
import {
  leesDocument,
  schrijfDocument,
  zoekSleutel,
  type DocumentRecord,
  type DocumentSectie,
  type DocumentUitvoerSectie,
  type FormaatDiagnose,
} from "../document";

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

export const BEKENDE_SLEUTELS = new Set(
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

export const ANTWOORD_SLEUTELS = new Set(
  ["vraag", "antwoord", "correct", "punten", "troef"].map(normaliseer),
);

export function leegResultaat(): WidmResultaatBestand {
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

export function leesGetal(waarde: string): number | null {
  if (!/^[+-]?\d+(?:[.,]\d+)?$/.test(waarde.trim())) return null;
  const getal = Number(waarde.trim().replace(",", "."));
  return Number.isFinite(getal) ? getal : null;
}

export function leesJaNee(waarde: string): boolean | null {
  const schoon = normaliseer(waarde);
  if (["ja", "waar", "aan", "true", "1"].includes(schoon)) return true;
  if (["nee", "onwaar", "uit", "false", "0"].includes(schoon)) return false;
  return null;
}

export function bewaarSectie(sectie: DocumentSectie): ResultaatExtraSectie {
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

export function leesAntwoord(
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
