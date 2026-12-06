import { t } from "../i18n";
import { normaliseer } from "../widm/normaliseer";
import { leesLijst } from "../widm/waarde";
import {
  leesDocument,
  schrijfDocument,
  zoekSleutel,
  type DocumentSectie,
  type FormaatDiagnose,
} from "./document";

/**
 * Het rolbestand. Eén `.widm-rol` hoort bij precies één speler en bevat nooit
 * alle rollen. De tekstvorm is de bron; JSON is een export. Standaard laat de
 * export codes en geheimen weg.
 */

export type Spelrol = "Mol" | "Kandidaat";

export interface WidmRolBestand {
  versie: number;
  sessieId: string;
  speler: string;
  rol: Spelrol;
  code?: string;
  verloopt?: string;
  hints: string[];
  geheimen: string[];
  extra: Record<string, string>;
}

export interface RolBestandResultaat {
  rol: WidmRolBestand;
  diagnoses: FormaatDiagnose[];
}

export interface RolJson {
  formaat: "widm-rol";
  versie: number;
  sessie: string;
  speler: string;
  rol: Spelrol;
  verloopt?: string;
  hints?: string[];
  geheimen?: string[];
  code?: string;
  extra?: Record<string, string>;
}

export const ROL_JSON_VERSIE = 1;

export const ROL_JSON_SCHEMA = {
  $schema: "https://json-schema.org/draft/2020-12/schema",
  $id: "https://pq-widm.example/schema/widm-rol-v1.json",
  title: "PQ WIDM-rolbestand",
  description:
    "De persoonlijke rol van één speler. Standaard bevat de export geen code en geen geheimen.",
  type: "object",
  required: ["formaat", "versie", "sessie", "speler", "rol"],
  properties: {
    formaat: { const: "widm-rol" },
    versie: { type: "integer", minimum: 1 },
    sessie: { type: "string", minLength: 1 },
    speler: { type: "string", minLength: 1 },
    rol: { enum: ["Mol", "Kandidaat"] },
    verloopt: { type: "string" },
    hints: { type: "array", items: { type: "string" } },
    geheimen: { type: "array", items: { type: "string" } },
    code: { type: "string" },
    extra: { type: "object" },
  },
  additionalProperties: true,
} as const;

function leegRol(): WidmRolBestand {
  return {
    versie: 1,
    sessieId: "",
    speler: "",
    rol: "Kandidaat",
    hints: [],
    geheimen: [],
    extra: {},
  };
}

function leesGetal(waarde: string): number | null {
  if (!/^\d+$/.test(waarde.trim())) return null;
  const getal = Number(waarde.trim());
  return Number.isFinite(getal) ? getal : null;
}

function isDatum(waarde: string): boolean {
  const tijd = Date.parse(waarde);
  return !Number.isNaN(tijd);
}

/** Leest een `.widm-rol`-tekstbestand. Gooit nooit. */
export function parseRolBestand(tekst: string): RolBestandResultaat {
  const document = leesDocument(tekst);
  const diagnoses = [...document.diagnoses];
  const rol = leegRol();
  const meld = (regel: number, code: string, bericht: string): void => {
    diagnoses.push({ ernst: "fout", regel: Math.max(1, regel), code, bericht });
  };

  const sectie: DocumentSectie | undefined = document.secties.find(
    (item) => normaliseer(item.titel) === normaliseer("Rol"),
  );
  if (!sectie) {
    meld(1, "ROL_GEEN_ROL", t("rol.geenRol"));
  } else {
    for (const { sleutel, waarde, regel } of sectie.sleutels) {
      const sleutelNaam = normaliseer(sleutel);
      switch (sleutelNaam) {
        case "versie": {
          const versie = leesGetal(waarde);
          if (versie === null || versie < 1) {
            meld(regel, "ROL_VERSIE", t("rol.ongeldigeVersie"));
            break;
          }
          rol.versie = versie;
          if (versie > 1) {
            diagnoses.push({
              ernst: "waarschuwing",
              regel,
              code: "ROL_TOEKOMSTIGE_VERSIE",
              bericht: t("rol.versie", { versie }),
            });
          }
          break;
        }
        case "sessie":
          rol.sessieId = waarde.trim();
          break;
        case "speler":
          rol.speler = waarde.trim();
          break;
        case "rol": {
          const gekozen = normaliseer(waarde);
          if (gekozen === normaliseer("Mol")) rol.rol = "Mol";
          else if (
            gekozen === normaliseer("Kandidaat") ||
            gekozen === normaliseer("Deelnemer") ||
            gekozen === normaliseer("Speler")
          ) {
            rol.rol = "Kandidaat";
          } else {
            meld(
              regel,
              "ROL_ONBEKENDE_ROL",
              t("rol.ongeldigeRol", { rol: waarde }),
            );
          }
          break;
        }
        case "code":
          rol.code = waarde.trim() || undefined;
          break;
        case "verloopt": {
          const datum = waarde.trim();
          if (!datum) break;
          if (!isDatum(datum)) {
            diagnoses.push({
              ernst: "waarschuwing",
              regel,
              code: "ROL_DATUM",
              bericht: t("rol.ongeldigeDatum", { datum }),
            });
            break;
          }
          rol.verloopt = datum;
          break;
        }
        case "hints":
          rol.hints.push(...leesLijst(waarde));
          break;
        case "geheim":
        case "geheimen":
          rol.geheimen.push(...leesLijst(waarde));
          break;
        default:
          rol.extra[sleutel] = waarde;
          break;
      }
    }

    if (!rol.sessieId) {
      meld(
        zoekSleutel(sectie.sleutels, "Sessie")?.regel ?? sectie.regel,
        "ROL_SESSIE",
        t("rol.sessieNodig"),
      );
    }
    if (!rol.speler) {
      meld(
        zoekSleutel(sectie.sleutels, "Speler")?.regel ?? sectie.regel,
        "ROL_SPELER",
        t("rol.spelerNodig"),
      );
    }
    if (!zoekSleutel(sectie.sleutels, "Rol")) {
      meld(sectie.regel, "ROL_ROL", t("rol.rolNodig"));
    }
  }

  return { rol, diagnoses };
}

/** Schrijft een canoniek `.widm-rol`-tekstbestand. */
export function serialiseerRolBestand(rol: WidmRolBestand): string {
  const sleutels: Array<readonly [string, string]> = [
    ["Versie", String(rol.versie)],
    ["Sessie", rol.sessieId],
    ["Speler", rol.speler],
    ["Rol", rol.rol],
  ];
  if (rol.code) sleutels.push(["Code", rol.code]);
  if (rol.verloopt) sleutels.push(["Verloopt", rol.verloopt]);
  if (rol.hints.length > 0) {
    sleutels.push(["Hints", rol.hints.join(" | ")]);
  }
  if (rol.geheimen.length > 0) {
    sleutels.push(["Geheimen", rol.geheimen.join(" | ")]);
  }
  for (const [sleutel, waarde] of Object.entries(rol.extra)) {
    sleutels.push([sleutel, waarde]);
  }
  return schrijfDocument([{ titel: "Rol", sleutels }]);
}

export function naarRolJson(
  rol: WidmRolBestand,
  opties: { metCode?: boolean; metGeheimen?: boolean } = {},
): RolJson {
  const json: RolJson = {
    formaat: "widm-rol",
    versie: rol.versie,
    sessie: rol.sessieId,
    speler: rol.speler,
    rol: rol.rol,
  };
  if (rol.verloopt) json.verloopt = rol.verloopt;
  if (rol.hints.length > 0) json.hints = [...rol.hints];
  if (opties.metGeheimen && rol.geheimen.length > 0) {
    json.geheimen = [...rol.geheimen];
  }
  if (opties.metCode && rol.code) json.code = rol.code;
  if (Object.keys(rol.extra).length > 0) json.extra = rol.extra;
  return json;
}

export function rolNaarJson(
  rol: WidmRolBestand,
  opties: { metCode?: boolean; metGeheimen?: boolean; pretty?: boolean } = {},
): string {
  return `${JSON.stringify(
    naarRolJson(rol, opties),
    null,
    opties.pretty === false ? 0 : 2,
  )}\n`;
}

function leesTekst(waarde: unknown): string | undefined {
  return typeof waarde === "string" ? waarde : undefined;
}

function leesLijstWaarde(waarde: unknown): string[] {
  if (!Array.isArray(waarde)) return [];
  return waarde.filter((item): item is string => typeof item === "string");
}

/** Leest een rol uit een al geparseerde JSON-waarde. Gooit nooit. */
export function rolVanJsonWaarde(waarde: unknown): RolBestandResultaat {
  const diagnoses: FormaatDiagnose[] = [];
  const rol = leegRol();
  const meld = (code: string, bericht: string): void => {
    diagnoses.push({ ernst: "fout", regel: 1, code, bericht });
  };

  if (!waarde || typeof waarde !== "object" || Array.isArray(waarde)) {
    meld("ROL_JSON_GEEN", t("rol.jsonGeenRol"));
    return { rol, diagnoses };
  }

  const object = waarde as Record<string, unknown>;
  if (object.formaat !== "widm-rol") {
    meld("ROL_JSON_GEEN", t("rol.jsonGeenRol"));
    return { rol, diagnoses };
  }

  if (typeof object.versie === "number" && object.versie >= 1) {
    rol.versie = object.versie;
    if (object.versie > ROL_JSON_VERSIE) {
      diagnoses.push({
        ernst: "waarschuwing",
        regel: 1,
        code: "ROL_JSON_TOEKOMSTIGE_VERSIE",
        bericht: t("rol.jsonVersie", { versie: object.versie }),
      });
    }
  } else {
    meld("ROL_JSON_VERSIE", t("rol.ongeldigeVersie"));
  }

  rol.sessieId = leesTekst(object.sessie)?.trim() ?? "";
  rol.speler = leesTekst(object.speler)?.trim() ?? "";
  const rolWaarde = leesTekst(object.rol);
  if (rolWaarde === "Mol" || rolWaarde === "Kandidaat") {
    rol.rol = rolWaarde;
  } else {
    meld("ROL_JSON_ROL", t("rol.rolNodig"));
  }
  if (!rol.sessieId) meld("ROL_JSON_SESSIE", t("rol.sessieNodig"));
  if (!rol.speler) meld("ROL_JSON_SPELER", t("rol.spelerNodig"));

  rol.verloopt = leesTekst(object.verloopt)?.trim() || undefined;
  rol.code = leesTekst(object.code)?.trim() || undefined;
  rol.hints = leesLijstWaarde(object.hints);
  rol.geheimen = leesLijstWaarde(object.geheimen);

  if (object.extra && typeof object.extra === "object" && !Array.isArray(object.extra)) {
    for (const [sleutel, waarde] of Object.entries(
      object.extra as Record<string, unknown>,
    )) {
      if (typeof waarde === "string") rol.extra[sleutel] = waarde;
    }
  }

  return { rol, diagnoses };
}

export function rolVanJson(tekst: string): RolBestandResultaat {
  let waarde: unknown;
  try {
    waarde = JSON.parse(tekst);
  } catch {
    return {
      rol: leegRol(),
      diagnoses: [
        {
          ernst: "fout",
          regel: 1,
          code: "ROL_JSON",
          bericht: t("rol.jsonOngeldig"),
        },
      ],
    };
  }
  return rolVanJsonWaarde(waarde);
}

export type RolControleCode =
  | "VERKEERDE_SESSIE"
  | "VERLOPEN"
  | "VERKEERDE_CODE";

export interface RolControle {
  ok: boolean;
  code?: RolControleCode;
  bericht?: string;
}

export interface RolControleOpties {
  sessieId?: string;
  code?: string;
  nu?: Date;
}

/**
 * Controleert of dit rolbestand op dit moment en bij deze sessie mag worden
 * getoond. Een fout noemt nooit de juiste naam, code of rol.
 */
export function controleerRol(
  rol: WidmRolBestand,
  opties: RolControleOpties = {},
): RolControle {
  if (opties.sessieId && rol.sessieId !== opties.sessieId) {
    return {
      ok: false,
      code: "VERKEERDE_SESSIE",
      bericht: t("rol.verkeerdeSessie"),
    };
  }

  if (rol.verloopt) {
    const nu = opties.nu ?? new Date();
    const verloopt = new Date(rol.verloopt);
    if (!Number.isNaN(verloopt.getTime()) && verloopt.getTime() < nu.getTime()) {
      return {
        ok: false,
        code: "VERLOPEN",
        bericht: t("rol.verlopen"),
      };
    }
  }

  if (rol.code && opties.code !== undefined) {
    if (normaliseer(rol.code) !== normaliseer(opties.code)) {
      return {
        ok: false,
        code: "VERKEERDE_CODE",
        bericht: t("rol.verkeerdeCode"),
      };
    }
  }

  return { ok: true };
}
