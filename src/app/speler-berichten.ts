import { t } from "../core/i18n";

const REDEN_SLEUTEL = {
  naam: "verbinding.speler.geweigerd.naam",
  bezet: "verbinding.speler.geweigerd.bezet",
  afgelopen: "verbinding.speler.geweigerd.afgelopen",
  host: "verbinding.speler.geweigerd.host",
  scherm: "verbinding.speler.geweigerd.scherm",
  geweigerd: "verbinding.speler.geweigerd.geweigerd",
  onbekend: "verbinding.speler.geweigerd.onbekend",
} as const;

export function redenTekst(reden: unknown): string {
  const sleutel =
    typeof reden === "string" && reden in REDEN_SLEUTEL
      ? REDEN_SLEUTEL[reden as keyof typeof REDEN_SLEUTEL]
      : "verbinding.speler.geweigerd.onbekend";
  return t(sleutel);
}

export function molUitslagTekst(uitslag: unknown): string {
  switch (uitslag) {
    case "maximum":
      return t("mol.uitslag.maximum");
    case "kosten":
      return t("mol.uitslag.kosten");
    case "leeg":
      return t("mol.uitslag.leeg");
    case "teLang":
      return t("mol.uitslag.teLang");
    case "uit":
      return t("mol.uitslag.uit");
    case "nietJouw":
      return t("mol.uitslag.nietJouw");
    case "alVrij":
      return t("mol.uitslag.alVrij");
    case "overgeslagen":
      return t("mol.uitslag.overgeslagen");
    case "alBeantwoord":
      return t("mol.uitslag.alBeantwoord");
    default:
      return t("mol.uitslag.onbekend");
  }
}

export function portofoonMeldingTekst(
  uitslag: unknown,
  wachtMs: unknown,
): string {
  const seconden =
    typeof wachtMs === "number" ? Math.max(1, Math.ceil(wachtMs / 1000)) : 5;
  switch (uitslag) {
    case "maximum":
      return t("portofoon.speler.op");
    case "snelheid":
      return t("portofoon.speler.snelheid", { seconden });
    case "gedempt":
      return t("portofoon.speler.gedempt");
    case "gesloten":
      return t("portofoon.speler.gesloten");
    case "onbekend":
      return t("portofoon.speler.gestopt");
    case "leeg":
      return t("portofoon.speler.leeg");
    case "teLang":
      return t("portofoon.speler.teLang");
    default:
      return t("portofoon.speler.verwijderFout");
  }
}
