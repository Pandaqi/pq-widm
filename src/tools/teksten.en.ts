import { registreerTeksten } from "../core/i18n";
import type { Bericht } from "../core/i18n/types";

export const toolMetaTekstenEn = {
  "tool.code.naam": "Code",
  "tool.code.blurb": "Enter a code to open a lock.",
  "tool.code.familie": "game",
  "tool.code.tags": "code, lock, vault, attempt, hint",

  "tool.timer.naam": "Timer",
  "tool.timer.blurb": "A big clock for any challenge.",
  "tool.timer.familie": "time",
  "tool.timer.tags": "clock, countdown, challenge",

  "tool.executie.naam": "Elimination",
  "tool.executie.blurb": "The ceremony after the quiz, with the mole kept secret.",
  "tool.executie.familie": "game",
  "tool.executie.tags": "elimination, eliminated player, mole",

  "tool.portofoon.naam": "Radio",
  "tool.portofoon.blurb": "A temporary chat inside the session.",
  "tool.portofoon.familie": "connection",
  "tool.portofoon.tags": "chat, channel, anonymous, consult",

  "tool.hoofdkwartier.naam": "Headquarters",
  "tool.hoofdkwartier.blurb": "A control room with cameras, chat, notes and recordings.",
  "tool.hoofdkwartier.familie": "connection",
  "tool.hoofdkwartier.tags": "camera, audio, control room, recording, chat",

  "tool.mol.naam": "Mole",
  "tool.mol.blurb": "Role check, mole mail, hints and secret challenges.",
  "tool.mol.familie": "secret",
  "tool.mol.tags": "mole, role, hint, secret, joker, exemption",

  "tool.spellen.naam": "Games",
  "tool.spellen.blurb": "Jokers, pot, auction, suitcases, bombs and the jury.",
  "tool.spellen.familie": "game",
  "tool.spellen.tags": "joker, money, auction, suitcase, jury, pot",

  "tool.speurtocht.naam": "Treasure hunt",
  "tool.speurtocht.blurb": "Checkpoints with QR, GPS or a code, in a fixed order.",
  "tool.speurtocht.familie": "challenge",
  "tool.speurtocht.tags": "treasure hunt, qr, gps, checkpoint, outside",

  "tool.foto.naam": "Photo",
  "tool.foto.blurb": "Collect photos, score them and pick one winner.",
  "tool.foto.familie": "challenge",
  "tool.foto.tags": "photo, entry, gallery, scoring",

  "tool.video.naam": "Video",
  "tool.video.blurb": "Collect videos, score them and pick one winner.",
  "tool.video.familie": "challenge",
  "tool.video.tags": "video, entry, gallery, scoring",

  "tool.knop.naam": "Button",
  "tool.knop.blurb": "One shared screen where players press as fast as they can.",
  "tool.knop.familie": "challenge",
  "tool.knop.tags": "button, reaction, tiebreak, screen",

  "tool.biecht.naam": "Confession",
  "tool.biecht.blurb": "Ask the mole questions without giving the mole away.",
  "tool.biecht.familie": "challenge",
  "tool.biecht.tags": "confession, mole, question, answer",

  "tool.molboekje.naam": "Mole notebook",
  "tool.molboekje.blurb": "A private notebook per player that feeds the final.",
  "tool.molboekje.familie": "challenge",
  "tool.molboekje.tags": "notebook, suspicion, private, final",

  "tool.hints.naam": "Hints",
  "tool.hints.blurb": "Buy hints with points, money or a joker.",
  "tool.hints.familie": "challenge",
  "tool.hints.tags": "hints, points, money, joker, shop",

  "tool.media.naam": "Media",
  "tool.media.blurb": "A leader, music, subtitles and atmosphere on screen.",
  "tool.media.familie": "presentation",
  "tool.media.tags": "media, video, music, subtitles, atmosphere, projection",

  "tool.opdrachten.naam": "Challenges",
  "tool.opdrachten.blurb": "Ready-made challenge formats with a working package fragment.",
  "tool.opdrachten.familie": "challenge",
  "tool.opdrachten.tags": "library, challenge, example, format",

  "tool.productie.naam": "Production",
  "tool.productie.blurb": "Run sheet, materials, crew, location, budget and print for the evening.",
  "tool.productie.familie": "production",
  "tool.productie.tags": "run sheet, materials, crew, location, budget, print, checklist",

  "tool.test.naam": "Quiz",
  "tool.test.blurb": "A quiz with questions, answers and a result.",
  "tool.test.familie": "game",
  "tool.test.tags": "quiz, question, answer, score, test",

  "tool.schermen.naam": "Screens",
  "tool.schermen.blurb": "A series of screens for the projection.",
  "tool.schermen.familie": "presentation",
  "tool.schermen.tags": "screens, projection, show, presentation",

  "tool.spelleider.naam": "Host",
  "tool.spelleider.blurb": "Run sheet, pot and emergency button for the host.",
  "tool.spelleider.familie": "game",
  "tool.spelleider.tags": "run sheet, pot, host, emergency button",
} as const satisfies Record<string, Bericht>;

registreerTeksten(toolMetaTekstenEn, "en");
