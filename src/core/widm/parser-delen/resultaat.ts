import { t } from "../../i18n";
import type { DiagnoseMelder, WidmDiagnose, WidmPakket, WidmResultaat } from "../types";

export function maakResultaat(
  pakket: WidmPakket,
  diagnoses: WidmDiagnose[],
): WidmResultaat {
  let tools = 0;
  let records = 0;
  for (const opdracht of pakket.opdrachten) {
    tools += opdracht.tools.length;
    for (const tool of opdracht.tools) records += tool.records.length;
  }

  return {
    pakket,
    diagnoses,
    samenvatting: {
      spelers: pakket.spelers.length,
      opdrachten: pakket.opdrachten.length,
      tools,
      records,
      fouten: diagnoses.filter((item) => item.ernst === "fout").length,
      waarschuwingen: diagnoses.filter((item) => item.ernst === "waarschuwing")
        .length,
      tips: diagnoses.filter((item) => item.ernst === "tip").length,
    },
  };
}
