import { registreerTeksten } from "../../core/i18n";
import type { Bericht } from "../../core/i18n/types";

export const spelUiTekstenHintsEn = {
  "spel.hints.gratis": "Free",
  "spel.hints.joker": "1 joker",
  "spel.hints.fout.sessie": "Open a session first to pay.",
  "spel.hints.fout.koop": "The hint cannot be bought.",
  "spel.hints.gekocht": "Hint \"{naam}\" bought.",
  "spel.hints.fout.sessie.geef": "Open a session first to give a hint.",
  "spel.hints.confirm.geef": "Give \"{naam}\" to {speler} for free?",
  "spel.hints.fout.geef": "The hint cannot be given for free.",
  "spel.hints.gegeven": "Hint \"{naam}\" given to {speler} for free.",
  "spel.hints.confirm.terug": "Are you sure you want to refund this purchase?",
  "spel.hints.fout.terug": "Refunding is not possible.",
  "spel.hints.terugbetaald": "The hint is refunded.",
  "spel.hints.meta": "Hint shop",
  "spel.hints.intro": "Buy a hint with points, money or a joker. The host can also give a hint for free or refund it.",
  "spel.hints.geen.sessie": "Open a session first. Without a session there is no money, no points and no joker to pay with.",
  "spel.hints.wie": "Who is buying?",
  "spel.hints.geld": "Money",
  "spel.hints.jokers": "Jokers",
  "spel.hints.tekoop": "For sale",
  "spel.hints.leeg": "This hint shop has no hints yet.",
  "spel.hints.alleen": " · only {voor}",
  "spel.hints.na.koop": "The text appears after the purchase.",
  "spel.hints.koop": "Buy hint",
  "spel.hints.geef": "Give for free",
  "spel.hints.badge.gekocht": "Bought",
  "spel.hints.aankopen": "Purchases",
  "spel.hints.badge.terug": "Refunded",
  "spel.hints.terug": "Refund",

  // Games
} as const satisfies Record<string, Bericht>;

registreerTeksten(spelUiTekstenHintsEn, "en");
