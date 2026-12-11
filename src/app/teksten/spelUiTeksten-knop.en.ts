import { registreerTeksten } from "../../core/i18n";
import type { Bericht } from "../../core/i18n/types";

export const spelUiTekstenKnopEn = {
  "spel.knop.speler": "Player {nummer}",
  "spel.knop.fout.start": "The round cannot start.",
  "spel.knop.gestart": "The round is running.",
  "spel.knop.fout.druk": "That press does not count.",
  "spel.knop.fout.sluit": "The round cannot close.",
  "spel.knop.gesloten.verborgen": "The round is closed. The host keeps the result.",
  "spel.knop.wint": "{naam} wins.",
  "spel.knop.gesloten": "The round is closed.",
  "spel.knop.fout.beslis": "The host cannot decide this.",
  "spel.knop.gekozen": "The host chose {naam}.",
  "spel.knop.intro": "Everyone presses as fast as they can. Presses within {venster} ms count as a tie. The host decides then.",
  "spel.knop.host.titel.vast": "Host: enter the host code",
  "spel.knop.host.titel.zet": "Host: set the host code",
  "spel.knop.host.uitleg.vast": "This button hides the result. Enter the host code from the package before the first round starts.",
  "spel.knop.host.uitleg.zet": "This button hides the result. Set the host code before the first round starts.",
  "spel.knop.start.titel": "Start a round",
  "spel.knop.start.ronde": "Round",
  "spel.knop.start.knop": "Start round",
  "spel.knop.loopt": "Round running",
  "spel.knop.uitleg": "The first press wins. A tie goes to the host.",
  "spel.knop.toets": "key {toets}",
  "spel.knop.druk": "press",
  "spel.knop.algedrukt": "Already pressed: {namen}.",
  "spel.knop.sluit": "Close round",
  "spel.knop.gesloten.titel": "Round closed",
  "spel.knop.gesloten.uitleg": "The result stays hidden from the players.",
  "spel.knop.host.bekijk.titel": "Host: view the result",
  "spel.knop.host.bekijk.uitleg": "Only the host sees the result. Enter the host code.",
  "spel.knop.gelijk": "Tie: {namen}.",
  "spel.knop.host.kiest": "The host picks one winner.",
  "spel.knop.wint.knop": "{naam} wins",
  "spel.knop.niemand": "Nobody pressed in this round.",
  "spel.knop.beloning": "Reward: {waarde}",
  "spel.knop.straf": "Penalty: {waarde}",
  "spel.knop.verberg": "Hide result",
  "spel.knop.uitslag": "Result",
  "spel.logboek": "Log",
  "spel.spelleider": "Host",

  // Confession
} as const satisfies Record<string, Bericht>;

registreerTeksten(spelUiTekstenKnopEn, "en");
