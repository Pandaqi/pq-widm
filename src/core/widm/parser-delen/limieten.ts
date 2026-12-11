import { t } from "../../i18n";
import type { DiagnoseMelder, WidmDiagnose, WidmPakket, WidmResultaat } from "../types";
import { MAX_BYTES, MAX_REGELS } from "./elementen";
import { maakResultaat } from "./resultaat";

export function controleerOmvang(
  genormaliseerd: string,
  meld: DiagnoseMelder,
  pakket: WidmPakket,
  diagnoses: WidmDiagnose[],
): WidmResultaat | null {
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
  return null;
}
