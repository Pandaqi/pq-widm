import { t } from "../i18n";
import { M21_TOOLS } from "../m21";
import type { RecordSchema, ToolSchema, VeldDef } from "../types";
import { codeRecordProblemen } from "./code-controle";
import {
  maakId,
  normaliseer,
  splitsType,
  suggereer,
  uniekId,
  zelfde,
} from "./normaliseer";
import {
  FORMAAT_NAMEN,
  OPDRACHT_VELDEN,
  PAKKET_VELDEN,
  SPELER_VELDEN,
  TOOLNAMEN,
  formaatSchema,
} from "./schemas";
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
} from "./types";
import { leesWaarde } from "./waarde";

const MAX_BYTES = 2_000_000;
const MAX_REGELS = 2000;
const MAX_RECORDS = 500;
const MAX_OPDRACHTEN = 200;

interface ElementKop {
  soort: "kop";
  niveau: number;
  tekst: string;
  regel: number;
}

interface ElementSleutel {
  soort: "sleutel";
  sleutel: string;
  waarde: string;
  regel: number;
}

type Element = ElementKop | ElementSleutel;

interface Doel {
  waarden: Record<string, unknown>;
  extra: Record<string, string>;
}

interface GevondenVeld {
  sleutel: string;
  veld: VeldDef;
}

function leegPakket(): WidmPakket {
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

function dedent(regels: string[]): string {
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

function kopZonderPijlMelding(tekst: string): {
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
function leesElementen(tekst: string, meld: DiagnoseMelder): Element[] {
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
function tekstblokVanRegel(waarde: string): string {
  if (!waarde.includes("\\n") && !/\s\|\s/.test(waarde)) return waarde;
  return waarde
    .replace(/\\n/g, "\n")
    .replace(/\s\|\s/g, "\n")
    .trim();
}

function veldMap(velden: Record<string, VeldDef>): Map<string, GevondenVeld> {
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

function verwerkVelden(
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

function pasSpelerToe(speler: WidmSpeler, doel: Doel): void {
  const { kleur, team, code, mol } = doel.waarden;
  if (typeof kleur === "string") speler.kleur = kleur;
  if (typeof team === "string") speler.team = team;
  if (typeof code === "string") speler.code = code;
  if (typeof mol === "boolean") speler.mol = mol;
}

function pasOpdrachtToe(opdracht: WidmOpdracht, doel: Doel): void {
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

function bewaarKop(sectie: WidmExtraSectie, niveau: number, tekst: string): void {
  sectie.regels.push(`${"#".repeat(niveau)} ${tekst}`);
}

function bewaarSleutel(sectie: WidmExtraSectie, element: ElementSleutel): void {
  if (element.waarde.includes("\n")) {
    sectie.regels.push(`${element.sleutel} => >`);
    for (const regel of element.waarde.split("\n")) {
      sectie.regels.push(`  ${regel}`);
    }
    return;
  }
  sectie.regels.push(`${element.sleutel} => ${element.waarde}`);
}

function tekstVan(waarden: Record<string, unknown>, sleutel: string): string | undefined {
  const waarde = waarden[sleutel];
  return typeof waarde === "string" ? waarde : undefined;
}

function getalVan(waarden: Record<string, unknown>, sleutel: string): number | undefined {
  const waarde = waarden[sleutel];
  return typeof waarde === "number" && Number.isFinite(waarde) ? waarde : undefined;
}

/**
 * Parseert een `.widm`-bestand. De parser gooit nooit: elke fout wordt een
 * diagnose met regelnummer. Een onbekende tool of sleutel is een waarschuwing.
 */
export function parseWidm(tekst: string, opties: WidmOpties = {}): WidmResultaat {
  const meld: DiagnoseMelder = (ernst, regel, code, bericht, extra) => {
    const diagnose: WidmDiagnose = {
      ernst,
      regel: Math.max(1, regel),
      code,
      bericht,
      ...(extra?.hint ? { hint: extra.hint } : {}),
      ...(extra?.voorbeeld ? { voorbeeld: extra.voorbeeld } : {}),
    };
    diagnoses.push(diagnose);
  };

  const diagnoses: WidmDiagnose[] = [];
  const pakket = leegPakket();
  const bron = typeof tekst === "string" ? tekst : "";
  const genormaliseerd = bron.replace(/\r\n?/g, "\n").replace(/^\uFEFF/, "");

  const bytes = new TextEncoder().encode(genormaliseerd).byteLength;
  if (bytes > MAX_BYTES) {
    meld(
      "fout",
      1,
      "LIMIET",
      t("diagnose.LIMIET.bytes", {
        waarde: (bytes / 1_000_000).toFixed(1),
        maximum: 2,
      }),
      { hint: t("diagnose.LIMIET.hint") },
    );
    return maakResultaat(pakket, diagnoses);
  }

  const aantalRegels = (
    genormaliseerd.endsWith("\n") ? genormaliseerd.slice(0, -1) : genormaliseerd
  ).split("\n").length;
  if (aantalRegels > MAX_REGELS) {
    meld(
      "fout",
      1,
      "LIMIET",
      t("diagnose.LIMIET.regels", {
        waarde: aantalRegels,
        maximum: "2.000",
      }),
      { hint: t("diagnose.LIMIET.hint") },
    );
    return maakResultaat(pakket, diagnoses);
  }

  if (!genormaliseerd.trim()) {
    meld("fout", 1, "LEEG", t("diagnose.LEEG"));
    return maakResultaat(pakket, diagnoses);
  }

  const elementen = leesElementen(genormaliseerd, meld);
  const pakketDoel: Doel = { waarden: {}, extra: {} };
  let sectie: Sectie | null = null;
  let onbekendeSectie: WidmExtraSectie | null = null;
  let pakketGezien = false;
  let spelersGezien = false;
  let molGezien = false;
  let opdrachtenGezien = false;

  let huidigeSpeler: WidmSpeler | null = null;
  let spelerDoel: Doel | null = null;
  let spelerOverslaan = false;
  let huidigeOpdracht: WidmOpdracht | null = null;
  let opdrachtDoel: Doel | null = null;
  let huidigeTool: WidmTool | null = null;
  let huidigRecord: WidmRecord | null = null;
  let recordOverslaan = false;
  let negeerSleutels = false;
  let sectieGeweigerd = false;
  let molRegel = 0;
  let pakketRegel = 0;
  let recordTeller = 0;
  const regelVan = new WeakMap<object, number>();

  const schemaVoor = (type: string): ToolSchema | undefined =>
    opties.schemas?.[type] ?? formaatSchema(type);

  const maakImplicieteOpdracht = (regel: number): WidmOpdracht => {
    const opdracht: WidmOpdracht = {
      id: uniekId(
        "hele-avond",
        new Set(pakket.opdrachten.map((item) => item.id)),
      ),
      naam: "Hele avond",
      tools: [],
      extra: {},
    };
    regelVan.set(opdracht, regel);
    pakket.opdrachten.push(opdracht);
    opdrachtDoel = { waarden: {}, extra: opdracht.extra };
    return opdracht;
  };

  const maakTool = (element: ElementKop): WidmTool | null => {
    if (!huidigeOpdracht) huidigeOpdracht = maakImplicieteOpdracht(element.regel);
    const opdracht = huidigeOpdracht;

    const { type: typeTekst, naam: instantieNaam } = splitsType(element.tekst);
    const gezocht = normaliseer(typeTekst);

    let type: string | undefined = TOOLNAMEN[gezocht];
    let typeNaam: string | undefined = type ? FORMAAT_NAMEN[type as keyof typeof FORMAAT_NAMEN] : undefined;

    if (!type) {
      for (const [id, naam] of Object.entries(opties.toolNamen ?? {})) {
        if (normaliseer(id) === gezocht || normaliseer(naam) === gezocht) {
          type = id;
          typeNaam = naam;
          break;
        }
      }
    }
    if (!type) {
      for (const id of Object.keys(opties.schemas ?? {})) {
        if (normaliseer(id) === gezocht) {
          type = id;
          typeNaam = id;
          break;
        }
      }
    }

    let schema: ToolSchema | undefined;
    if (type) {
      schema = schemaVoor(type);
      typeNaam ??= type;
    } else {
      const optiesNamen = [
        ...Object.values(FORMAAT_NAMEN),
        ...Object.values(opties.toolNamen ?? {}),
        ...Object.keys(opties.schemas ?? {}),
      ];
      const hint = suggereer(typeTekst, optiesNamen);
      meld(
        "waarschuwing",
        element.regel,
        "ONBEKENDE_TOOL",
        huidigeOpdracht
          ? t("diagnose.ONBEKENDE_TOOL.inOpdracht", {
              tool: typeTekst,
              opdracht: huidigeOpdracht.naam,
            })
          : t("diagnose.ONBEKENDE_TOOL", { tool: typeTekst }),
        hint
          ? {
              hint: t("diagnose.ONBEKENDE_TOOL.hint", { hint }),
              voorbeeld: `### ${hint}`,
            }
          : { hint: t("diagnose.ONBEKENDE_TOOL.bewaard") },
      );
      type = maakId(typeTekst);
      typeNaam = typeTekst;
    }

    if (
      M21_TOOLS.has(type) &&
      pakket.opdrachten.some((item) =>
        item.tools.some((tool) => tool.type === type),
      )
    ) {
      meld(
        "fout",
        element.regel,
        "DUBBELE_TOOL",
        t("diagnose.DUBBELE_TOOL", { tool: typeNaam ?? type }),
        { hint: t("diagnose.DUBBELE_TOOL.hint") },
      );
    }

    const id = uniekId(
      maakId(type),
      new Set(opdracht.tools.map((tool) => tool.id)),
    );
    const tool: WidmTool = {
      id,
      type,
      typeNaam,
      naam: instantieNaam ?? typeNaam,
      waarden: {},
      records: [],
      extra: {},
    };
    regelVan.set(tool, element.regel);
    opdracht.tools.push(tool);
    return tool;
  };

  const maakRecord = (element: ElementKop): WidmRecord | null => {
    const tool = huidigeTool;
    if (!tool) return null;
    const schema = schemaVoor(tool.type);

    // Een onbekende tool heeft nog geen schema. Bewaar zijn records als
    // generieke records, zodat een nieuwer bestand of een pakkettool zonder
    // geladen code niet stil data verliest.
    if (!schema) {
      const naam = element.tekst.trim();
      if (!naam) {
        meld("fout", element.regel, "LEGE_NAAM", t("diagnose.LEGE_NAAM", { soort: "record" }), {
          hint: t("diagnose.LEGE_NAAM.hint"),
          voorbeeld: "#### Mijn record",
        });
        return null;
      }
      if (tool.records.some((record) => zelfde(record.naam, naam))) {
        meld(
          "waarschuwing",
          element.regel,
          "DUBBELE_NAAM",
          t("diagnose.DUBBELE_NAAM", { naam, context: tool.naam }),
          { hint: t("diagnose.DUBBELE_NAAM.hint") },
        );
        return null;
      }
      recordTeller += 1;
      if (recordTeller > MAX_RECORDS) {
        meld(
          "fout",
          element.regel,
          "LIMIET",
          t("diagnose.LIMIET.records", { maximum: MAX_RECORDS }),
        );
        return null;
      }
      const record: WidmRecord = {
        soort: "record",
        naam,
        waarden: {},
        extra: {},
      };
      regelVan.set(record, element.regel);
      tool.records.push(record);
      return record;
    }

    const soorten = Object.entries(schema.records);

    if (soorten.length === 0) {
      meld(
        "fout",
        element.regel,
        "GEEN_EIGENSCHAPSSOORT",
        t("diagnose.GEEN_EIGENSCHAPSSOORT", { tool: tool.naam }),
        {
          hint: t("diagnose.GEEN_EIGENSCHAPSSOORT.hint"),
        },
      );
      return null;
    }

    const dubbel = splitsType(element.tekst);
    let soortKey = soorten[0]?.[0] ?? "record";
    let recordSchema = soorten[0]?.[1];
    let naam = element.tekst;

    if (soorten.length > 1) {
      const gevonden = soorten.find(
        ([key, schema]) =>
          normaliseer(key) === normaliseer(dubbel.type) ||
          normaliseer(schema.starter) === normaliseer(dubbel.type),
      );
      if (gevonden && dubbel.naam) {
        soortKey = gevonden[0];
        recordSchema = gevonden[1];
        naam = dubbel.naam;
      } else {
        const starters = soorten.map(([, schema]) => schema.starter).join(", ");
        meld(
          "waarschuwing",
          element.regel,
          "EIGENSCHAPSSOORT_NODIG",
          t("diagnose.EIGENSCHAPSSOORT_NODIG", { tool: tool.naam }),
          {
            hint: t("diagnose.EIGENSCHAPSSOORT_NODIG.hint", { starters }),
            voorbeeld: `#### ${soorten[0]?.[1]?.starter ?? "Soort"}: ${element.tekst}`,
          },
        );
      }
    } else if (recordSchema && dubbel.naam) {
      if (normaliseer(dubbel.type) === normaliseer(recordSchema.starter)) {
        naam = dubbel.naam;
      }
    }

    const schoneNaam = naam.trim();
    if (!schoneNaam) {
      meld(
        "fout",
        element.regel,
        "LEGE_NAAM",
        t("diagnose.LEGE_NAAM", {
          soort: recordSchema?.starter ?? "record",
        }),
        {
          hint: t("diagnose.LEGE_NAAM.hint"),
          voorbeeld: `#### ${recordSchema?.starter ?? "Naam"}: Mijn naam`,
        },
      );
      return null;
    }

    if (
      tool.records.some(
        (record) =>
          record.soort === soortKey && zelfde(record.naam, schoneNaam),
      )
    ) {
      meld(
        "waarschuwing",
        element.regel,
        "DUBBELE_NAAM",
        t("diagnose.DUBBELE_NAAM", {
          naam: schoneNaam,
          context: tool.naam,
        }),
        { hint: t("diagnose.DUBBELE_NAAM.hint") },
      );
      return null;
    }

    recordTeller += 1;
    if (recordTeller > MAX_RECORDS) {
      meld(
        "fout",
        element.regel,
        "LIMIET",
        t("diagnose.LIMIET.records", { maximum: MAX_RECORDS }),
      );
      return null;
    }

    const record: WidmRecord = {
      soort: soortKey,
      naam: schoneNaam,
      waarden: {},
      extra: {},
    };
    regelVan.set(record, element.regel);
    tool.records.push(record);
    return record;
  };

  for (const element of elementen) {
    if (element.soort === "kop") {
      negeerSleutels = false;

      if (element.niveau === 1) {
        sectieGeweigerd = false;
        huidigeSpeler = null;
        spelerDoel = null;
        spelerOverslaan = false;
        huidigeOpdracht = null;
        opdrachtDoel = null;
        huidigeTool = null;
        huidigRecord = null;
        recordOverslaan = false;
        onbekendeSectie = null;

        const woord = normaliseer(element.tekst);
        if (woord === "pakket") {
          sectie = "pakket";
          pakketRegel = element.regel;
          if (pakketGezien) {
            meld(
              "waarschuwing",
              element.regel,
              "DUBBELE_SECTIE",
              t("diagnose.DUBBELE_SECTIE.pakket"),
            );
          }
          pakketGezien = true;
          continue;
        }
        if (woord === "spelers" || woord === "speler") {
          sectie = "spelers";
          if (spelersGezien) {
            meld(
              "waarschuwing",
              element.regel,
              "DUBBELE_SECTIE",
              t("diagnose.DUBBELE_SECTIE.spelers"),
            );
          }
          spelersGezien = true;
          continue;
        }
        if (woord === "mol") {
          sectie = "mol";
          if (molGezien) {
            meld(
              "waarschuwing",
              element.regel,
              "DUBBELE_SECTIE",
              t("diagnose.DUBBELE_SECTIE.mol"),
            );
          }
          molGezien = true;
          continue;
        }
        if (woord === "opdrachten" || woord === "opdracht") {
          sectie = "opdrachten";
          if (opdrachtenGezien) {
            meld(
              "waarschuwing",
              element.regel,
              "DUBBELE_SECTIE",
              t("diagnose.DUBBELE_SECTIE.opdrachten"),
            );
          }
          opdrachtenGezien = true;
          continue;
        }

        sectie = "onbekend";
        onbekendeSectie = { titel: element.tekst, regels: [] };
        pakket.extraSecties.push(onbekendeSectie);
        const hint = suggereer(element.tekst, [
          "Pakket",
          "Spelers",
          "Mol",
          "Opdrachten",
        ]);
        meld(
          "waarschuwing",
          element.regel,
          "ONBEKENDE_SECTIE",
          t("diagnose.ONBEKENDE_SECTIE", { titel: element.tekst }),
          hint
            ? {
                hint: t("diagnose.ONBEKENDE_SECTIE.hint", { hint }),
                voorbeeld: `# ${hint}`,
              }
            : undefined,
        );
        continue;
      }

      if (sectie === "onbekend") {
        if (onbekendeSectie) bewaarKop(onbekendeSectie, element.niveau, element.tekst);
        continue;
      }

      if (element.niveau === 2) {
        if (sectie === "spelers") {
          const dubbel = splitsType(element.tekst);
          const naam =
            dubbel.naam && normaliseer(dubbel.type) === "speler"
              ? dubbel.naam
              : element.tekst.trim();
          if (!naam) {
            meld("fout", element.regel, "LEGE_NAAM", t("diagnose.LEGE_NAAM", { soort: "speler" }), {
              hint: t("diagnose.LEGE_NAAM.hint"),
            });
            continue;
          }
          const bestaand = pakket.spelers.find((speler) => zelfde(speler.naam, naam));
          if (bestaand) {
            meld(
              "waarschuwing",
              element.regel,
              "DUBBELE_NAAM",
              t("diagnose.DUBBELE_NAAM", { naam, context: "de spelers" }),
              { hint: t("diagnose.DUBBELE_NAAM.hint") },
            );
            huidigeSpeler = null;
            spelerDoel = null;
            spelerOverslaan = true;
            continue;
          }
          const speler: WidmSpeler = { naam, extra: {} };
          pakket.spelers.push(speler);
          huidigeSpeler = speler;
          spelerDoel = { waarden: {}, extra: speler.extra };
          spelerOverslaan = false;
          continue;
        }

        if (sectie === "mol") {
          if (pakket.mol && !zelfde(pakket.mol, element.tekst)) {
            meld(
              "waarschuwing",
              element.regel,
              "DUBBELE_MOL",
              t("diagnose.DUBBELE_MOL", {
                oud: pakket.mol,
                nieuw: element.tekst,
              }),
            );
          }
          pakket.mol = element.tekst.trim();
          molRegel = element.regel;
          continue;
        }

        if (sectie === "opdrachten") {
          sectieGeweigerd = false;
          const dubbel = splitsType(element.tekst);
          const naam =
            dubbel.naam && normaliseer(dubbel.type) === "opdracht"
              ? dubbel.naam
              : element.tekst.trim();
          if (!naam) {
            meld("fout", element.regel, "LEGE_NAAM", t("diagnose.LEGE_NAAM", { soort: "opdracht" }), {
              hint: t("diagnose.LEGE_NAAM.hint"),
            });
            huidigeOpdracht = null;
            opdrachtDoel = null;
            huidigeTool = null;
            huidigRecord = null;
            sectieGeweigerd = true;
            continue;
          }
          if (pakket.opdrachten.length >= MAX_OPDRACHTEN) {
            meld(
              "fout",
              element.regel,
              "LIMIET",
              t("diagnose.LIMIET.opdrachten", { maximum: MAX_OPDRACHTEN }),
            );
            huidigeOpdracht = null;
            opdrachtDoel = null;
            huidigeTool = null;
            huidigRecord = null;
            sectieGeweigerd = true;
            continue;
          }
          const opdracht: WidmOpdracht = {
            id: uniekId(
              maakId(naam),
              new Set(pakket.opdrachten.map((item) => item.id)),
            ),
            naam,
            tools: [],
            extra: {},
          };
          regelVan.set(opdracht, element.regel);
          pakket.opdrachten.push(opdracht);
          huidigeOpdracht = opdracht;
          opdrachtDoel = { waarden: {}, extra: opdracht.extra };
          huidigeTool = null;
          huidigRecord = null;
          continue;
        }

        meld(
          "fout",
          element.regel,
          "SUBHEADER_NIET_TOEGESTAAN",
          sectie === "pakket"
            ? t("diagnose.SUBHEADER_NIET_TOEGESTAAN.pakket")
            : t("diagnose.SUBHEADER_NIET_TOEGESTAAN.sectie"),
          { hint: t("diagnose.SUBHEADER_NIET_TOEGESTAAN.hint") },
        );
        continue;
      }

      if (element.niveau === 3) {
        if (sectie === "opdrachten") {
          if (sectieGeweigerd) {
            huidigeTool = null;
            continue;
          }
          huidigeTool = maakTool(element);
          huidigRecord = null;
          recordOverslaan = false;
          continue;
        }
        meld(
          "fout",
          element.regel,
          "SUBHEADER_ZONDER_HEADER",
          t("diagnose.SUBHEADER_ZONDER_HEADER", {
            soort: "toolkop",
            ouder: "opdracht",
          }),
          {
            hint: t("diagnose.SUBHEADER_ZONDER_HEADER.hint"),
            voorbeeld: "# Opdrachten\n## Het gemeentehuis\n### Timer",
          },
        );
        continue;
      }

      if (element.niveau === 4) {
        if (sectie === "opdrachten") {
          if (sectieGeweigerd) {
            huidigRecord = null;
            continue;
          }
          if (!huidigeTool) {
            meld(
              "fout",
              element.regel,
              "SUBHEADER_ZONDER_HEADER",
              t("diagnose.SUBHEADER_ZONDER_HEADER", {
                soort: "recordkop",
                ouder: "tool",
              }),
              {
                hint: t("diagnose.SUBHEADER_ZONDER_HEADER.hint"),
                voorbeeld: "### Test\n#### Wie is de mol?",
              },
            );
            continue;
          }
          if (recordOverslaan) continue;
          const record = maakRecord(element);
          huidigRecord = record;
          recordOverslaan = record === null;
          continue;
        }
        meld(
          "fout",
          element.regel,
          "TE_DIEP",
          t("diagnose.TE_DIEP.sectie"),
        );
        continue;
      }

      meld(
        "fout",
        element.regel,
        "TE_DIEP",
        t("diagnose.TE_DIEP.niveaus"),
        { hint: t("diagnose.TE_DIEP.hint") },
      );
      negeerSleutels = true;
      continue;
    }

    if (negeerSleutels || sectieGeweigerd) continue;
    if (sectie === "onbekend") {
      if (onbekendeSectie) bewaarSleutel(onbekendeSectie, element);
      continue;
    }
    if (!sectie) {
      meld(
        "fout",
        element.regel,
        "SUBHEADER_ZONDER_SECTIE",
        t("diagnose.SUBHEADER_ZONDER_SECTIE"),
        {
          hint: t("diagnose.SUBHEADER_ZONDER_SECTIE.hint"),
          voorbeeld: "# Pakket\nNaam => Mijn avond",
        },
      );
      continue;
    }

    if (sectie === "pakket") {
      verwerkVelden(
        PAKKET_VELDEN,
        pakketDoel,
        element.sleutel,
        element.waarde,
        element.regel,
        "Pakket",
        meld,
      );
      continue;
    }

    if (sectie === "spelers") {
      if (!huidigeSpeler || !spelerDoel) {
        if (spelerOverslaan) continue;
        meld(
          "fout",
          element.regel,
          "SUBHEADER_NODIG",
          t("diagnose.SUBHEADER_NODIG", { soort: "speler" }),
          {
            hint: t("diagnose.SUBHEADER_NODIG.hint"),
            voorbeeld: "# Spelers\n## Tiamo\nKleur => groen",
          },
        );
        continue;
      }
      if (spelerOverslaan) continue;
      verwerkVelden(
        SPELER_VELDEN,
        spelerDoel,
        element.sleutel,
        element.waarde,
        element.regel,
        `speler ${huidigeSpeler.naam}`,
        meld,
      );
      pasSpelerToe(huidigeSpeler, spelerDoel);
      continue;
    }

    if (sectie === "mol") {
      if (normaliseer(element.sleutel) === "naam") {
        if (pakket.mol && !zelfde(pakket.mol, element.waarde)) {
          meld(
            "waarschuwing",
            element.regel,
            "DUBBELE_MOL",
            t("diagnose.DUBBELE_MOL", {
              oud: pakket.mol,
              nieuw: element.waarde,
            }),
          );
        }
        pakket.mol = element.waarde.trim();
        molRegel = element.regel;
      } else {
        meld(
          "waarschuwing",
          element.regel,
          "ONBEKENDE_SLEUTEL",
          t("diagnose.ONBEKENDE_SLEUTEL", {
            sleutel: element.sleutel,
            context: "Mol",
          }),
          { hint: t("diagnose.ONBEKENDE_SLEUTEL.molHint") },
        );
      }
      continue;
    }

    if (sectie === "opdrachten") {
      if (huidigRecord) {
        const tool = huidigeTool;
        const schema = tool ? schemaVoor(tool.type) : undefined;
        const recordSchema: RecordSchema | undefined =
          schema?.records[huidigRecord.soort];
        if (!recordSchema) {
          huidigRecord.extra[element.sleutel] = element.waarde;
          continue;
        }
        verwerkVelden(
          recordSchema.velden,
          huidigRecord,
          element.sleutel,
          element.waarde,
          element.regel,
          `${recordSchema.starter} "${huidigRecord.naam}"`,
          meld,
        );
        continue;
      }

      if (recordOverslaan) continue;

      if (huidigeTool && !recordOverslaan) {
        const schema = schemaVoor(huidigeTool.type);
        if (!schema) {
          huidigeTool.extra[element.sleutel] = element.waarde;
          continue;
        }
        verwerkVelden(
          schema.sleutels,
          huidigeTool,
          element.sleutel,
          element.waarde,
          element.regel,
          huidigeTool.naam,
          meld,
        );
        continue;
      }

      if (!huidigeOpdracht || !opdrachtDoel) {
        meld(
          "fout",
          element.regel,
          "SUBHEADER_NODIG",
          t("diagnose.SUBHEADER_NODIG", { soort: "opdracht" }),
          {
            hint: t("diagnose.SUBHEADER_NODIG.hint"),
            voorbeeld: "# Opdrachten\n## Het gemeentehuis\n### Timer",
          },
        );
        continue;
      }
      verwerkVelden(
        OPDRACHT_VELDEN,
        opdrachtDoel,
        element.sleutel,
        element.waarde,
        element.regel,
        `opdracht ${huidigeOpdracht.naam}`,
        meld,
      );
      pasOpdrachtToe(huidigeOpdracht, opdrachtDoel);
    }
  }

  if (!pakketGezien) {
    meld(
      "fout",
      1,
      "GEEN_PAKKET",
      t("diagnose.GEEN_PAKKET"),
      {
        hint: t("diagnose.GEEN_PAKKET.hint"),
        voorbeeld: "# Pakket\nNaam => Mijn avond",
      },
    );
  }

  // Pas de pakketvelden toe; defaults vullen wat ontbreekt.
  const pakketWaarden = pakketDoel.waarden;
  const naam = tekstVan(pakketWaarden, "naam")?.trim() ?? "";
  pakket.naam = naam || "Naamloos pakket";
  if (!naam) {
    meld(
      "fout",
      pakketRegel || 1,
      "VERPLICHT_VELD",
      t("diagnose.VERPLICHT_VELD", {
        context: "het pakket",
        label: "Naam",
      }),
      {
        hint: t("diagnose.VERPLICHT_VELD.hint"),
        voorbeeld: "# Pakket\nNaam => Mijn avond",
      },
    );
  }

  pakket.versie = getalVan(pakketWaarden, "versie") ?? 1;
  if (pakket.versie > 1) {
    meld(
      "waarschuwing",
      pakketRegel || 1,
      "TOEKOMSTIGE_VERSIE",
      t("diagnose.TOEKOMSTIGE_VERSIE", { versie: pakket.versie }),
      { hint: t("diagnose.TOEKOMSTIGE_VERSIE.hint") },
    );
  }

  pakket.thema = tekstVan(pakketWaarden, "thema")?.trim() || "basis";
  const taal = tekstVan(pakketWaarden, "taal")?.trim().toLowerCase();
  if (taal) pakket.taal = taal.split(/[-_]/)[0];
  const groep = tekstVan(pakketWaarden, "groep")?.trim();
  if (groep) pakket.groep = groep;
  const spelleider = tekstVan(pakketWaarden, "spelleider")?.trim();
  if (spelleider) pakket.spelleider = spelleider;
  const hostcode = tekstVan(pakketWaarden, "hostcode")?.trim();
  if (hostcode) {
    if (/^\d{4}$/.test(hostcode)) {
      pakket.hostcode = hostcode;
    } else {
      meld(
        "waarschuwing",
        pakketRegel || 1,
        "ONGELDIGE_HOSTCODE",
        t("diagnose.ONGELDIGE_HOSTCODE"),
        {
          hint: t("diagnose.ONGELDIGE_HOSTCODE.hint"),
          voorbeeld: "Hostcode => 1234",
        },
      );
    }
  }
  const beschrijving = tekstVan(pakketWaarden, "beschrijving");
  if (beschrijving) pakket.beschrijving = beschrijving;
  const aantalSpelers = getalVan(pakketWaarden, "aantalspelers");
  if (aantalSpelers !== undefined) pakket.aantalSpelers = aantalSpelers;
  const duur = getalVan(pakketWaarden, "duur");
  if (duur !== undefined) pakket.duur = duur;
  const bijgewerkt = tekstVan(pakketWaarden, "bijgewerkt")?.trim();
  if (bijgewerkt) {
    pakket.bijgewerkt = bijgewerkt;
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(bijgewerkt) ||
      Number.isNaN(Date.parse(bijgewerkt))
    ) {
      meld(
        "waarschuwing",
        pakketRegel || 1,
        "ONGELDIGE_DATUM",
        t("diagnose.ONGELDIGE_DATUM", { datum: bijgewerkt }),
        { voorbeeld: "Bijgewerkt => 2026-12-06" },
      );
    }
  }
  pakket.extra = pakketDoel.extra;

  // Een korte spelerslijst in het pakketblok is gelijk aan # Spelers.
  const spelersUitPakket = pakketWaarden.spelers;
  if (Array.isArray(spelersUitPakket)) {
    for (const ruw of spelersUitPakket) {
      const spelerNaam = String(ruw).trim();
      if (!spelerNaam) continue;
      if (pakket.spelers.some((speler) => zelfde(speler.naam, spelerNaam))) {
        continue;
      }
      pakket.spelers.push({ naam: spelerNaam, extra: {} });
    }
  }

  // De mol mag in het pakketblok staan of bij een speler met Mol => Ja.
  const molUitPakket = tekstVan(pakketWaarden, "mol")?.trim();
  if (molUitPakket) {
    if (pakket.mol && !zelfde(pakket.mol, molUitPakket)) {
      meld(
        "waarschuwing",
        pakketRegel || 1,
        "DUBBELE_MOL",
        t("diagnose.DUBBELE_MOL", {
          oud: pakket.mol,
          nieuw: molUitPakket,
        }),
      );
    }
    pakket.mol = molUitPakket;
    molRegel = pakketRegel || 1;
  }
  const gemarkeerdeMol = pakket.spelers.find((speler) => speler.mol === true);
  if (gemarkeerdeMol) {
    if (pakket.mol && !zelfde(pakket.mol, gemarkeerdeMol.naam)) {
      meld(
        "waarschuwing",
        pakketRegel || 1,
        "DUBBELE_MOL",
        t("diagnose.DUBBELE_MOL", {
          oud: pakket.mol,
          nieuw: gemarkeerdeMol.naam,
        }),
      );
    }
    pakket.mol = gemarkeerdeMol.naam;
    molRegel = pakketRegel || 1;
  }

  // Verwijzingen en verplichte velden controleren.
  if (pakket.mol) {
    const gevonden = pakket.spelers.find((speler) =>
      zelfde(speler.naam, pakket.mol ?? ""),
    );
    if (!gevonden) {
      meld(
        "fout",
        molRegel || 1,
        "MOL_NIET_GEVONDEN",
        t("diagnose.MOL_NIET_GEVONDEN", { naam: pakket.mol }),
        {
          hint: t("diagnose.MOL_NIET_GEVONDEN.hint"),
          voorbeeld: `# Spelers\n## ${pakket.mol}`,
        },
      );
    } else {
      pakket.mol = gevonden.naam;
    }
  }

  if (
    pakket.aantalSpelers !== undefined &&
    pakket.aantalSpelers !== pakket.spelers.length
  ) {
    meld(
      "waarschuwing",
      pakketRegel || 1,
      "AANTAL_SPELERS",
      t("diagnose.AANTAL_SPELERS", {
        aantal: pakket.aantalSpelers,
        spelers: pakket.spelers.length,
      }),
      { hint: t("diagnose.AANTAL_SPELERS.hint") },
    );
  }

  for (const opdracht of pakket.opdrachten) {
    for (const tool of opdracht.tools) {
      const schema = schemaVoor(tool.type);
      if (!schema) continue;

      const volgorde = tool.waarden.volgorde;
      if (Array.isArray(volgorde)) {
        for (const verwijzing of volgorde) {
          if (typeof verwijzing !== "string" || !verwijzing.trim()) continue;
          const bestaat = tool.records.some((record) =>
            zelfde(record.naam, verwijzing),
          );
          if (!bestaat) {
            meld(
              "waarschuwing",
              regelVan.get(tool) ?? 1,
              "VERWIJZING_NIET_GEVONDEN",
              t("diagnose.VERWIJZING_NIET_GEVONDEN", {
                verwijzing,
                tool: tool.naam,
              }),
              {
                hint: t("diagnose.VERWIJZING_NIET_GEVONDEN.hint", {
                  namen:
                    tool.records.map((record) => record.naam).join(", ") ||
                    "(geen)",
                }),
                voorbeeld: `#### ${verwijzing}`,
              },
            );
          }
        }
      }

      for (const record of tool.records) {
        const recordSchema = schema.records[record.soort];
        if (!recordSchema) continue;

        for (const [sleutel, veld] of Object.entries(recordSchema.velden)) {
          if (veld.verplicht && record.waarden[sleutel] === undefined) {
            meld(
              "fout",
              regelVan.get(record) ?? 1,
              "VERPLICHT_VELD",
              t("diagnose.VERPLICHT_VELD", {
                context: `${recordSchema.starter} "${record.naam}"`,
                label: veld.label,
              }),
              { voorbeeld: `${veld.label} => …` },
            );
          }
        }

        if (tool.type === "test") {
          const antwoorden = record.waarden.antwoorden;
          const correct = record.waarden.correct;
          const type = record.waarden.type;
          if (
            Array.isArray(antwoorden) &&
            antwoorden.length > 0 &&
            typeof correct === "string" &&
            type !== "Getal" &&
            type !== "Tekst" &&
            !antwoorden.some(
              (antwoord) =>
                typeof antwoord === "string" && zelfde(antwoord, correct),
            )
          ) {
            meld(
              "waarschuwing",
              regelVan.get(record) ?? 1,
              "ANTWOORD_NIET_IN_LIJST",
              t("diagnose.ANTWOORD_NIET_IN_LIJST", { antwoord: correct }),
              {
                hint: t("diagnose.ANTWOORD_NIET_IN_LIJST.hint"),
                voorbeeld: `Correct => ${String(antwoorden[0] ?? "…")}`,
              },
            );
          }
        }
      }

      for (const [sleutel, veld] of Object.entries(schema.sleutels)) {
        if (veld.verplicht && tool.waarden[sleutel] === undefined) {
          meld(
            "fout",
            regelVan.get(tool) ?? 1,
            "VERPLICHT_VELD",
            t("diagnose.VERPLICHT_VELD", {
              context: tool.naam,
              label: veld.label,
            }),
            { voorbeeld: `${veld.label} => …` },
          );
        }
      }

      // Een code heeft eigen regels tussen Code, Velden en Samenvoegen. Die
      // horen bij het formaat, niet pas bij de tool, zodat een tikfout al in
      // de editor een fout met regelnummer geeft.
      if (tool.type === "code") {
        const slotNamen = tool.records
          .filter((record) => record.soort === "slot")
          .map((record) => record.naam);
        for (const record of tool.records) {
          if (record.soort !== "slot") continue;
          const volgende = record.waarden.volgende;
          if (
            typeof volgende === "string" &&
            volgende.trim() &&
            !slotNamen.some((naam) => zelfde(naam, volgende))
          ) {
            meld(
              "fout",
              regelVan.get(record) ?? 1,
              "VERWIJZING_NIET_GEVONDEN",
              `Het volgende slot "${volgende}" bestaat niet in deze code.`,
              {
                hint: `Kies een van: ${slotNamen.join(", ") || "(geen)"}.`,
                voorbeeld: `Volgende => ${slotNamen[0] ?? "…"}`,
              },
            );
          }
          for (const probleem of codeRecordProblemen(record.waarden)) {
            meld(
              "fout",
              regelVan.get(record) ?? 1,
              "CODE_COMBINATIE",
              probleem,
              { voorbeeld: "Velden => 2\nCode => eerste | tweede" },
            );
          }
        }
      }
    }
  }

  return maakResultaat(pakket, diagnoses);
}

function maakResultaat(
  pakket: WidmPakket,
  diagnoses: WidmDiagnose[],
): WidmResultaat {
  let tools = 0;
  let records = 0;
  for (const opdracht of pakket.opdrachten) {
    tools += opdracht.tools.length;
    for (const tool of opdracht.tools) records += tool.records.length;
  }

  return {
    pakket,
    diagnoses,
    samenvatting: {
      spelers: pakket.spelers.length,
      opdrachten: pakket.opdrachten.length,
      tools,
      records,
      fouten: diagnoses.filter((item) => item.ernst === "fout").length,
      waarschuwingen: diagnoses.filter((item) => item.ernst === "waarschuwing")
        .length,
      tips: diagnoses.filter((item) => item.ernst === "tip").length,
    },
  };
}
