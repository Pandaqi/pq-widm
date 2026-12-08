import { t } from "../i18n";
import { isKamerId } from "../verbinding/protocol";
import { normaliseer } from "../widm/normaliseer";
import {
  naarResultaatJson,
  resultaatVanJsonWaarde,
  type WidmResultaatBestand,
} from "./resultaat";
import type { FormaatDiagnose } from "./document";

/**
 * Het sessieformaat. Een `.widm-sessie` is één JSON-bestand met alles wat de
 * spelleider nodig heeft om een avond te hervatten: een kopie van de
 * pakkettekst, de spelers, de mol, het thema, de resultaten en het logboek.
 * Thema-assets en pakketcode zitten er bewust niet in.
 */

export type SessieStatus =
  | "nieuw"
  | "lobby"
  | "actief"
  | "gepauzeerd"
  | "afgerond"
  | "gearchiveerd";

export const SESSIE_STATUSSEN: readonly SessieStatus[] = [
  "nieuw",
  "lobby",
  "actief",
  "gepauzeerd",
  "afgerond",
  "gearchiveerd",
];

export const SESSIE_VERSIE = 1;

export interface SessieSpeler {
  naam: string;
  kleur?: string;
  team?: string;
  code?: string;
}

export interface SessiePakket {
  naam: string;
  /** De volledige pakkettekst; de sessie is niet afhankelijk van het bestand. */
  tekst: string;
  installatieId?: string;
  codeHash?: string;
  thema: string;
}

export interface SessieLogregel {
  tijd: string;
  regel: string;
}

export interface WidmSessieBestand {
  formaat: "widm-sessie";
  versie: number;
  id: string;
  naam: string;
  status: SessieStatus;
  aangemaakt: string;
  bijgewerkt: string;
  appVersie: string;
  pakket: SessiePakket;
  spelers: SessieSpeler[];
  mol?: string;
  thema: string;
  pot: number;
  /** Herbruikbare kamercode voor de lobby. Geen geheim en geen wachtwoord. */
  kamer?: string;
  resultaten: WidmResultaatBestand[];
  log: SessieLogregel[];
  /** Onbekende velden uit een nieuwer bestand; blijven bewaard bij export. */
  extra: Record<string, unknown>;
}

export interface SessieBestandResultaat {
  sessie: WidmSessieBestand;
  diagnoses: FormaatDiagnose[];
}

export interface SessieInvoer {
  id: string;
  naam: string;
  pakketNaam: string;
  pakketTekst: string;
  spelers: readonly string[];
  mol?: string;
  thema?: string;
  installatieId?: string;
  codeHash?: string;
  kamer?: string;
  nu?: string;
}

export function maakSessieBestand(invoer: SessieInvoer): WidmSessieBestand {
  const nu = invoer.nu ?? new Date().toISOString();
  return {
    formaat: "widm-sessie",
    versie: SESSIE_VERSIE,
    id: invoer.id,
    naam: invoer.naam,
    status: "nieuw",
    aangemaakt: nu,
    bijgewerkt: nu,
    appVersie: "0.1.0",
    pakket: {
      naam: invoer.pakketNaam,
      tekst: invoer.pakketTekst,
      thema: invoer.thema ?? "basis",
      ...(invoer.installatieId
        ? { installatieId: invoer.installatieId }
        : {}),
      ...(invoer.codeHash ? { codeHash: invoer.codeHash } : {}),
    },
    spelers: invoer.spelers.map((naam) => ({ naam })),
    ...(invoer.mol ? { mol: invoer.mol } : {}),
    thema: invoer.thema ?? "basis",
    ...(invoer.kamer ? { kamer: invoer.kamer } : {}),
    pot: 0,
    resultaten: [],
    log: [],
    extra: {},
  };
}

function leegSessie(): WidmSessieBestand {
  const nu = new Date(0).toISOString();
  return {
    formaat: "widm-sessie",
    versie: SESSIE_VERSIE,
    id: "",
    naam: "",
    status: "nieuw",
    aangemaakt: nu,
    bijgewerkt: nu,
    appVersie: "",
    pakket: { naam: "", tekst: "", thema: "basis" },
    spelers: [],
    thema: "basis",
    pot: 0,
    resultaten: [],
    log: [],
    extra: {},
  };
}

function leesTekst(waarde: unknown): string | undefined {
  return typeof waarde === "string" ? waarde : undefined;
}

function leesGetal(waarde: unknown): number | undefined {
  return typeof waarde === "number" && Number.isFinite(waarde)
    ? waarde
    : undefined;
}

const BEKENDE_SLEUTELS = new Set([
  "formaat",
  "versie",
  "id",
  "naam",
  "status",
  "aangemaakt",
  "bijgewerkt",
  "appversie",
  "pakket",
  "spelers",
  "mol",
  "thema",
  "pot",
  "kamer",
  "resultaten",
  "log",
]);

/** Leest de JSON van een sessiebestand. Gooit nooit. */
export function parseSessieBestand(tekst: string): SessieBestandResultaat {
  const diagnoses: FormaatDiagnose[] = [];
  const sessie = leegSessie();
  const meld = (
    ernst: "fout" | "waarschuwing",
    code: string,
    bericht: string,
  ): void => {
    diagnoses.push({ ernst, regel: 1, code, bericht });
  };

  let waarde: unknown;
  try {
    waarde = JSON.parse(tekst);
  } catch {
    meld("fout", "SESSIE_JSON", t("sessie.geenJson"));
    return { sessie, diagnoses };
  }

  if (!waarde || typeof waarde !== "object" || Array.isArray(waarde)) {
    meld("fout", "SESSIE_GEEN", t("sessie.geenSessie"));
    return { sessie, diagnoses };
  }

  const object = waarde as Record<string, unknown>;
  if (object.formaat !== "widm-sessie") {
    meld("fout", "SESSIE_GEEN", t("sessie.geenSessie"));
    return { sessie, diagnoses };
  }

  const versie = leesGetal(object.versie);
  if (versie === undefined || !Number.isInteger(versie) || versie < 1) {
    meld("fout", "SESSIE_VERSIE", t("sessie.ongeldigeVersie"));
  } else {
    sessie.versie = versie;
    if (versie > SESSIE_VERSIE) {
      meld(
        "waarschuwing",
        "SESSIE_TOEKOMSTIGE_VERSIE",
        t("sessie.versie", { versie }),
      );
    }
  }

  sessie.id = leesTekst(object.id)?.trim() ?? "";
  if (!sessie.id) meld("fout", "SESSIE_ID", t("sessie.idNodig"));
  sessie.naam = leesTekst(object.naam)?.trim() ?? "";
  if (!sessie.naam) sessie.naam = t("sessie.naamloos");

  const status = leesTekst(object.status);
  if (
    status &&
    (SESSIE_STATUSSEN as readonly string[]).includes(status)
  ) {
    sessie.status = status as SessieStatus;
  } else if (status) {
    meld(
      "waarschuwing",
      "SESSIE_STATUS",
      t("sessie.status", { status }),
    );
  }

  sessie.aangemaakt = leesTekst(object.aangemaakt) ?? sessie.aangemaakt;
  sessie.bijgewerkt = leesTekst(object.bijgewerkt) ?? sessie.aangemaakt;
  sessie.appVersie = leesTekst(object.appVersie) ?? "";

  const pakket = object.pakket;
  if (!pakket || typeof pakket !== "object" || Array.isArray(pakket)) {
    meld("fout", "SESSIE_PAKKET", t("sessie.pakketOntbreekt"));
  } else {
    const pakketObject = pakket as Record<string, unknown>;
    sessie.pakket.naam = leesTekst(pakketObject.naam)?.trim() ?? "";
    sessie.pakket.tekst = leesTekst(pakketObject.tekst) ?? "";
    sessie.pakket.thema =
      leesTekst(pakketObject.thema)?.trim() || "basis";
    sessie.pakket.installatieId =
      leesTekst(pakketObject.installatieId)?.trim() || undefined;
    sessie.pakket.codeHash = leesTekst(pakketObject.codeHash)?.trim() || undefined;
    if (!sessie.pakket.tekst.trim()) {
      meld("fout", "SESSIE_PAKKET_TEKST", t("sessie.pakketTekst"));
    }
  }

  const spelers = object.spelers;
  if (!Array.isArray(spelers)) {
    meld("fout", "SESSIE_SPELERS", t("sessie.spelersNodig"));
  } else {
    for (const item of spelers) {
      if (!item || typeof item !== "object" || Array.isArray(item)) {
        meld("waarschuwing", "SESSIE_SPELER", t("sessie.spelerOngeldig"));
        continue;
      }
      const rij = item as Record<string, unknown>;
      const naam = leesTekst(rij.naam)?.trim() ?? "";
      if (!naam) {
        meld("waarschuwing", "SESSIE_SPELER", t("sessie.spelerOngeldig"));
        continue;
      }
      if (
        sessie.spelers.some(
          (speler) => normaliseer(speler.naam) === normaliseer(naam),
        )
      ) {
        meld(
          "waarschuwing",
          "SESSIE_DUBBELE_SPELER",
          t("sessie.dubbeleSpeler", { naam }),
        );
        continue;
      }
      const speler: SessieSpeler = { naam };
      const kleur = leesTekst(rij.kleur)?.trim();
      const team = leesTekst(rij.team)?.trim();
      const code = leesTekst(rij.code)?.trim();
      if (kleur) speler.kleur = kleur;
      if (team) speler.team = team;
      if (code) speler.code = code;
      sessie.spelers.push(speler);
    }
    if (sessie.spelers.length === 0) {
      meld("fout", "SESSIE_SPELERS", t("sessie.spelersNodig"));
    }
  }

  sessie.mol = leesTekst(object.mol)?.trim() || undefined;
  if (sessie.mol) {
    const gevonden = sessie.spelers.find(
      (speler) => normaliseer(speler.naam) === normaliseer(sessie.mol ?? ""),
    );
    if (!gevonden) {
      meld(
        "waarschuwing",
        "SESSIE_MOL",
        t("sessie.molNietGevonden", { naam: sessie.mol }),
      );
    } else {
      sessie.mol = gevonden.naam;
    }
  }

  sessie.thema = leesTekst(object.thema)?.trim() || sessie.pakket.thema;
  sessie.pot = leesGetal(object.pot) ?? 0;
  const kamer = leesTekst(object.kamer)?.trim();
  if (kamer) {
    if (isKamerId(kamer)) sessie.kamer = kamer;
    else meld("waarschuwing", "SESSIE_KAMER", t("sessie.kamerOngeldig"));
  }

  const resultaten = object.resultaten;
  if (resultaten !== undefined && !Array.isArray(resultaten)) {
    meld("waarschuwing", "SESSIE_RESULTATEN", t("sessie.resultatenOngeldig"));
  } else if (Array.isArray(resultaten)) {
    for (const item of resultaten) {
      const gelezen = resultaatVanJsonWaarde(item);
      const fout = gelezen.diagnoses.find((diagnose) => diagnose.ernst === "fout");
      if (fout) {
        meld(
          "waarschuwing",
          "SESSIE_RESULTAAT",
          t("sessie.resultaatOngeldig"),
        );
        continue;
      }
      sessie.resultaten.push(gelezen.resultaat);
    }
  }

  const log = object.log;
  if (log !== undefined && !Array.isArray(log)) {
    meld("waarschuwing", "SESSIE_LOG", t("sessie.logOngeldig"));
  } else if (Array.isArray(log)) {
    for (const item of log) {
      if (!item || typeof item !== "object" || Array.isArray(item)) continue;
      const rij = item as Record<string, unknown>;
      const tijd = leesTekst(rij.tijd);
      const regel = leesTekst(rij.regel);
      if (tijd && regel) sessie.log.push({ tijd, regel });
    }
  }

  for (const [sleutel, waarde] of Object.entries(object)) {
    if (!BEKENDE_SLEUTELS.has(normaliseer(sleutel)) && waarde !== undefined) {
      sessie.extra[sleutel] = waarde;
    }
  }

  return { sessie, diagnoses };
}

export interface SessieExportOpties {
  /**
   * Standaard blijven rolcodes, molpostvragen en geheime opdrachten buiten
   * het bestand. De spelleider kan ze er met deze schakelaar bewust bij zetten.
   */
  metGeheimen?: boolean;
}

/** Schrijft een canoniek `.widm-sessie`-bestand. */
export function serialiseerSessieBestand(
  sessie: WidmSessieBestand,
  opties: SessieExportOpties = {},
): string {
  const extra = opties.metGeheimen
    ? sessie.extra
    : Object.fromEntries(
        Object.entries(sessie.extra).filter(
          ([sleutel]) => sleutel !== "molSessie" && sleutel !== "mol",
        ),
      );
  const object: Record<string, unknown> = {
    formaat: "widm-sessie",
    versie: sessie.versie,
    id: sessie.id,
    naam: sessie.naam,
    status: sessie.status,
    aangemaakt: sessie.aangemaakt,
    bijgewerkt: sessie.bijgewerkt,
    appVersie: sessie.appVersie,
    pakket: {
      naam: sessie.pakket.naam,
      tekst: sessie.pakket.tekst,
      thema: sessie.pakket.thema,
      ...(sessie.pakket.installatieId
        ? { installatieId: sessie.pakket.installatieId }
        : {}),
      ...(sessie.pakket.codeHash
        ? { codeHash: sessie.pakket.codeHash }
        : {}),
    },
    spelers: sessie.spelers.map((speler) => ({
      naam: speler.naam,
      ...(speler.kleur ? { kleur: speler.kleur } : {}),
      ...(speler.team ? { team: speler.team } : {}),
      ...(speler.code ? { code: speler.code } : {}),
    })),
    ...(sessie.mol ? { mol: sessie.mol } : {}),
    thema: sessie.thema,
    pot: sessie.pot,
    ...(sessie.kamer ? { kamer: sessie.kamer } : {}),
    resultaten: sessie.resultaten.map((resultaat) =>
      naarResultaatJson(resultaat),
    ),
    log: sessie.log.map((regel) => ({ tijd: regel.tijd, regel: regel.regel })),
    ...extra,
  };

  return `${JSON.stringify(object, null, 2)}\n`;
}

export interface SessieSamenvatting {
  spelers: number;
  resultaten: number;
  logregels: number;
  status: SessieStatus;
}

export function sessieSamenvatting(
  sessie: WidmSessieBestand,
): SessieSamenvatting {
  return {
    spelers: sessie.spelers.length,
    resultaten: sessie.resultaten.length,
    logregels: sessie.log.length,
    status: sessie.status,
  };
}

export interface SessieControle {
  ok: boolean;
  code?: "VERKEERDE_SESSIE" | "VERLOPEN" | "TITEL";
  bericht?: string;
}

/** Controleert of een sessiebestand bij deze app en dit pakket past. */
export function controleerSessie(
  sessie: WidmSessieBestand,
  opties: { verwachteId?: string; nu?: Date } = {},
): SessieControle {
  if (opties.verwachteId && sessie.id !== opties.verwachteId) {
    return {
      ok: false,
      code: "VERKEERDE_SESSIE",
      bericht: t("sessie.verkeerdeSessie"),
    };
  }
  if (sessie.versie > SESSIE_VERSIE) {
    return {
      ok: true,
      bericht: t("sessie.versie", { versie: sessie.versie }),
    };
  }
  return { ok: true };
}
