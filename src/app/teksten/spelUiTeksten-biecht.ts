import type { Bericht } from "../../core/i18n/types";

/**
 * De tekst van het Verhoor. De sleutels houden hun oude naam, zodat de
 * bestaande opslag en vertalingen blijven werken. De woorden gaan over het
 * verhoor, niet over een biecht.
 */
export const spelUiTekstenBiecht = {
  "spel.biecht.betaal.gratis": "gratis",
  "spel.biecht.betaal.punten": "punten",
  "spel.biecht.betaal.geld": "geld",
  "spel.biecht.betaal.joker": "een joker",
  "spel.biecht.liegen.nee": "Iedereen antwoordt naar waarheid.",
  "spel.biecht.liegen.ja": "De mol mag liegen.",
  "spel.biecht.liegen.wissel":
    "De spelleider wisselt waarheid en leugen af.",
  "spel.biecht.liegen.vrij": "Antwoorden zijn vrij.",
  "spel.biecht.fout.vraag": "De vraag kan niet.",
  "spel.biecht.fout.antwoord": "Het antwoord kan niet.",
  "spel.biecht.fout.geen": "Dat kan niet.",
  "spel.biecht.meta": "Verhoor",
  "spel.biecht.intro":
    "Stel de mol of een speler een vraag. De app bewaart het antwoord en zegt nooit wie loog.",
  "spel.biecht.nieuw": "Nieuwe vraag",
  "spel.biecht.vraag": "Vraag",
  "spel.biecht.eigen": "Zelf een vraag typen",
  "spel.biecht.jevraag": "Je vraag",
  "spel.biecht.placeholder": "Wat wil je weten?",
  "spel.biecht.stel": "Stel de vraag",
  "spel.biecht.voor": "Voor {naam}.",
  "spel.biecht.onderwerp": "Onderwerp: {onderwerp}.",
  "spel.biecht.kost": "Kost {kosten} {middel}. De spelleider rekent dit af.",
  "spel.biecht.open": "Vraag staat open",
  "spel.biecht.waar": "Waar",
  "spel.biecht.onwaar": "Onwaar",
  "spel.biecht.antwoord": "Antwoord",
  "spel.biecht.antwoord.placeholder": "Kort antwoord",
  "spel.biecht.vastleggen": "Antwoord vastleggen",
  "spel.biecht.geen": "Geen antwoord",
  "spel.biecht.antwoorden": "Antwoorden",
  "spel.biecht.leeg": "Er zijn nog geen antwoorden.",
} as const satisfies Record<string, Bericht>;
