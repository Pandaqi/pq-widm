import { registreerTeksten } from "../../core/i18n";
import type { Bericht } from "../../core/i18n/types";

export const herinneringenTeksten = {
  "herinneringen.meta": "Sessie · herinneringen",
  "herinneringen.titel": "Herinneringen",
  "herinneringen.intro":
    "Alles wat tijdens de avond gebeurde, verzameld op één tijdlijn. Chat, resultaten en belangrijke momenten blijven in deze sessie bewaard.",
    "herinneringen.leeg": "Er is nog niets om terug te kijken. Start een hulpmiddel of laat spelers chatten.",
  "herinneringen.start": "Start afterparty",
  "herinneringen.export": "Exporteer tijdlijn",
  "herinneringen.bekijk": "Bekijk dit moment",
  "herinneringen.chat": "Chat",
  "herinneringen.log": "Logboek",
  "herinneringen.resultaat": "Resultaat",
  "herinneringen.test": "Test",
  "herinneringen.opname": "Opname",
  "herinneringen.afterparty.titel": "Afterparty",
  "herinneringen.afterparty.hint":
    "Pijlen wisselen, spatie pauzeert, Escape sluit.",
  "herinneringen.afterparty.vorige": "Vorige",
  "herinneringen.afterparty.volgende": "Volgende",
  "herinneringen.afterparty.pauze": "Pauze",
  "herinneringen.afterparty.speel": "Speel",
  "herinneringen.afterparty.sluit": "Sluit",
  "herinneringen.afterparty.teller": "{huidig} van {totaal}",
  "herinneringen.afterparty.klaar": "Dat was de avond.",
  "herinneringen.export.klaar": "De tijdlijn is gedownload.",
} as const satisfies Record<string, Bericht>;

registreerTeksten(herinneringenTeksten);
