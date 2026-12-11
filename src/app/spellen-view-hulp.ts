import { t } from "../core/i18n";
import type { SpellenDefinitie } from "../core/spellen";

export function maakSysteemNamen(
  definitie: SpellenDefinitie,
): [string, boolean][] {
  return [
    [t("spel.spellen.systeem.jokers"), definitie.jokers],
    [
      t("spel.spellen.systeem.vrijstellingen"),
      definitie.vrijstellingen.length > 0,
    ],
    [t("spel.spellen.systeem.pasvragen"), definitie.pasvragen],
    [t("spel.spellen.systeem.verdubbelaars"), definitie.verdubbelaars],
    [t("spel.spellen.systeem.veiling"), definitie.veiling],
    [t("spel.spellen.systeem.koffers"), definitie.koffers],
    [t("spel.spellen.systeem.bommen"), definitie.bommen],
    [t("spel.spellen.systeem.dilemmas"), definitie.dilemmas],
    [t("spel.spellen.systeem.jury"), definitie.jury !== "nee"],
    [t("spel.spellen.systeem.finale"), definitie.finale],
  ].filter(([, aan]) => Boolean(aan)) as [string, boolean][];
}

export function maakTabs(
  definitie: SpellenDefinitie,
): readonly [string, string][] {
  return [
    ["spel", t("spel.spellen.tab.spel")],
    ...(definitie.jokers ||
    definitie.vrijstellingen.length > 0 ||
    definitie.pasvragen ||
    definitie.verdubbelaars
      ? [["bezit", t("spel.spellen.tab.bezit")] as [string, string]]
      : []),
    ["geld", t("spel.spellen.tab.geld")],
    ...(definitie.veiling
      ? [["veiling", t("spel.spellen.tab.veiling")] as [string, string]]
      : []),
    ...(definitie.koffers
      ? [["koffers", t("spel.spellen.tab.koffers")] as [string, string]]
      : []),
    ...(definitie.bommen
      ? [["bom", t("spel.spellen.tab.bom")] as [string, string]]
      : []),
    ...(definitie.dilemmas
      ? [["dilemma", t("spel.spellen.tab.dilemma")] as [string, string]]
      : []),
    ...(definitie.jury !== "nee"
      ? [["jury", t("spel.spellen.tab.jury")] as [string, string]]
      : []),
  ];
}
