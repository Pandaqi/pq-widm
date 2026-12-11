import type { Bericht } from "../../core/i18n/types";

export const spelUiTekstenHints = {
  "spel.hints.gratis": "Gratis",
  "spel.hints.joker": "1 joker",
  "spel.hints.fout.sessie": "Open eerst een sessie om te betalen.",
  "spel.hints.fout.koop": "De hint kan niet worden gekocht.",
  "spel.hints.gekocht": "Hint \"{naam}\" gekocht.",
  "spel.hints.fout.sessie.geef": "Open eerst een sessie om een hint te geven.",
  "spel.hints.confirm.geef": "Geef \"{naam}\" gratis aan {speler}?",
  "spel.hints.fout.geef": "De hint kan niet gratis worden gegeven.",
  "spel.hints.gegeven": "Hint \"{naam}\" gratis gegeven aan {speler}.",
  "spel.hints.confirm.terug": "Weet je zeker dat je deze aankoop wilt terugbetalen?",
  "spel.hints.fout.terug": "Terugbetalen kan niet.",
  "spel.hints.terugbetaald": "De hint is terugbetaald.",
  "spel.hints.meta": "Hintwinkel",
  "spel.hints.intro": "Koop een hint met punten, geld of een joker. De spelleider kan een hint ook gratis geven of terugbetalen.",
  "spel.hints.geen.sessie": "Open eerst een sessie. Zonder sessie is er geen geld, geen punten en geen joker om mee te betalen.",
  "spel.hints.wie": "Wie koopt er?",
  "spel.hints.geld": "Geld",
  "spel.hints.jokers": "Jokers",
  "spel.hints.tekoop": "Te koop",
  "spel.hints.leeg": "Deze hintwinkel heeft nog geen hints.",
  "spel.hints.alleen": " · alleen {voor}",
  "spel.hints.na.koop": "De tekst verschijnt na de koop.",
  "spel.hints.koop": "Koop hint",
  "spel.hints.geef": "Geef gratis",
  "spel.hints.badge.gekocht": "Gekocht",
  "spel.hints.aankopen": "Aankopen",
  "spel.hints.badge.terug": "Terugbetaald",
  "spel.hints.terug": "Terugbetalen",

  // Spellen
} as const satisfies Record<string, Bericht>;
