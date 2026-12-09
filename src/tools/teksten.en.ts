import { registreerTeksten } from "../core/i18n";
import type { Bericht } from "../core/i18n/types";

declare const __PQ_CODE__: boolean | undefined;
declare const __PQ_TIMER__: boolean | undefined;
declare const __PQ_EXECUTIE__: boolean | undefined;
declare const __PQ_PORTOFOON__: boolean | undefined;
declare const __PQ_HOOFDKWARTIER__: boolean | undefined;
declare const __PQ_MOL__: boolean | undefined;
declare const __PQ_SPELLEN__: boolean | undefined;
declare const __PQ_SPEURTOCHT__: boolean | undefined;
declare const __PQ_FOTO__: boolean | undefined;
declare const __PQ_VIDEO__: boolean | undefined;
declare const __PQ_KNOP__: boolean | undefined;
declare const __PQ_BIECHT__: boolean | undefined;
declare const __PQ_MOLBOEKJE__: boolean | undefined;
declare const __PQ_HINTS__: boolean | undefined;
declare const __PQ_MEDIA__: boolean | undefined;
declare const __PQ_OPDRACHTEN__: boolean | undefined;
declare const __PQ_PRODUCTIE__: boolean | undefined;

const code = {
  "tool.code.naam": "Code",
  "tool.code.blurb": "Enter a code to open a lock.",
  "tool.code.familie": "game",
  "tool.code.tags": "code, lock, vault, attempt, hint",
} as const satisfies Record<string, Bericht>;

const timer = {
  "tool.timer.naam": "Timer",
  "tool.timer.blurb": "A big clock for any challenge.",
  "tool.timer.familie": "time",
  "tool.timer.tags": "clock, countdown, challenge",
} as const satisfies Record<string, Bericht>;

const executie = {
  "tool.executie.naam": "Elimination",
  "tool.executie.blurb": "The ceremony after the quiz, with the mole kept secret.",
  "tool.executie.familie": "game",
  "tool.executie.tags": "elimination, eliminated player, mole",
} as const satisfies Record<string, Bericht>;

const portofoon = {
  "tool.portofoon.naam": "Radio",
  "tool.portofoon.blurb": "A temporary chat inside the session.",
  "tool.portofoon.familie": "connection",
  "tool.portofoon.tags": "chat, channel, anonymous, consult",
} as const satisfies Record<string, Bericht>;

const hoofdkwartier = {
  "tool.hoofdkwartier.naam": "Headquarters",
  "tool.hoofdkwartier.blurb": "A control room with cameras, chat, notes and recordings.",
  "tool.hoofdkwartier.familie": "connection",
  "tool.hoofdkwartier.tags": "camera, audio, control room, recording, chat",
} as const satisfies Record<string, Bericht>;

const mol = {
  "tool.mol.naam": "Mole",
  "tool.mol.blurb": "Role check, mole mail, hints and secret challenges.",
  "tool.mol.familie": "secret",
  "tool.mol.tags": "mole, role, hint, secret, joker, exemption",
} as const satisfies Record<string, Bericht>;

const spellen = {
  "tool.spellen.naam": "Games",
  "tool.spellen.blurb": "Jokers, pot, auction, suitcases, bombs and the jury.",
  "tool.spellen.familie": "game",
  "tool.spellen.tags": "joker, money, auction, suitcase, jury, pot",
} as const satisfies Record<string, Bericht>;

const speurtocht = {
  "tool.speurtocht.naam": "Treasure hunt",
  "tool.speurtocht.blurb": "Checkpoints with QR, GPS or a code, in a fixed order.",
  "tool.speurtocht.familie": "challenge",
  "tool.speurtocht.tags": "treasure hunt, qr, gps, checkpoint, outside",
} as const satisfies Record<string, Bericht>;

const foto = {
  "tool.foto.naam": "Photo",
  "tool.foto.blurb": "Collect photos, score them and pick one winner.",
  "tool.foto.familie": "challenge",
  "tool.foto.tags": "photo, entry, gallery, scoring",
} as const satisfies Record<string, Bericht>;

const video = {
  "tool.video.naam": "Video",
  "tool.video.blurb": "Collect videos, score them and pick one winner.",
  "tool.video.familie": "challenge",
  "tool.video.tags": "video, entry, gallery, scoring",
} as const satisfies Record<string, Bericht>;

const knop = {
  "tool.knop.naam": "Button",
  "tool.knop.blurb": "One shared screen where players press as fast as they can.",
  "tool.knop.familie": "challenge",
  "tool.knop.tags": "button, reaction, tiebreak, screen",
} as const satisfies Record<string, Bericht>;

const biecht = {
  "tool.biecht.naam": "Confession",
  "tool.biecht.blurb": "Ask the mole questions without giving the mole away.",
  "tool.biecht.familie": "challenge",
  "tool.biecht.tags": "confession, mole, question, answer",
} as const satisfies Record<string, Bericht>;

const molboekje = {
  "tool.molboekje.naam": "Mole notebook",
  "tool.molboekje.blurb": "A private notebook per player that feeds the final.",
  "tool.molboekje.familie": "challenge",
  "tool.molboekje.tags": "notebook, suspicion, private, final",
} as const satisfies Record<string, Bericht>;

const hints = {
  "tool.hints.naam": "Hints",
  "tool.hints.blurb": "Buy hints with points, money or a joker.",
  "tool.hints.familie": "challenge",
  "tool.hints.tags": "hints, points, money, joker, shop",
} as const satisfies Record<string, Bericht>;

const media = {
  "tool.media.naam": "Media",
  "tool.media.blurb": "A leader, music, subtitles and atmosphere on screen.",
  "tool.media.familie": "presentation",
  "tool.media.tags": "media, video, music, subtitles, atmosphere, projection",
} as const satisfies Record<string, Bericht>;

const opdrachten = {
  "tool.opdrachten.naam": "Challenges",
  "tool.opdrachten.blurb": "Ready-made challenge formats with a working package fragment.",
  "tool.opdrachten.familie": "challenge",
  "tool.opdrachten.tags": "library, challenge, example, format",
} as const satisfies Record<string, Bericht>;

const productie = {
  "tool.productie.naam": "Production",
  "tool.productie.blurb": "Run sheet, materials, crew, location, budget and print for the evening.",
  "tool.productie.familie": "production",
  "tool.productie.tags": "run sheet, materials, crew, location, budget, print, checklist",
} as const satisfies Record<string, Bericht>;

const test = {
  "tool.test.naam": "Quiz",
  "tool.test.blurb": "A quiz with questions, answers and a result.",
  "tool.test.familie": "game",
  "tool.test.tags": "quiz, question, answer, score, test",
} as const satisfies Record<string, Bericht>;

const schermen = {
  "tool.schermen.naam": "Screens",
  "tool.schermen.blurb": "A series of screens for the projection.",
  "tool.schermen.familie": "presentation",
  "tool.schermen.tags": "screens, projection, show, presentation",
} as const satisfies Record<string, Bericht>;

const spelleider = {
  "tool.spelleider.naam": "Host",
  "tool.spelleider.blurb": "Run sheet, pot and emergency button for the host.",
  "tool.spelleider.familie": "game",
  "tool.spelleider.tags": "run sheet, pot, host, emergency button",
} as const satisfies Record<string, Bericht>;

export const toolMetaTekstenEn = {
  ...(typeof __PQ_CODE__ === "undefined" || __PQ_CODE__ ? code : {}),
  ...(typeof __PQ_TIMER__ === "undefined" || __PQ_TIMER__ ? timer : {}),
  ...(typeof __PQ_EXECUTIE__ === "undefined" || __PQ_EXECUTIE__ ? executie : {}),
  ...(typeof __PQ_PORTOFOON__ === "undefined" || __PQ_PORTOFOON__ ? portofoon : {}),
  ...(typeof __PQ_HOOFDKWARTIER__ === "undefined" || __PQ_HOOFDKWARTIER__ ? hoofdkwartier : {}),
  ...(typeof __PQ_MOL__ === "undefined" || __PQ_MOL__ ? mol : {}),
  ...(typeof __PQ_SPELLEN__ === "undefined" || __PQ_SPELLEN__ ? spellen : {}),
  ...(typeof __PQ_SPEURTOCHT__ === "undefined" || __PQ_SPEURTOCHT__ ? speurtocht : {}),
  ...(typeof __PQ_FOTO__ === "undefined" || __PQ_FOTO__ ? foto : {}),
  ...(typeof __PQ_VIDEO__ === "undefined" || __PQ_VIDEO__ ? video : {}),
  ...(typeof __PQ_KNOP__ === "undefined" || __PQ_KNOP__ ? knop : {}),
  ...(typeof __PQ_BIECHT__ === "undefined" || __PQ_BIECHT__ ? biecht : {}),
  ...(typeof __PQ_MOLBOEKJE__ === "undefined" || __PQ_MOLBOEKJE__ ? molboekje : {}),
  ...(typeof __PQ_HINTS__ === "undefined" || __PQ_HINTS__ ? hints : {}),
  ...(typeof __PQ_MEDIA__ === "undefined" || __PQ_MEDIA__ ? media : {}),
  ...(typeof __PQ_OPDRACHTEN__ === "undefined" || __PQ_OPDRACHTEN__ ? opdrachten : {}),
  ...(typeof __PQ_PRODUCTIE__ === "undefined" || __PQ_PRODUCTIE__ ? productie : {}),
  ...test,
  ...schermen,
  ...spelleider,
} as const satisfies Record<string, Bericht>;

registreerTeksten(toolMetaTekstenEn, "en");
