import { t } from "../core/i18n";

/**
 * Een afzendernaam in de chat. Oude sessies bewaren de Nederlandse rolnaam
 * "Spelleider" als data. Op het scherm volgt die naam de actieve taal.
 */
export function afzenderNaam(
  van: string | null | undefined,
  leeg: string,
): string {
  if (!van) return leeg;
  if (van === "Spelleider" || van === "host") {
    return t("app.spelleider.titel");
  }
  return van;
}
