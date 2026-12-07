import {
  actiefSlot,
  type CodeDefinitie,
  type CodeSessie,
} from "../core/code";
import {
  scèneProjectie,
  vindScène,
  type SchermProjectie,
  type SchermenDefinitie,
} from "../core/schermen";

export interface CodeScherm {
  scène: SchermProjectie;
  /** De positie van het slot in de reeks, zodat de scène een vaste sleutel heeft. */
  nummer: number;
}

/**
 * De scène die bij het actieve codeslot hoort. Zonder match blijft de
 * standaard codeweergave zichtbaar.
 */
export function codeSchermVan(
  codes: readonly CodeDefinitie[],
  code: CodeSessie | null,
  schermen: readonly SchermenDefinitie[],
): CodeScherm | undefined {
  if (!code) return undefined;
  const definitie = codes.find((item) => item.toolId === code.toolId);
  if (!definitie) return undefined;
  const slot = actiefSlot(definitie, code.state);
  if (!slot?.scherm) return undefined;

  for (const schermenDefinitie of schermen) {
    const scène = vindScène(schermenDefinitie, slot.scherm);
    if (scène) {
      const index = definitie.volgorde.indexOf(slot.id);
      return {
        scène: scèneProjectie(scène),
        nummer: index >= 0 ? index + 1 : 1,
      };
    }
  }
  return undefined;
}
