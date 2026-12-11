import { spelUiTekstenBiechtEn } from "./spelUiTeksten-biecht.en";
import { spelUiTekstenGroepenEn } from "./spelUiTeksten-groepen.en";
import { spelUiTekstenHintsEn } from "./spelUiTeksten-hints.en";
import { spelUiTekstenInzendingEn } from "./spelUiTeksten-inzending.en";
import { spelUiTekstenKnopEn } from "./spelUiTeksten-knop.en";
import { spelUiTekstenMolboekjeEn } from "./spelUiTeksten-molboekje.en";
import { spelUiTekstenOpdrachtenEn } from "./spelUiTeksten-opdrachten.en";
import { spelUiTekstenProductieEn } from "./spelUiTeksten-productie.en";
import { spelUiTekstenSpellenEn } from "./spelUiTeksten-spellen.en";
import { spelUiTekstenSpeurtochtEn } from "./spelUiTeksten-speurtocht.en";
import { registreerTeksten } from "../../core/i18n";

export const spelUiTekstenEn = {
  ...spelUiTekstenBiechtEn,
  ...spelUiTekstenGroepenEn,
  ...spelUiTekstenHintsEn,
  ...spelUiTekstenInzendingEn,
  ...spelUiTekstenKnopEn,
  ...spelUiTekstenMolboekjeEn,
  ...spelUiTekstenOpdrachtenEn,
  ...spelUiTekstenProductieEn,
  ...spelUiTekstenSpellenEn,
  ...spelUiTekstenSpeurtochtEn,
} as const;

registreerTeksten(spelUiTekstenEn, "en");
