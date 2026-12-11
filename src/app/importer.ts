import {
  basisVanBestandsnaam,
  herkenBestand,
  raadBestandssoort,
  taalVanBestandsnaam,
  type Bestandssoort,
} from "../core/bestandsnamen";
import {
  leesWidmThema,
  parseRolBestand,
  parseResultaatBestand,
  parseSessieBestand,
  resultaatVanJson,
  rolVanJson,
  type FormaatDiagnose,
  type WidmResultaatBestand,
  type WidmRolBestand,
  type WidmSessieBestand,
} from "../core/formaten";
import { t } from "../core/i18n";
import {
  laadPakketMetVraag,
  PakketTrustError,
  type GeladenPakket,
} from "../core/package-runtime";
import {
  controleerPakketGrootte,
  kiesPakketBeelden,
} from "../core/pakketten/beelden";
import { pakketThema } from "../core/pakketten/thema";
import { bewaarThema } from "../core/thema/opslag";
import { parseWidm } from "../core/widm";
import { leesWidmpakket } from "../core/widmpakket";
import {
  bewaarPakketBestanden,
  bewaarPakketBeelden,
} from "./pakket-assets";
import { maakBrowserOpslag } from "./opslag";
import { bouwPakketOpties, maakInstallatieId } from "./pakket-import";
import type { PakketRecord } from "./types";

export interface ImporteerOpties {
  file: File;
  toonMelding: (tekst: string) => void;
  bevestig: (vraag: string) => Promise<boolean>;
}

export interface ImportResultaat {
  soort: Bestandssoort;
  record?: PakketRecord;
  geladen?: GeladenPakket;
  bericht?: string;
  sessie?: WidmSessieBestand;
  resultaat?: WidmResultaatBestand;
  rol?: WidmRolBestand;
  diagnoses?: FormaatDiagnose[];
}

/** Leest bytes als tekst. Een NUL-byte of kapotte UTF-8 is geen tekst. */
function leesAlsTekst(bytes: Uint8Array): string | undefined {
  try {
    const tekst = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    return tekst.includes("\u0000") ? undefined : tekst;
  } catch {
    return undefined;
  }
}

/**
 * Een expliciete extensie wint. Zonder bekende extensie kijkt de app naar de
 * inhoud: zip, JSON-soort of WIDM-secties. Losse tekst blijft leesbaar, zodat
 * een tikfout in een pakket nog steeds een bruikbare diagnose geeft.
 */
async function bepaalBestandssoort(file: File): Promise<Bestandssoort> {
  const expliciet = herkenBestand(file.name);
  if (expliciet !== "onbekend") return expliciet;

  const bytes = new Uint8Array(await file.arrayBuffer());
  const geraden = raadBestandssoort(file.name, bytes);
  if (geraden !== "onbekend") return geraden;

  if (leesAlsTekst(bytes) === undefined) {
    throw new Error(t("app.import.binary"));
  }
  return "tekst";
}

function eersteFout(
  naam: string,
  diagnoses: readonly FormaatDiagnose[],
): string | undefined {
  const fout = diagnoses.find((diagnose) => diagnose.ernst === "fout");
  if (!fout) return undefined;
  return t("app.import.error", {
    voorvoegsel: "",
    naam,
    regel: fout.regel,
    bericht: fout.bericht,
  });
}

function meldingenSuffix(diagnoses: readonly FormaatDiagnose[]): string {
  return diagnoses.length > 0
    ? t("app.import.meldingen", { aantal: diagnoses.length })
    : "";
}

/** Leest een thema, sessie, resultaat of rol en geeft een Nederlandse samenvatting. */
async function importeerUitwisseling(
  file: File,
  soort: Exclude<Bestandssoort, "tekst" | "pakket" | "onbekend">,
  toonMelding: (tekst: string) => void,
): Promise<ImportResultaat> {
  let bericht: string;
  let sessie: WidmSessieBestand | undefined;
  let resultaat: WidmResultaatBestand | undefined;
  let rol: WidmRolBestand | undefined;
  let diagnoses: FormaatDiagnose[] = [];

  if (soort === "thema") {
    const { thema, diagnoses } = await leesWidmThema(
      new Uint8Array(await file.arrayBuffer()),
    );
    const fout = eersteFout(file.name, diagnoses);
    bericht =
      fout ??
      t("app.import.thema", {
        naam: thema.naam,
        tokens: Object.keys(thema.waarden).length,
        bestanden: Object.keys(thema.bestanden).length,
        meldingen: meldingenSuffix(diagnoses),
      });
  } else {
    const tekst = await file.text();
    const json = tekst.trimStart().startsWith("{");

    if (soort === "sessie") {
      const gelezen = parseSessieBestand(tekst);
      sessie = gelezen.sessie;
      diagnoses = gelezen.diagnoses;
      const fout = eersteFout(file.name, diagnoses);
      bericht =
        fout ??
        t("app.import.sessie", {
          naam: sessie.naam,
          spelers: t("eenheid.speler", { aantal: sessie.spelers.length }),
          resultaten: t("eenheid.resultaat", {
            aantal: sessie.resultaten.length,
          }),
          meldingen: meldingenSuffix(diagnoses),
        });
    } else if (soort === "resultaat") {
      const gelezen = json
        ? resultaatVanJson(tekst)
        : parseResultaatBestand(tekst);
      resultaat = gelezen.resultaat;
      diagnoses = gelezen.diagnoses;
      const fout = eersteFout(file.name, diagnoses);
      bericht =
        fout ??
        t("app.import.resultaat", {
          speler: resultaat.speler,
          tool: resultaat.tool,
          meldingen: meldingenSuffix(diagnoses),
        });
    } else {
      const gelezen = json ? rolVanJson(tekst) : parseRolBestand(tekst);
      rol = gelezen.rol;
      diagnoses = gelezen.diagnoses;
      const fout = eersteFout(file.name, diagnoses);
      bericht =
        fout ??
        t("app.import.rol", {
          speler: rol.speler,
          rol: rol.rol,
          meldingen: meldingenSuffix(diagnoses),
        });
    }
  }

  toonMelding(bericht);
  return {
    soort,
    bericht,
    diagnoses,
    ...(sessie ? { sessie } : {}),
    ...(resultaat ? { resultaat } : {}),
    ...(rol ? { rol } : {}),
  };
}

/** Leest een gekozen bestand en levert het klaar om aan de hub toe te voegen. */
export async function importeerBestand({
  file,
  toonMelding,
  bevestig,
}: ImporteerOpties): Promise<ImportResultaat | null> {
  const soort = await bepaalBestandssoort(file);
  if (
    soort === "thema" ||
    soort === "sessie" ||
    soort === "resultaat" ||
    soort === "rol"
  ) {
    return importeerUitwisseling(file, soort, toonMelding);
  }

  const isZip = soort === "pakket" || file.name.toLowerCase().endsWith(".zip");
  let tekst: string;
  let code: string | undefined;
  let bestanden: Record<string, Uint8Array> | undefined;
  let pakketBytes: Uint8Array | undefined;

  if (isZip) {
    pakketBytes = new Uint8Array(await file.arrayBuffer());
    const inhoud = await leesWidmpakket(pakketBytes);
    tekst = inhoud.tekst;
    code = inhoud.code;
    bestanden = inhoud.bestanden;
  } else {
    tekst = await file.text();
  }

  const installatieId = maakInstallatieId();
  let geladen: GeladenPakket | undefined;
  if (code) {
    try {
      geladen = await laadPakketMetVraag({
        packageId: installatieId,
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
  let beeldWaarschuwing: string | undefined;
  let themaVoorstel: PakketRecord["themaVoorstel"];

  if (bestanden) {
    const totaal = Object.values(bestanden).reduce(
      (som, bytes) => som + bytes.byteLength,
      0,
    );
    const teGroot = controleerPakketGrootte(totaal);
    if (teGroot) throw new Error(teGroot);

    const beelden = kiesPakketBeelden(bestanden);
    if (beelden.geweigerd.length > 0) {
      beeldWaarschuwing = t("pakket.beeld.geweigerd", {
        aantal: beelden.geweigerd.length,
        eerste: beelden.geweigerd[0]?.pad ?? "",
      });
    }
    await bewaarPakketBeelden(installatieId, bestanden).catch(() => {});
    await bewaarPakketBestanden(installatieId, bestanden).catch(() => {});

    if (pakketBytes) {
      const thema = await pakketThema(pakketBytes).catch(() => undefined);
      const themaFouten =
        thema?.diagnoses.filter((diagnose) => diagnose.ernst === "fout") ?? [];
      if (thema && themaFouten.length === 0) {
        const themaId = `${installatieId}-thema`;
        try {
          await bewaarThema(themaId, thema.thema);
          themaVoorstel = { id: themaId, naam: thema.thema.naam };
        } catch {
          // Zonder IndexedDB blijft het thema een los bestand.
        }
      }
    }
  }

  // Een los bestand per taal (`avond.en.widm`) en een `Taal`-sleutel in het
  // pakket doen hetzelfde. De groep houdt de varianten bij elkaar.
  const taal = resultaat.pakket.taal ?? taalVanBestandsnaam(file.name);
  const groep =
    resultaat.pakket.groep ?? basisVanBestandsnaam(file.name) ?? resultaat.pakket.naam;
  if (taal && !resultaat.pakket.taal) resultaat.pakket.taal = taal;
  if (groep && !resultaat.pakket.groep) resultaat.pakket.groep = groep;

  const record: PakketRecord = {
    id: geladen?.packageId ?? installatieId,
    naam: resultaat.pakket.naam,
    bestand: file.name,
    tekst,
    pakket: resultaat.pakket,
    diagnoses: resultaat.diagnoses,
    bron: "import",
    ...(taal ? { taal } : {}),
    groep,
    ...(geladen ? { geladen } : {}),
    ...(code !== undefined ? { code } : {}),
    ...(bestanden ? { bestanden } : {}),
    ...(themaVoorstel ? { themaVoorstel } : {}),
    ...(beeldWaarschuwing ? { beeldWaarschuwing } : {}),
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

  return { soort, record, ...(geladen ? { geladen } : {}) };
}
