import { registreerTeksten } from "../../core/i18n";
import type { Bericht } from "../../core/i18n/types";

export const spelUiTekstenOverigEn = {
  "spel.logboek": "Log",
  "spel.spelleider": "Host",
} as const satisfies Record<string, Bericht>;

registreerTeksten(spelUiTekstenOverigEn, "en");
