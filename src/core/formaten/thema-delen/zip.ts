import { t } from "../../i18n";
import { leesZipBestanden } from "../../widmpakket";
import { schrijfZip, type ZipItem } from "../../zip-schrijven";
import { schrijfDocument } from "../document";
import { leesDocument } from "../document";
import { THEMA_TOKEN_DEFINITIES, FONT_EXTENSIES, ThemaZipError, leegThema } from "./model";
import { THEMA_BESTANDEN } from "./schrijven";
import type { ThemaResultaat, WidmThemaBestand } from "./model";
import { parseThema } from "./parse";
import { serialiseerThema } from "./schrijven";

function telSoort(
  bestanden: readonly string[],
  extensies: readonly string[],
): number {
  return bestanden.filter((naam) =>
    extensies.some((extensie) => naam.toLowerCase().endsWith(extensie)),
  ).length;
}

/**
 * Leest een `.widm-thema`-zip. Zipfouten gooien; inhoudelijke fouten worden
 * diagnostiek, zodat de import altijd iets kan laten zien.
 */
export async function leesWidmThema(
  data: Uint8Array,
): Promise<ThemaResultaat> {
  if (data.byteLength > 8 * 1024 * 1024) {
    throw new ThemaZipError(t("thema.grootte"));
  }

  let bestanden: Record<string, Uint8Array>;
  try {
    bestanden = await leesZipBestanden(data);
  } catch (fout) {
    throw new ThemaZipError(
      fout instanceof Error ? fout.message : t("thema.zipFout"),
    );
  }

  const namen = Object.keys(bestanden);
  if (namen.length > 20) {
    throw new ThemaZipError(t("thema.teVeelBestanden"));
  }
  for (const naam of namen) {
    const bytes = bestanden[naam];
    if (bytes && bytes.byteLength > 2 * 1024 * 1024) {
      throw new ThemaZipError(t("thema.bestandTeGroot", { naam }));
    }
  }

  const decoder = new TextDecoder("utf-8");
  const tekstBytes = bestanden["thema.txt"];
  if (!tekstBytes) {
    const leeg = leegThema();
    leeg.bestanden = {};
    return {
      thema: leeg,
      diagnoses: [
        {
          ernst: "fout",
          regel: 1,
          code: "THEMA_BESTAND_ONTBREEKT",
          bericht: t("thema.bestandOntbreekt"),
        },
      ],
    };
  }

  const assets = namen.filter((naam) => !THEMA_BESTANDEN.has(naam));
  const resultaat = parseThema(decoder.decode(tekstBytes).replace(/^\uFEFF/, ""), {
    bestanden: assets,
  });
  const thema = resultaat.thema;
  thema.bestanden = Object.fromEntries(
    assets.map((naam) => [naam, bestanden[naam] as Uint8Array]),
  );

  const cssBytes = bestanden["thema.css"];
  if (cssBytes) {
    thema.css = decoder.decode(cssBytes).replace(/^\uFEFF/, "");
    resultaat.diagnoses.push({
      ernst: "waarschuwing",
      regel: 1,
      code: "THEMA_CSS",
      bericht: t("thema.css"),
    });
  }

  const licentieBytes = bestanden["LICENTIE.txt"];
  if (licentieBytes) {
    thema.licentie = decoder.decode(licentieBytes).replace(/^\uFEFF/, "");
  } else if (assets.length > 0) {
    resultaat.diagnoses.push({
      ernst: "waarschuwing",
      regel: 1,
      code: "THEMA_LICENTIE",
      bericht: t("thema.licentie"),
    });
  }

  const fonts = telSoort(assets, FONT_EXTENSIES);
  if (fonts > 4) {
    resultaat.diagnoses.push({
      ernst: "fout",
      regel: 1,
      code: "THEMA_TE_VEEL_FONTS",
      bericht: t("thema.teVeelFonts"),
    });
  }
  if (telSoort(assets, [".png", ".jpg", ".jpeg", ".webp", ".gif"]) > 6) {
    resultaat.diagnoses.push({
      ernst: "fout",
      regel: 1,
      code: "THEMA_TE_VEEL_BEELDEN",
      bericht: t("thema.teVeelBeelden"),
    });
  }

  return resultaat;
}
