import { t } from "../i18n";
import { quoteer } from "../widm/waarde";
import { normaliseer } from "../widm/normaliseer";

/**
 * Een klein, gedeeld leesformaat voor de uitwisselingsbestanden. Het gebruikt
 * dezelfde leesbare grammar als een `.widm` (koppen en `Sleutel => Waarde`),
 * maar kent maar twee kopniveaus: een sectie en een record.
 *
 * De pakketparser blijft de baas over `.widm`; dit bestand is bewust los
 * daarvan, zodat een thema, sessie, resultaat of rol geen pakket hoeft te zijn.
 */

export interface FormaatDiagnose {
  ernst: "fout" | "waarschuwing" | "tip";
  regel: number;
  code: string;
  bericht: string;
}

export interface DocumentSleutel {
  sleutel: string;
  waarde: string;
  regel: number;
}

export interface DocumentRecord {
  titel: string;
  regel: number;
  sleutels: DocumentSleutel[];
}

export interface DocumentSectie {
  titel: string;
  regel: number;
  sleutels: DocumentSleutel[];
  records: DocumentRecord[];
}

export interface DocumentBestand {
  secties: DocumentSectie[];
  diagnoses: FormaatDiagnose[];
}

export interface DocumentUitvoerRecord {
  titel: string;
  sleutels?: ReadonlyArray<readonly [string, string]>;
}

export interface DocumentUitvoerSectie {
  titel: string;
  sleutels?: ReadonlyArray<readonly [string, string]>;
  records?: readonly DocumentUitvoerRecord[];
}

const MAX_BYTES = 1_000_000;
const MAX_REGELS = 4000;
const MAX_RECORDS = 1000;

interface ElementKop {
  soort: "kop";
  niveau: number;
  titel: string;
  regel: number;
}

interface ElementSleutel {
  soort: "sleutel";
  sleutel: string;
  waarde: string;
  regel: number;
}

type Element = ElementKop | ElementSleutel;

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

function leesElementen(
  tekst: string,
  meld: (ernst: "fout" | "waarschuwing", regel: number, code: string, bericht: string) => void,
): Element[] {
  const regels = tekst.replace(/\r\n?/g, "\n").replace(/^\uFEFF/, "").split("\n");
  const elementen: Element[] = [];

  for (let index = 0; index < regels.length; index += 1) {
    const ruw = regels[index] ?? "";
    const getrimd = ruw.trim();
    if (!getrimd) continue;
    if (getrimd.startsWith("//")) continue;

    if (/^#{1,6}\s*$/.test(getrimd)) {
      meld("fout", index + 1, "LEGE_KOP", t("formaat.LEGE_KOP"));
      continue;
    }

    const kop = getrimd.match(/^(#{1,6})[ \t]+(.+)$/);
    if (kop) {
      const niveau = kop[1]?.length ?? 1;
      const inhoud = (kop[2] ?? "").trim();
      if (inhoud.includes("=>")) {
        meld("fout", index + 1, "KOP_MET_PIJL", t("formaat.KOP_MET_PIJL"));
        continue;
      }
      if (niveau > 2) {
        meld("fout", index + 1, "TE_DIEP", t("formaat.TE_DIEP"));
        continue;
      }
      elementen.push({ soort: "kop", niveau, titel: inhoud, regel: index + 1 });
      continue;
    }

    if (/^#{1,6}\S/.test(getrimd)) {
      meld(
        "fout",
        index + 1,
        "KOP_ZONDER_SPATIE",
        t("formaat.KOP_ZONDER_SPATIE"),
      );
      continue;
    }

    const pijl = ruw.indexOf("=>");
    if (pijl < 0) {
      meld("fout", index + 1, "GEEN_PIJL", t("formaat.GEEN_PIJL"));
      continue;
    }

    const sleutel = ruw.slice(0, pijl).trim();
    let waarde = ruw.slice(pijl + 2).trim();
    if (!sleutel) {
      meld("fout", index + 1, "LEGE_SLEUTEL", t("formaat.LEGE_SLEUTEL"));
      continue;
    }

    if (waarde === ">") {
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
        t("formaat.BLOK_NOTATIE"),
      );
      waarde = waarde.slice(1).trim();
    }

    elementen.push({ soort: "sleutel", sleutel, waarde, regel: index + 1 });
  }

  return elementen;
}

/** Leest een tekstbestand met secties en records. Gooit nooit. */
export function leesDocument(tekst: string): DocumentBestand {
  const diagnoses: FormaatDiagnose[] = [];
  const meld = (
    ernst: "fout" | "waarschuwing",
    regel: number,
    code: string,
    bericht: string,
  ): void => {
    diagnoses.push({ ernst, regel: Math.max(1, regel), code, bericht });
  };

  const bron = typeof tekst === "string" ? tekst : "";
  const genormaliseerd = bron.replace(/\r\n?/g, "\n").replace(/^\uFEFF/, "");
  const bytes = new TextEncoder().encode(genormaliseerd).byteLength;
  if (bytes > MAX_BYTES) {
    meld("fout", 1, "LIMIET", t("formaat.LIMIET.bytes", { maximum: "1 MB" }));
    return { secties: [], diagnoses };
  }

  const aantalRegels = (
    genormaliseerd.endsWith("\n")
      ? genormaliseerd.slice(0, -1)
      : genormaliseerd
  ).split("\n").length;
  if (aantalRegels > MAX_REGELS) {
    meld("fout", 1, "LIMIET", t("formaat.LIMIET.regels", { maximum: "4.000" }));
    return { secties: [], diagnoses };
  }

  if (!genormaliseerd.trim()) {
    meld("fout", 1, "LEEG", t("formaat.LEEG"));
    return { secties: [], diagnoses };
  }

  const secties: DocumentSectie[] = [];
  let sectie: DocumentSectie | null = null;
  let record: DocumentRecord | null = null;
  let recordTeller = 0;

  for (const element of leesElementen(genormaliseerd, meld)) {
    if (element.soort === "kop") {
      if (element.niveau === 1) {
        sectie = {
          titel: element.titel,
          regel: element.regel,
          sleutels: [],
          records: [],
        };
        secties.push(sectie);
        record = null;
        continue;
      }

      if (!sectie) {
        meld(
          "fout",
          element.regel,
          "RECORD_ZONDER_SECTIE",
          t("formaat.RECORD_ZONDER_SECTIE"),
        );
        continue;
      }

      if (sectie.records.some((item) => normaliseer(item.titel) === normaliseer(element.titel))) {
        meld(
          "waarschuwing",
          element.regel,
          "DUBBELE_RECORD",
          t("formaat.DUBBELE_RECORD", { naam: element.titel }),
        );
      }

      recordTeller += 1;
      if (recordTeller > MAX_RECORDS) {
        meld("fout", element.regel, "LIMIET", t("formaat.LIMIET.records"));
        record = null;
        continue;
      }

      record = {
        titel: element.titel,
        regel: element.regel,
        sleutels: [],
      };
      sectie.records.push(record);
      continue;
    }

    if (!sectie) {
      meld(
        "fout",
        element.regel,
        "SLEUTEL_ZONDER_SECTIE",
        t("formaat.SLEUTEL_ZONDER_SECTIE"),
      );
      continue;
    }

    const doel = record ?? sectie;
    if (
      doel.sleutels.some(
        (item) => normaliseer(item.sleutel) === normaliseer(element.sleutel),
      )
    ) {
      meld(
        "waarschuwing",
        element.regel,
        "DUBBELE_SLEUTEL",
        t("formaat.DUBBELE_SLEUTEL", { sleutel: element.sleutel }),
      );
    }
    doel.sleutels.push({
      sleutel: element.sleutel,
      waarde: element.waarde,
      regel: element.regel,
    });
  }

  return { secties, diagnoses };
}

function schrijfSleutel(sleutel: string, waarde: string): string[] {
  if (waarde.includes("\n")) {
    return [
      `${sleutel} => >`,
      ...waarde.split("\n").map((regel) => `  ${regel}`),
    ];
  }
  return [`${sleutel} => ${quoteer(waarde)}`];
}

/** Schrijft een canoniek document: vaste volgorde, één lege regel per blok. */
export function schrijfDocument(
  secties: readonly DocumentUitvoerSectie[],
): string {
  const blokken: string[] = [];

  for (const sectie of secties) {
    const regels = [`# ${sectie.titel}`];
    for (const [sleutel, waarde] of sectie.sleutels ?? []) {
      regels.push(...schrijfSleutel(sleutel, waarde));
    }
    blokken.push(regels.join("\n"));

    for (const record of sectie.records ?? []) {
      const recordRegels = [`## ${record.titel}`];
      for (const [sleutel, waarde] of record.sleutels ?? []) {
        recordRegels.push(...schrijfSleutel(sleutel, waarde));
      }
      blokken.push(recordRegels.join("\n"));
    }
  }

  return `${blokken.join("\n\n")}\n`;
}

/** De laatste waarde van een sleutel; sleutels zijn hoofdletterongevoelig. */
export function zoekSleutel(
  sleutels: readonly DocumentSleutel[],
  ...namen: string[]
): DocumentSleutel | undefined {
  for (let index = sleutels.length - 1; index >= 0; index -= 1) {
    const item = sleutels[index];
    if (!item) continue;
    if (namen.some((naam) => normaliseer(naam) === normaliseer(item.sleutel))) {
      return item;
    }
  }
  return undefined;
}

export function telFouten(diagnoses: readonly FormaatDiagnose[]): number {
  return diagnoses.filter((diagnose) => diagnose.ernst === "fout").length;
}
