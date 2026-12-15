import { t } from "../../i18n";
import { codeRecordProblemen } from "../code-controle";
import { zelfde } from "../normaliseer";
import { getalVan, tekstVan } from "./elementen";
import type { DiagnoseMelder, WidmDiagnose, WidmPakket, WidmResultaat } from "../types";
import type { ToolSchema } from "../../types";
import type { Doel } from "./elementen";
import { maakResultaat } from "./resultaat";

export interface AfrondContext {
  pakket: WidmPakket;
  diagnoses: WidmDiagnose[];
  meld: DiagnoseMelder;
  pakketDoel: Doel;
  pakketGezien: boolean;
  pakketRegel: number;
  molRegel: number;
  schemaVoor: (type: string) => ToolSchema | undefined;
  regelVan: WeakMap<object, number>;
}

export function rondAf(ctx: AfrondContext): WidmResultaat {
  const { pakket, diagnoses, meld, pakketDoel, pakketGezien, pakketRegel, schemaVoor, regelVan } = ctx;
  let { molRegel } = ctx;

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
  const digitaleTools = pakketWaarden.digitaletools;
  if (typeof digitaleTools === "boolean") {
    pakket.digitaleTools = digitaleTools;
  }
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
