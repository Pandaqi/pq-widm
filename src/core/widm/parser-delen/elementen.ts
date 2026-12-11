import { t } from "../../i18n";
import { M21_TOOLS } from "../../m21";
import type { RecordSchema, ToolSchema, VeldDef } from "../../types";
import { codeRecordProblemen } from "../code-controle";
import {
  maakId,
  normaliseer,
  splitsType,
  suggereer,
  uniekId,
  zelfde,
} from "../normaliseer";
import {
  FORMAAT_NAMEN,
  OPDRACHT_VELDEN,
  PAKKET_VELDEN,
  SPELER_VELDEN,
  TOOLNAMEN,
  formaatSchema,
} from "../schemas";
import type {
  DiagnoseMelder,
  Sectie,
  WidmDiagnose,
  WidmExtraSectie,
  WidmOpdracht,
  WidmOpties,
  WidmPakket,
  WidmRecord,
  WidmResultaat,
  WidmSpeler,
  WidmTool,
} from "../types";
import { leesWaarde } from "../waarde";

export const MAX_BYTES = 2_000_000;
export const MAX_REGELS = 2000;
export const MAX_RECORDS = 500;
export const MAX_OPDRACHTEN = 200;

export interface ElementKop {
  soort: "kop";
  niveau: number;
  tekst: string;
  regel: number;
}

export interface ElementSleutel {
  soort: "sleutel";
  sleutel: string;
  waarde: string;
  regel: number;
}

export type Element = ElementKop | ElementSleutel;

export interface Doel {
  waarden: Record<string, unknown>;
  extra: Record<string, string>;
}

export interface GevondenVeld {
  sleutel: string;
  veld: VeldDef;
}

export function leegPakket(): WidmPakket {
  return {
    versie: 1,
    naam: "",
    thema: "basis",
    spelers: [],
    opdrachten: [],
    extra: {},
    extraSecties: [],
  };
}

export function dedent(regels: string[]): string {
  let kleinste = Number.POSITIVE_INFINITY;
  for (const regel of regels) {
    if (!regel.trim()) continue;
    const inspringing = regel.match(/^[ \t]*/)?.[0].length ?? 0;
    if (inspringing < kleinste) kleinste = inspringing;
  }
  const basis = Number.isFinite(kleinste) ? kleinste : 0;
  return regels
    .map((regel) => regel.slice(Math.min(basis, regel.length)))
    .join("\n");
}

export function kopZonderPijlMelding(tekst: string): {
  bericht: string;
  hint: string;
  voorbeeld: string;
} {
  const woord = normaliseer(tekst);
  let voorbeeld = "# Pakket\nNaam => Mijn avond";
  if (woord.startsWith("speler")) voorbeeld = "# Spelers\n## Tiamo";
  else if (woord.startsWith("mol")) voorbeeld = "# Mol\n## Noor";
  else if (woord.startsWith("opdracht")) voorbeeld = "# Opdrachten\n## Het gemeentehuis";
  else if (woord.startsWith("tool")) voorbeeld = "# Opdrachten\n## Het gemeentehuis\n### Timer";
  return {
    bericht: t("diagnose.HEADER_MET_PIJL", { tekst }),
    hint: t("diagnose.HEADER_MET_PIJL.hint"),
    voorbeeld,
  };
}

/**
 * Leest regels naar koppen en sleutels. Meerregige tekst (`Sleutel => >`)
 * wordt hier al samengevoegd, zodat de structuurpass alleen blokken ziet.
 */
export function leesElementen(tekst: string, meld: DiagnoseMelder): Element[] {
  const regels = tekst.replace(/\r\n?/g, "\n").replace(/^\uFEFF/, "").split("\n");
  const elementen: Element[] = [];

  for (let index = 0; index < regels.length; index += 1) {
    const ruw = regels[index] ?? "";
    const getrimd = ruw.trim();
    if (!getrimd) continue;
    if (getrimd.startsWith("//")) continue;

    if (/^#{1,6}\s*$/.test(getrimd)) {
      meld("fout", index + 1, "LEGE_KOP", t("diagnose.LEGE_KOP"), {
        hint: t("diagnose.LEGE_KOP.hint"),
      });
      continue;
    }

    const kop = getrimd.match(/^(#{1,6})[ \t]+(.+)$/);
    if (kop) {
      const niveau = kop[1]?.length ?? 1;
      let inhoud = (kop[2] ?? "").trim();
      if (inhoud.includes("=>")) {
        const uitleg = kopZonderPijlMelding(inhoud);
        meld("fout", index + 1, "HEADER_MET_PIJL", uitleg.bericht, {
          hint: uitleg.hint,
          voorbeeld: uitleg.voorbeeld,
        });
        // Een ongeldige kop opent geen sectie: anders zou `# Speler => Tiamo`
        // alsnog de spelerslijst openen en een tweede `# Spelers` dubbel lijken.
        continue;
      }
      if (!inhoud) {
        meld("fout", index + 1, "LEGE_KOP", t("diagnose.LEGE_KOP"), {
          hint: t("diagnose.LEGE_KOP.hint"),
        });
        continue;
      }
      elementen.push({ soort: "kop", niveau, tekst: inhoud, regel: index + 1 });
      continue;
    }

    if (/^#{1,6}\S/.test(getrimd)) {
      meld(
        "fout",
        index + 1,
        "KOP_ZONDER_SPATIE",
        t("diagnose.KOP_ZONDER_SPATIE"),
        {
          hint: t("diagnose.KOP_ZONDER_SPATIE.hint"),
          voorbeeld: "## Tiamo",
        },
      );
      continue;
    }

    const pijl = ruw.indexOf("=>");
    if (pijl < 0) {
      meld(
        "fout",
        index + 1,
        "GEEN_PIJL",
        t("diagnose.GEEN_PIJL"),
        {
          hint: t("diagnose.GEEN_PIJL.hint"),
          voorbeeld: "Duur => 20m",
        },
      );
      continue;
    }

    const sleutel = ruw.slice(0, pijl).trim();
    let waarde = ruw.slice(pijl + 2).trim();
    if (!sleutel) {
      meld("fout", index + 1, "LEGE_SLEUTEL", t("diagnose.LEGE_SLEUTEL"), {
        voorbeeld: "Duur => 20m",
      });
      continue;
    }

    if (waarde === ">" || waarde === "") {
      const blok: string[] = [];
      let volgende = index + 1;
      for (; volgende < regels.length; volgende += 1) {
        const blokregel = regels[volgende] ?? "";
        if (blokregel.trim() === "") {
          blok.push("");
          continue;
        }
        if (!/^[ \t]/.test(blokregel)) break;
        blok.push(blokregel);
      }
      while (blok.length > 0 && (blok[blok.length - 1] ?? "").trim() === "") {
        blok.pop();
      }
      // `Sleutel =>` zonder tekst op dezelfde regel leest de inspringende
      // regels eronder. Zo werkt het voorbeeld uit de documentatie, en is een
      // lege waarde nog steeds gewoon leeg.
      elementen.push({
        soort: "sleutel",
        sleutel,
        waarde: dedent(blok),
        regel: index + 1,
      });
      index = volgende - 1;
      continue;
    }

    if (waarde.startsWith(">")) {
      meld(
        "waarschuwing",
        index + 1,
        "BLOK_NOTATIE",
        t("diagnose.BLOK_NOTATIE"),
        {
          hint: t("diagnose.BLOK_NOTATIE.hint"),
          voorbeeld: `${sleutel} => >\n  Eerste regel\n  Tweede regel`,
        },
      );
      waarde = waarde.slice(1).trim();
    }

    elementen.push({ soort: "sleutel", sleutel, waarde, regel: index + 1 });
  }

  return elementen;
}

/**
 * Een tekstblok mag op één regel staan. Twee tekens breken de regel: een
 * letterlijke `\n` en een rechte streep met spaties eromheen (` | `). Een
 * streep zonder spaties blijft gewone tekst.
 */
export function tekstblokVanRegel(waarde: string): string {
  if (!waarde.includes("\\n") && !/\s\|\s/.test(waarde)) return waarde;
  return waarde
    .replace(/\\n/g, "\n")
    .replace(/\s\|\s/g, "\n")
    .trim();
}

export function veldMap(velden: Record<string, VeldDef>): Map<string, GevondenVeld> {
  const map = new Map<string, GevondenVeld>();
  for (const [sleutel, veld] of Object.entries(velden)) {
    map.set(normaliseer(sleutel), { sleutel, veld });
    map.set(normaliseer(veld.label), { sleutel, veld });
    for (const alias of veld.aliassen ?? []) {
      map.set(normaliseer(alias), { sleutel, veld });
    }
  }
  return map;
}

export function verwerkVelden(
  velden: Record<string, VeldDef>,
  doel: Doel,
  sleutel: string,
  waarde: string,
  regel: number,
  context: string,
  meld: DiagnoseMelder,
): void {
  const gevonden = veldMap(velden).get(normaliseer(sleutel));

  if (!gevonden) {
    if (Object.prototype.hasOwnProperty.call(doel.extra, sleutel)) {
      meld(
        "waarschuwing",
        regel,
        "DUBBELE_SLEUTEL",
        t("diagnose.DUBBELE_SLEUTEL", { sleutel, context }),
      );
    }
    doel.extra[sleutel] = waarde;

    const opties = [...new Set(Object.values(velden).map((veld) => veld.label))];
    const hint = suggereer(sleutel, opties);
    meld(
      "waarschuwing",
      regel,
      "ONBEKENDE_SLEUTEL",
      t("diagnose.ONBEKENDE_SLEUTEL", { sleutel, context }),
      hint
        ? {
            hint: t("diagnose.ONBEKENDE_SLEUTEL.hint", { hint }),
            voorbeeld: `${hint} => ${waarde || "…"}`,
          }
        : undefined,
    );
    return;
  }

  if (Object.prototype.hasOwnProperty.call(doel.waarden, gevonden.sleutel)) {
    meld(
      "waarschuwing",
      regel,
      "DUBBELE_SLEUTEL",
      t("diagnose.DUBBELE_SLEUTEL", {
        sleutel: gevonden.veld.label,
        context,
      }),
    );
  }

  const uitkomst = leesWaarde(
    gevonden.veld,
    gevonden.veld.type === "tekstblok" ? tekstblokVanRegel(waarde) : waarde,
    regel,
    meld,
    context,
  );
  if (uitkomst.gezet) doel.waarden[gevonden.sleutel] = uitkomst.waarde;
}

export function pasSpelerToe(speler: WidmSpeler, doel: Doel): void {
  const { kleur, team, code, mol } = doel.waarden;
  if (typeof kleur === "string") speler.kleur = kleur;
  if (typeof team === "string") speler.team = team;
  if (typeof code === "string") speler.code = code;
  if (typeof mol === "boolean") speler.mol = mol;
}

export function pasOpdrachtToe(opdracht: WidmOpdracht, doel: Doel): void {
  const {
    intro,
    pot,
    tijd,
    materiaal,
    crew,
    opzet,
    reserve,
    checklist,
    print,
    binnen,
  } = doel.waarden;
  if (typeof intro === "string") opdracht.intro = intro;
  if (typeof pot === "number") opdracht.pot = pot;
  if (typeof tijd === "number") opdracht.tijd = tijd;
  if (Array.isArray(materiaal)) opdracht.materiaal = materiaal.map(String);
  if (Array.isArray(crew)) opdracht.crew = crew.map(String);
  if (typeof opzet === "string") opdracht.opzet = opzet;
  if (typeof reserve === "string") opdracht.reserve = reserve;
  if (Array.isArray(checklist)) opdracht.checklist = checklist.map(String);
  if (Array.isArray(print)) opdracht.print = print.map(String);
  if (typeof binnen === "boolean") opdracht.binnen = binnen;
}

export function bewaarKop(sectie: WidmExtraSectie, niveau: number, tekst: string): void {
  sectie.regels.push(`${"#".repeat(niveau)} ${tekst}`);
}

export function bewaarSleutel(sectie: WidmExtraSectie, element: ElementSleutel): void {
  if (element.waarde.includes("\n")) {
    sectie.regels.push(`${element.sleutel} => >`);
    for (const regel of element.waarde.split("\n")) {
      sectie.regels.push(`  ${regel}`);
    }
    return;
  }
  sectie.regels.push(`${element.sleutel} => ${element.waarde}`);
}

export function tekstVan(waarden: Record<string, unknown>, sleutel: string): string | undefined {
  const waarde = waarden[sleutel];
  return typeof waarde === "string" ? waarde : undefined;
}

export function getalVan(waarden: Record<string, unknown>, sleutel: string): number | undefined {
  const waarde = waarden[sleutel];
  return typeof waarde === "number" && Number.isFinite(waarde) ? waarde : undefined;
}

/**
 * Parseert een `.widm`-bestand. De parser gooit nooit: elke fout wordt een
 * diagnose met regelnummer. Een onbekende tool of sleutel is een waarschuwing.
 */
