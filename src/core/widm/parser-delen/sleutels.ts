import { t } from "../../i18n";
import type { RecordSchema, ToolSchema } from "../../types";
import { normaliseer, zelfde } from "../normaliseer";
import { OPDRACHT_VELDEN, PAKKET_VELDEN, SPELER_VELDEN } from "../schemas";
import type { DiagnoseMelder, Sectie, WidmExtraSectie, WidmOpdracht, WidmPakket, WidmRecord, WidmSpeler, WidmTool } from "../types";
import { bewaarSleutel, pasOpdrachtToe, pasSpelerToe, verwerkVelden, type Doel, type ElementSleutel } from "./elementen";

/** Sleutels van het oude Biecht-blok dat vragen aan de mol stelde. */
const OUDE_VERHOOR_SLEUTELS = new Set([
  "modus",
  "liegen",
  "kosten",
  "betaal",
  "hint",
  "maxvragen",
]);

export interface SleutelContext {
  sectie: Sectie | null;
  onbekendeSectie: WidmExtraSectie | null;
  pakket: WidmPakket;
  pakketDoel: Doel;
  huidigeSpeler: WidmSpeler | null;
  spelerDoel: Doel | null;
  spelerOverslaan: boolean;
  huidigRecord: WidmRecord | null;
  huidigeTool: WidmTool | null;
  schemaVoor: (type: string) => ToolSchema | undefined;
  recordOverslaan: boolean;
  huidigeOpdracht: WidmOpdracht | null;
  opdrachtDoel: Doel | null;
  molRegel: number;
  meld: DiagnoseMelder;
}

export function verwerkSleutel(
  ctx: SleutelContext,
  element: ElementSleutel,
): { gehad: boolean; molRegel: number } {
  const { sectie, onbekendeSectie, pakket, pakketDoel, huidigeSpeler, spelerDoel, spelerOverslaan, huidigRecord, huidigeTool, schemaVoor, recordOverslaan, huidigeOpdracht, opdrachtDoel, meld } = ctx;
  let molRegel = ctx.molRegel;

    if (sectie === "onbekend") {
      if (onbekendeSectie) bewaarSleutel(onbekendeSectie, element);
      return { gehad: true, molRegel };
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
      return { gehad: true, molRegel };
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
      return { gehad: true, molRegel };
    }

    if (sectie === "spelers") {
      if (!huidigeSpeler || !spelerDoel) {
        if (spelerOverslaan) return { gehad: true, molRegel };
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
        return { gehad: true, molRegel };
      }
      if (spelerOverslaan) return { gehad: true, molRegel };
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
      return { gehad: true, molRegel };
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
      return { gehad: true, molRegel };
    }

    if (sectie === "opdrachten") {
      if (huidigRecord) {
        const tool = huidigeTool;
        let schema = tool ? schemaVoor(tool.type) : undefined;
        // Een oud Biecht-blok bewaart zijn Vraag-record met het Verhoor-schema.
        if (tool?.type === "biecht" && huidigRecord.soort === "vraag") {
          schema = schemaVoor("verhoor") ?? schema;
        }
        const recordSchema: RecordSchema | undefined =
          schema?.records[huidigRecord.soort];
        if (!recordSchema) {
          huidigRecord.extra[element.sleutel] = element.waarde;
          return { gehad: true, molRegel };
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
        return { gehad: true, molRegel };
      }

      if (recordOverslaan) return { gehad: true, molRegel };

      if (huidigeTool && !recordOverslaan) {
        let schema = schemaVoor(huidigeTool.type);
        // Een oud Biecht-blok gebruikte de sleutels van Verhoor. Lees die met
        // het Verhoor-schema, zodat de waarden en hun types kloppen en het
        // bestaande pakket blijft werken.
        if (
          huidigeTool.type === "biecht" &&
          OUDE_VERHOOR_SLEUTELS.has(normaliseer(element.sleutel))
        ) {
          schema = schemaVoor("verhoor") ?? schema;
        }
        if (!schema) {
          huidigeTool.extra[element.sleutel] = element.waarde;
          return { gehad: true, molRegel };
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
        return { gehad: true, molRegel };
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
        return { gehad: true, molRegel };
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
  return { gehad: false, molRegel };
}
