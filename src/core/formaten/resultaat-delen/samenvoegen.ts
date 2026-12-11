import { t } from "../../i18n";
import { normaliseer } from "../../widm/normaliseer";
import type { WidmResultaatBestand } from "./model";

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
