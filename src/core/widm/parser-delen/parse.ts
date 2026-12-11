import { t } from "../../i18n";
import { M21_TOOLS } from "../../m21";
import type { RecordSchema, ToolSchema, VeldDef } from "../../types";
import { maakId, normaliseer, splitsType, suggereer, uniekId, zelfde } from "../normaliseer";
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
import {
  MAX_BYTES,
  MAX_OPDRACHTEN,
  MAX_RECORDS,
  MAX_REGELS,
  bewaarKop,
  bewaarSleutel,
  getalVan,
  leegPakket,
  leesElementen,
  pasOpdrachtToe,
  pasSpelerToe,
  tekstVan,
  verwerkVelden,
  type Doel,
  type ElementKop,
  type ElementSleutel,
} from "./elementen";
import { maakImplicieteOpdracht as maakImplicieteOpdrachtUit, maakRecord as maakRecordUit, maakTool as maakToolUit, type MaakState } from "./maken";
import { controleerOmvang } from "./limieten";
import { verwerkSleutel } from "./sleutels";
import { maakResultaat } from "./resultaat";
import { rondAf } from "./afronden";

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
  const limiet = controleerOmvang(genormaliseerd, meld, pakket, diagnoses);
  if (limiet) return limiet;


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
  const maakState: MaakState = {
    pakket,
    opties,
    meld,
    regelVan,
    schemaVoor,
    huidigeOpdracht,
    opdrachtDoel,
    huidigeTool,
    recordTeller,
  };

  const maakImplicieteOpdracht = (regel: number): WidmOpdracht => {
    maakState.opdrachtDoel = opdrachtDoel;
    const opdracht = maakImplicieteOpdrachtUit(maakState, regel);
    huidigeOpdracht = maakState.huidigeOpdracht;
    opdrachtDoel = maakState.opdrachtDoel;
    return opdracht;
  };

  const maakTool = (element: ElementKop): WidmTool | null => {
    maakState.huidigeOpdracht = huidigeOpdracht;
    maakState.opdrachtDoel = opdrachtDoel;
    const tool = maakToolUit(maakState, element);
    huidigeOpdracht = maakState.huidigeOpdracht;
    opdrachtDoel = maakState.opdrachtDoel;
    return tool;
  };

  const maakRecord = (element: ElementKop): WidmRecord | null => {
    maakState.huidigeTool = huidigeTool;
    maakState.recordTeller = recordTeller;
    const record = maakRecordUit(maakState, element);
    huidigeTool = maakState.huidigeTool;
    recordTeller = maakState.recordTeller;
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

    const sleutel = verwerkSleutel(
      {
        sectie,
        onbekendeSectie,
        pakket,
        pakketDoel,
        huidigeSpeler,
        spelerDoel,
        spelerOverslaan,
        huidigRecord,
        huidigeTool,
        schemaVoor,
        recordOverslaan,
        huidigeOpdracht,
        opdrachtDoel,
        molRegel,
        meld,
      },
      element,
    );
    molRegel = sleutel.molRegel;
    if (sleutel.gehad) continue;
  }

  return rondAf({ pakket, diagnoses, meld, pakketDoel, pakketGezien, pakketRegel, molRegel, schemaVoor, regelVan });
}
