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
  "tool.code.blurb": "Een code intoetsen om een slot te openen.",
  "tool.code.familie": "spel",
  "tool.code.tags": "code, slot, kluis, poging, hint",
} as const satisfies Record<string, Bericht>;

const timer = {
  "tool.timer.naam": "Timer",
  "tool.timer.blurb": "Een grote klok voor elke opdracht.",
  "tool.timer.familie": "tijd",
  "tool.timer.tags": "klok, aftellen, opdracht",
} as const satisfies Record<string, Bericht>;

const executie = {
  "tool.executie.naam": "Executie",
  "tool.executie.blurb": "De ceremonie na de test, met de mol geheim.",
  "tool.executie.familie": "spel",
  "tool.executie.tags": "executie, afvaller, mol",
} as const satisfies Record<string, Bericht>;

const portofoon = {
  "tool.portofoon.naam": "Portofoon",
  "tool.portofoon.blurb": "Een tijdelijke chat binnen de sessie.",
  "tool.portofoon.familie": "verbinding",
  "tool.portofoon.tags": "chat, kanaal, anoniem, overleg",
} as const satisfies Record<string, Bericht>;

const hoofdkwartier = {
  "tool.hoofdkwartier.naam": "Hoofdkwartier",
  "tool.hoofdkwartier.blurb": "Een controlekamer met camera's, chat, notities en opnames.",
  "tool.hoofdkwartier.familie": "verbinding",
  "tool.hoofdkwartier.tags": "camera, audio, controlekamer, opname, chat",
} as const satisfies Record<string, Bericht>;

const mol = {
  "tool.mol.naam": "Mol",
  "tool.mol.blurb": "Rolcheck, molpost, hints en geheime opdrachten.",
  "tool.mol.familie": "geheim",
  "tool.mol.tags": "mol, rol, hint, geheim, joker, vrijstelling",
} as const satisfies Record<string, Bericht>;

const spellen = {
  "tool.spellen.naam": "Spellen",
  "tool.spellen.blurb": "Jokers, de pot, veiling, koffers, bommen en de jury.",
  "tool.spellen.familie": "spel",
  "tool.spellen.tags": "joker, geld, pot, veiling, koffer, jury",
} as const satisfies Record<string, Bericht>;

const speurtocht = {
  "tool.speurtocht.naam": "Speurtocht",
  "tool.speurtocht.blurb": "Checkpoints met QR, GPS of een code, in een vaste volgorde.",
  "tool.speurtocht.familie": "opdracht",
  "tool.speurtocht.tags": "speurtocht, qr, gps, checkpoint, buiten",
} as const satisfies Record<string, Bericht>;

const foto = {
  "tool.foto.naam": "Foto",
  "tool.foto.blurb": "Foto's inzamelen, beoordelen en één winnaar kiezen.",
  "tool.foto.familie": "opdracht",
  "tool.foto.tags": "foto, inzending, galerij, beoordeling",
} as const satisfies Record<string, Bericht>;

const video = {
  "tool.video.naam": "Video",
  "tool.video.blurb": "Video's inzamelen, beoordelen en één winnaar kiezen.",
  "tool.video.familie": "opdracht",
  "tool.video.tags": "video, inzending, galerij, beoordeling",
} as const satisfies Record<string, Bericht>;

const knop = {
  "tool.knop.naam": "Knop",
  "tool.knop.blurb": "Eén gedeeld scherm waarop spelers zo snel mogelijk drukken.",
  "tool.knop.familie": "opdracht",
  "tool.knop.tags": "knop, reactie, tiebreak, scherm",
} as const satisfies Record<string, Bericht>;

const biecht = {
  "tool.biecht.naam": "Biecht",
  "tool.biecht.blurb": "Vragen aan de mol, zonder dat de mol verraden wordt.",
  "tool.biecht.familie": "opdracht",
  "tool.biecht.tags": "biecht, mol, vraag, antwoord",
} as const satisfies Record<string, Bericht>;

const molboekje = {
  "tool.molboekje.naam": "Molboekje",
  "tool.molboekje.blurb": "Een privéboekje per speler dat de finale voedt.",
  "tool.molboekje.familie": "opdracht",
  "tool.molboekje.tags": "molboekje, verdenking, privé, finale",
} as const satisfies Record<string, Bericht>;

const hints = {
  "tool.hints.naam": "Hints",
  "tool.hints.blurb": "Hints kopen met punten, geld of een joker.",
  "tool.hints.familie": "opdracht",
  "tool.hints.tags": "hints, punten, geld, joker, winkel",
} as const satisfies Record<string, Bericht>;

const media = {
  "tool.media.naam": "Media",
  "tool.media.blurb": "Een leader, muziek, ondertitels en sfeer op het scherm.",
  "tool.media.familie": "presentatie",
  "tool.media.tags": "media, video, muziek, ondertitels, sfeer, projectie",
} as const satisfies Record<string, Bericht>;

const opdrachten = {
  "tool.opdrachten.naam": "Opdrachten",
  "tool.opdrachten.blurb": "Kant-en-klare opdrachtvormen met een werkend pakketfragment.",
  "tool.opdrachten.familie": "opdracht",
  "tool.opdrachten.tags": "bibliotheek, opdracht, voorbeeld, vorm",
} as const satisfies Record<string, Bericht>;

const productie = {
  "tool.productie.naam": "Productie",
  "tool.productie.blurb": "Draaiboek, materiaal, crew, locatie, budget en print voor de avond.",
  "tool.productie.familie": "productie",
  "tool.productie.tags": "draaiboek, materiaal, crew, locatie, budget, print, checklist",
} as const satisfies Record<string, Bericht>;

const test = {
  "tool.test.naam": "Test",
  "tool.test.blurb": "Een quiz met vragen, antwoorden en een uitslag.",
  "tool.test.familie": "spel",
  "tool.test.tags": "quiz, vraag, antwoord, score, test",
} as const satisfies Record<string, Bericht>;

const schermen = {
  "tool.schermen.naam": "Schermen",
  "tool.schermen.blurb": "Een reeks schermen voor de projectie.",
  "tool.schermen.familie": "presentatie",
  "tool.schermen.tags": "schermen, projectie, show, presentatie",
} as const satisfies Record<string, Bericht>;

const spelleider = {
  "tool.spelleider.naam": "Spelleider",
  "tool.spelleider.blurb": "Draaiboek, pot en noodknop voor de host.",
  "tool.spelleider.familie": "spel",
  "tool.spelleider.tags": "draaiboek, pot, host, noodknop",
} as const satisfies Record<string, Bericht>;

export const toolMetaTeksten = {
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

registreerTeksten(toolMetaTeksten);
