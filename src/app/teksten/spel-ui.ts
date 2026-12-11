import { spelUiTekstenBiecht } from "./spelUiTeksten-biecht";
import { spelUiTekstenGroepen } from "./spelUiTeksten-groepen";
import { spelUiTekstenHints } from "./spelUiTeksten-hints";
import { spelUiTekstenInzending } from "./spelUiTeksten-inzending";
import { spelUiTekstenKnop } from "./spelUiTeksten-knop";
import { spelUiTekstenMolboekje } from "./spelUiTeksten-molboekje";
import { spelUiTekstenOpdrachten } from "./spelUiTeksten-opdrachten";
import { spelUiTekstenProductie } from "./spelUiTeksten-productie";
import { spelUiTekstenSpellen } from "./spelUiTeksten-spellen";
import { spelUiTekstenSpeurtocht } from "./spelUiTeksten-speurtocht";
import { registreerTeksten } from "../../core/i18n";

export const spelUiTeksten = {
  ...spelUiTekstenBiecht,
  ...spelUiTekstenGroepen,
  ...spelUiTekstenHints,
  ...spelUiTekstenInzending,
  ...spelUiTekstenKnop,
  ...spelUiTekstenMolboekje,
  ...spelUiTekstenOpdrachten,
  ...spelUiTekstenProductie,
  ...spelUiTekstenSpellen,
  ...spelUiTekstenSpeurtocht,
} as const;

registreerTeksten(spelUiTeksten);
