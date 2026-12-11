import { t } from "../core/i18n";
import type { PortofoonProjectie } from "../core/portofoon";

export function tijd(waarde: number): string {
  const datum = new Date(waarde);
  return `${String(datum.getHours()).padStart(2, "0")}:${String(
    datum.getMinutes(),
  ).padStart(2, "0")}`;
}

export function afleverTekst(
  bericht: PortofoonProjectie["berichten"][number],
): string {
  if (bericht.afgeleverd === undefined || bericht.ontvangers === undefined) {
    return t("portofoon.speler.ontvangen");
  }
  if (bericht.ontvangers === 0 || bericht.afgeleverd >= bericht.ontvangers) {
    return t("portofoon.speler.bijIedereen");
  }
  return t("portofoon.speler.bijAantal", {
    aantal: bericht.afgeleverd,
    totaal: bericht.ontvangers,
  });
}
