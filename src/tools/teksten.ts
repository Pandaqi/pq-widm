/**
 * De zichtbare namen en korte uitleg van de ingebouwde tools. De meta.ts van
 * een tool houdt zijn id, rollen en vlaggen; de woorden staan hier, zodat ze
 * per taal bestaan.
 */
import { registreerTeksten } from "../core/i18n";
import type { Bericht } from "../core/i18n/types";

export const toolMetaTeksten = {
  "tool.code.naam": "Code",
  "tool.code.blurb": "Een code intoetsen om een slot te openen.",
  "tool.code.familie": "spel",
  "tool.code.tags": "code, slot, kluis, poging, hint",

  "tool.timer.naam": "Timer",
  "tool.timer.blurb": "Een grote klok voor elke opdracht.",
  "tool.timer.familie": "tijd",
  "tool.timer.tags": "klok, aftellen, opdracht",

  "tool.executie.naam": "Executie",
  "tool.executie.blurb": "De ceremonie na de test, met de mol geheim.",
  "tool.executie.familie": "spel",
  "tool.executie.tags": "executie, afvaller, mol",

  "tool.portofoon.naam": "Portofoon",
  "tool.portofoon.blurb": "Een tijdelijke chat binnen de sessie.",
  "tool.portofoon.familie": "verbinding",
  "tool.portofoon.tags": "chat, kanaal, anoniem, overleg",

  "tool.hoofdkwartier.naam": "Hoofdkwartier",
  "tool.hoofdkwartier.blurb": "Een controlekamer met camera's, chat, notities en opnames.",
  "tool.hoofdkwartier.familie": "verbinding",
  "tool.hoofdkwartier.tags": "camera, audio, controlekamer, opname, chat",

  "tool.mol.naam": "Mol",
  "tool.mol.blurb": "Rolcheck, molpost, hints en geheime opdrachten.",
  "tool.mol.familie": "geheim",
  "tool.mol.tags": "mol, rol, hint, geheim, joker, vrijstelling",

  "tool.spellen.naam": "Spellen",
  "tool.spellen.blurb": "Jokers, kas, veiling, koffers, bommen en de jury.",
  "tool.spellen.familie": "spel",
  "tool.spellen.tags": "joker, geld, veiling, koffer, jury, kas",

  "tool.speurtocht.naam": "Speurtocht",
  "tool.speurtocht.blurb": "Checkpoints met QR, GPS of een code, in een vaste volgorde.",
  "tool.speurtocht.familie": "opdracht",
  "tool.speurtocht.tags": "speurtocht, qr, gps, checkpoint, buiten",

  "tool.foto.naam": "Foto",
  "tool.foto.blurb": "Foto's inzamelen, beoordelen en één winnaar kiezen.",
  "tool.foto.familie": "opdracht",
  "tool.foto.tags": "foto, inzending, galerij, beoordeling",

  "tool.video.naam": "Video",
  "tool.video.blurb": "Video's inzamelen, beoordelen en één winnaar kiezen.",
  "tool.video.familie": "opdracht",
  "tool.video.tags": "video, inzending, galerij, beoordeling",

  "tool.knop.naam": "Knop",
  "tool.knop.blurb": "Eén gedeeld scherm waarop spelers zo snel mogelijk drukken.",
  "tool.knop.familie": "opdracht",
  "tool.knop.tags": "knop, reactie, tiebreak, scherm",

  "tool.biecht.naam": "Biecht",
  "tool.biecht.blurb": "Vragen aan de mol, zonder dat de mol verraden wordt.",
  "tool.biecht.familie": "opdracht",
  "tool.biecht.tags": "biecht, mol, vraag, antwoord",

  "tool.molboekje.naam": "Molboekje",
  "tool.molboekje.blurb": "Een privéboekje per speler dat de finale voedt.",
  "tool.molboekje.familie": "opdracht",
  "tool.molboekje.tags": "molboekje, verdenking, privé, finale",

  "tool.hints.naam": "Hints",
  "tool.hints.blurb": "Hints kopen met punten, geld of een joker.",
  "tool.hints.familie": "opdracht",
  "tool.hints.tags": "hints, punten, geld, joker, winkel",

  "tool.media.naam": "Media",
  "tool.media.blurb": "Een leader, muziek, ondertitels en sfeer op het scherm.",
  "tool.media.familie": "presentatie",
  "tool.media.tags": "media, video, muziek, ondertitels, sfeer, projectie",

  "tool.opdrachten.naam": "Opdrachten",
  "tool.opdrachten.blurb": "Kant-en-klare opdrachtvormen met een werkend pakketfragment.",
  "tool.opdrachten.familie": "opdracht",
  "tool.opdrachten.tags": "bibliotheek, opdracht, voorbeeld, vorm",

  "tool.productie.naam": "Productie",
  "tool.productie.blurb": "Draaiboek, materiaal, crew, locatie, budget en print voor de avond.",
  "tool.productie.familie": "productie",
  "tool.productie.tags": "draaiboek, materiaal, crew, locatie, budget, print, checklist",

  "tool.test.naam": "Test",
  "tool.test.blurb": "Een quiz met vragen, antwoorden en een uitslag.",
  "tool.test.familie": "spel",
  "tool.test.tags": "quiz, vraag, antwoord, score, test",

  "tool.schermen.naam": "Schermen",
  "tool.schermen.blurb": "Een reeks schermen voor de projectie.",
  "tool.schermen.familie": "presentatie",
  "tool.schermen.tags": "schermen, projectie, show, presentatie",

  "tool.spelleider.naam": "Spelleider",
  "tool.spelleider.blurb": "Draaiboek, pot en noodknop voor de host.",
  "tool.spelleider.familie": "spel",
  "tool.spelleider.tags": "draaiboek, pot, host, noodknop",
} as const satisfies Record<string, Bericht>;

registreerTeksten(toolMetaTeksten);
