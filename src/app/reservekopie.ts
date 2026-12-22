/**
 * Een reservekopie van alles wat alleen in deze browser staat: de eigen
 * pakketten en de avonden. Een zip met gewone WIDM-bestanden, zodat je ze ook
 * los kunt openen.
 */
import { bestandsnaamVoor } from "../core/bestandsnamen";
import { parseSessieBestand, serialiseerSessieBestand } from "../core/formaten/sessie";
import { t } from "../core/i18n";
import { leesZipBestanden } from "../core/widmpakket";
import { schrijfWidmpakket } from "../core/widmpakket-schrijven";
import { schrijfZip, type ZipItem } from "../core/zip-schrijven";
import { app } from "./app-context";
import { voegPakketCodeToe } from "./app-pakket-acties";
import { bewaarPakketten } from "./pakket-opslag";
import { downloadBytes } from "./pakket-import";

export function maakReservekopie(): void {
  const encoder = new TextEncoder();
  const items: ZipItem[] = [];
  app.pakketten
    .filter((pakket) => pakket.bron === "import")
    .forEach((pakket, index) => {
      items.push({
        naam: `pakketten/${index + 1}-${bestandsnaamVoor(pakket.naam, "pakket")}`,
        data: schrijfWidmpakket({
          tekst: pakket.tekst,
          ...(pakket.code !== undefined ? { code: pakket.code } : {}),
          bestanden: pakket.bestanden ?? {},
        }),
      });
    });
  app.sessies.forEach((sessie, index) => {
    items.push({
      naam: `avonden/${index + 1}-${bestandsnaamVoor(sessie.naam, "sessie")}`,
      data: encoder.encode(serialiseerSessieBestand(sessie)),
    });
  });
  const dag = new Date().toISOString().slice(0, 10);
  downloadBytes(schrijfZip(items), `pq-widm-reservekopie-${dag}.zip`, "application/zip");
}

/**
 * Zet terug wat er nog niet is. Niets wordt overschreven. Geeft een zin terug
 * over wat er is gebeurd.
 */
export async function herstelReservekopie(bestand: File): Promise<string> {
  let inhoud: Record<string, Uint8Array>;
  try {
    inhoud = await leesZipBestanden(new Uint8Array(await bestand.arrayBuffer()));
  } catch {
    return t("reservekopie.onleesbaar");
  }
  const namen = Object.keys(inhoud).filter((naam) => /^(pakketten|avonden)\//.test(naam));
  if (namen.length === 0) return t("reservekopie.onleesbaar");

  const { importeerBestand } = await import("./importer");
  let pakketten = 0;
  let avonden = 0;
  let mislukt = 0;

  for (const naam of namen) {
    const bytes = inhoud[naam] as Uint8Array;
    try {
      if (naam.startsWith("avonden/")) {
        const { sessie, diagnoses } = parseSessieBestand(new TextDecoder().decode(bytes));
        if (diagnoses.some((item) => item.ernst === "fout")) {
          mislukt += 1;
        } else if (!app.sessies.some((item) => item.id === sessie.id)) {
          app.bewaarSessies([...app.sessies, sessie], app.actieveSessieId);
          avonden += 1;
        }
        continue;
      }
      const kopie = new Uint8Array(bytes.byteLength);
      kopie.set(bytes);
      const resultaat = await importeerBestand({
        file: new File([kopie.buffer], naam.slice(naam.indexOf("-") + 1)),
        toonMelding: () => {},
        bevestig: app.bevestig.bind(app),
      });
      const record = resultaat?.record;
      if (!record) {
        mislukt += 1;
        continue;
      }
      if (app.pakketten.some((item) => item.tekst === record.tekst && item.code === record.code)) {
        continue;
      }
      if (resultaat.geladen) voegPakketCodeToe(resultaat.geladen);
      app.pakketten = [...app.pakketten, { ...record, bron: "import" }];
      pakketten += 1;
    } catch {
      mislukt += 1;
    }
  }

  if (!bewaarPakketten(app.pakketten)) app.opslagFoutPakketten = true;
  const zin = t("reservekopie.klaar", {
    pakketten: t("reservekopie.pakketten", { aantal: pakketten }),
    avonden: t("reservekopie.avonden", { aantal: avonden }),
  });
  return mislukt > 0 ? `${zin} ${t("reservekopie.mislukt", { aantal: mislukt })}` : zin;
}
