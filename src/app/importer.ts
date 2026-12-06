import { herkenBestand } from "../core/bestandsnamen";
import { t } from "../core/i18n";
import {
  laadPakketMetVraag,
  PakketTrustError,
  type GeladenPakket,
} from "../core/package-runtime";
import { parseWidm } from "../core/widm";
import { leesWidmpakket } from "../core/widmpakket";
import { maakBrowserOpslag } from "./opslag";
import { bouwPakketOpties, maakInstallatieId } from "./pakket-import";
import type { PakketRecord } from "./types";

export interface ImporteerOpties {
  file: File;
  toonMelding: (tekst: string) => void;
  bevestig: (vraag: string) => Promise<boolean>;
}

export interface ImportResultaat {
  record: PakketRecord;
  geladen?: GeladenPakket;
}

/** Leest een gekozen bestand en levert het klaar om aan de hub toe te voegen. */
export async function importeerBestand({
  file,
  toonMelding,
  bevestig,
}: ImporteerOpties): Promise<ImportResultaat | null> {
  const soort = herkenBestand(file.name);
  if (
    soort === "thema" ||
    soort === "sessie" ||
    soort === "resultaat" ||
    soort === "rol"
  ) {
    toonMelding(t("app.import.later", { bestand: file.name }));
    return null;
  }

  const isZip = soort === "pakket" || file.name.toLowerCase().endsWith(".zip");
  let tekst: string;
  let code: string | undefined;

  if (isZip) {
    const inhoud = await leesWidmpakket(
      new Uint8Array(await file.arrayBuffer()),
    );
    tekst = inhoud.tekst;
    code = inhoud.code;
  } else {
    tekst = await file.text();
  }

  let geladen: GeladenPakket | undefined;
  if (code) {
    try {
      geladen = await laadPakketMetVraag({
        packageId: maakInstallatieId(),
        packageName: file.name,
        bestand: file.name,
        code,
        root: document.createElement("div"),
        opslag: maakBrowserOpslag(),
        ui: { melding: toonMelding, bevestig },
      });
    } catch (fout) {
      if (fout instanceof PakketTrustError) {
        toonMelding(t("app.import.cancelled"));
        return null;
      }
      throw fout;
    }
  }

  const resultaat = parseWidm(tekst, bouwPakketOpties(geladen));
  const record: PakketRecord = {
    id: geladen?.packageId ?? maakInstallatieId(),
    naam: resultaat.pakket.naam,
    bestand: file.name,
    tekst,
    pakket: resultaat.pakket,
    diagnoses: resultaat.diagnoses,
    ...(geladen ? { geladen } : {}),
  };

  const eersteFout = resultaat.diagnoses.find(
    (diagnose) => diagnose.ernst === "fout",
  );
  const voorvoegsel =
    soort === "onbekend" ? t("app.import.unknownExtension") : "";
  if (eersteFout) {
    toonMelding(
      t("app.import.error", {
        voorvoegsel,
        naam: record.naam,
        regel: eersteFout.regel,
        bericht: eersteFout.bericht,
      }),
    );
  } else {
    const aantal = resultaat.diagnoses.length;
    toonMelding(
      t("app.import.loaded", {
        voorvoegsel,
        naam: record.naam,
        spelers: t("eenheid.speler", {
          aantal: resultaat.samenvatting.spelers,
        }),
        opdrachten: t("eenheid.opdracht", {
          aantal: resultaat.samenvatting.opdrachten,
        }),
        tools: t("eenheid.tool", {
          aantal: resultaat.samenvatting.tools,
        }),
        meldingen:
          aantal > 0 ? t("app.import.meldingen", { aantal }) : "",
      }),
    );
  }

  return { record, ...(geladen ? { geladen } : {}) };
}
