import { t } from "../../i18n";
import { M21_TOOLS } from "../../m21";
import type { ToolSchema } from "../../types";
import { maakId, normaliseer, splitsType, suggereer, uniekId, zelfde } from "../normaliseer";
import { FORMAAT_NAMEN, TOOLNAMEN } from "../schemas";
import type { DiagnoseMelder, WidmOpdracht, WidmOpties, WidmPakket, WidmRecord, WidmSpeler, WidmTool } from "../types";
import { MAX_RECORDS, type Doel, type ElementKop } from "./elementen";

export interface MaakState {
  pakket: WidmPakket;
  opties: WidmOpties;
  meld: DiagnoseMelder;
  regelVan: WeakMap<object, number>;
  schemaVoor: (type: string) => ToolSchema | undefined;
  huidigeOpdracht: WidmOpdracht | null;
  opdrachtDoel: Doel | null;
  huidigeTool: WidmTool | null;
  recordTeller: number;
}

export function maakImplicieteOpdracht(state: MaakState, regel: number): WidmOpdracht {
    const opdracht: WidmOpdracht = {
      id: uniekId(
        "hele-avond",
        new Set(state.pakket.opdrachten.map((item) => item.id)),
      ),
      naam: "Hele avond",
      tools: [],
      extra: {},
    };
    state.regelVan.set(opdracht, regel);
    state.pakket.opdrachten.push(opdracht);
    state.opdrachtDoel = { waarden: {}, extra: opdracht.extra };
    return opdracht;
  };

export function maakTool(state: MaakState, element: ElementKop): WidmTool | null {
    if (!state.huidigeOpdracht) state.huidigeOpdracht = maakImplicieteOpdracht(state, element.regel);
    const opdracht = state.huidigeOpdracht;

    const { type: typeTekst, naam: instantieNaam } = splitsType(element.tekst);
    const gezocht = normaliseer(typeTekst);

    let type: string | undefined = TOOLNAMEN[gezocht];
    let typeNaam: string | undefined = type ? FORMAAT_NAMEN[type as keyof typeof FORMAAT_NAMEN] : undefined;

    if (!type) {
      for (const [id, naam] of Object.entries(state.opties.toolNamen ?? {})) {
        if (normaliseer(id) === gezocht || normaliseer(naam) === gezocht) {
          type = id;
          typeNaam = naam;
          break;
        }
      }
    }
    if (!type) {
      for (const id of Object.keys(state.opties.schemas ?? {})) {
        if (normaliseer(id) === gezocht) {
          type = id;
          typeNaam = id;
          break;
        }
      }
    }

    let schema: ToolSchema | undefined;
    if (type) {
      schema = state.schemaVoor(type);
      typeNaam ??= type;
    } else {
      const optiesNamen = [
        ...Object.values(FORMAAT_NAMEN),
        ...Object.values(state.opties.toolNamen ?? {}),
        ...Object.keys(state.opties.schemas ?? {}),
      ];
      const hint = suggereer(typeTekst, optiesNamen);
      state.meld(
        "waarschuwing",
        element.regel,
        "ONBEKENDE_TOOL",
        state.huidigeOpdracht
          ? t("diagnose.ONBEKENDE_TOOL.inOpdracht", {
              tool: typeTekst,
              opdracht: state.huidigeOpdracht.naam,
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
      state.pakket.opdrachten.some((item) =>
        item.tools.some((tool) => tool.type === type),
      )
    ) {
      state.meld(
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
    state.regelVan.set(tool, element.regel);
    opdracht.tools.push(tool);
    return tool;
  };

export function maakRecord(state: MaakState, element: ElementKop): WidmRecord | null {
    const tool = state.huidigeTool;
    if (!tool) return null;
    let schema = state.schemaVoor(tool.type);
    // Een oud Biecht-blok had Vraag-records. Lees die met het Verhoor-schema,
    // zodat de vraag en de bijbehorende velden niet verloren gaan.
    if (
      tool.type === "biecht" &&
      schema &&
      Object.keys(schema.records).length === 0 &&
      normaliseer(splitsType(element.tekst).type) === "vraag"
    ) {
      schema = state.schemaVoor("verhoor") ?? schema;
    }

    // Een onbekende tool heeft nog geen schema. Bewaar zijn records als
    // generieke records, zodat een nieuwer bestand of een pakkettool zonder
    // geladen code niet stil data verliest.
    if (!schema) {
      const naam = element.tekst.trim();
      if (!naam) {
        state.meld("fout", element.regel, "LEGE_NAAM", t("diagnose.LEGE_NAAM", { soort: "record" }), {
          hint: t("diagnose.LEGE_NAAM.hint"),
          voorbeeld: "#### Mijn record",
        });
        return null;
      }
      if (tool.records.some((record) => zelfde(record.naam, naam))) {
        state.meld(
          "waarschuwing",
          element.regel,
          "DUBBELE_NAAM",
          t("diagnose.DUBBELE_NAAM", { naam, context: tool.naam }),
          { hint: t("diagnose.DUBBELE_NAAM.hint") },
        );
        return null;
      }
      state.recordTeller += 1;
      if (state.recordTeller > MAX_RECORDS) {
        state.meld(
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
      state.regelVan.set(record, element.regel);
      tool.records.push(record);
      return record;
    }

    const soorten = Object.entries(schema.records);

    if (soorten.length === 0) {
      state.meld(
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
        state.meld(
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
      state.meld(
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
      state.meld(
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

    state.recordTeller += 1;
    if (state.recordTeller > MAX_RECORDS) {
      state.meld(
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
    state.regelVan.set(record, element.regel);
    tool.records.push(record);
    return record;
  };

