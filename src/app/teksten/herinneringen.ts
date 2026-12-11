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
  "afterparty.galerij.meta": "Afterparty · media",
  "afterparty.galerij.titel": "Galerij",
  "afterparty.galerij.intro":
    "Alle foto's, video's en opnames van de avond op één plek. Bekijk ze groot of download ze.",
  "afterparty.galerij.leeg":
    "Er zijn geen foto's, video's of opnames gedeeld.",
  "afterparty.galerij.teller": "{aantal} bestanden",
  "afterparty.galerij.tellerEen": "1 bestand",
  "afterparty.galerij.presentatie": "Presentatie",
  "afterparty.galerij.download": "Download",
  "afterparty.galerij.downloadAlles": "Download alles",
  "afterparty.galerij.bezig": "Bezig met downloaden.",
  "afterparty.galerij.klaar": "{aantal} bestanden gedownload.",
  "afterparty.galerij.klaarEen": "1 bestand gedownload.",
  "afterparty.galerij.mist":
    "Niet alle bestanden zijn nog beschikbaar.",
  "afterparty.galerij.open": "Bekijk {naam} groot",
  "afterparty.galerij.alt": "{naam}, gedeeld door {speler}",
  "afterparty.galerij.van": "Van {naam}",
  "afterparty.galerij.cijfer": "Cijfer {cijfer}",
  "afterparty.galerij.winnaar": "Winnaar",
  "afterparty.galerij.soort.foto": "Foto",
  "afterparty.galerij.soort.video": "Video",
  "afterparty.galerij.soort.audio": "Audio",
  "afterparty.galerij.opname": "Opname",
  "afterparty.galerij.inzending": "Inzending",
  "afterparty.galerij.presentatieTitel": "Media van de avond",
  "afterparty.galerij.vorige": "Vorige",
  "afterparty.galerij.volgende": "Volgende",
  "afterparty.galerij.sluit": "Sluit",
  "afterparty.galerij.hint": "Pijlen wisselen, Escape sluit.",
  "afterparty.galerij.geenBestand":
    "Dit bestand is niet meer beschikbaar.",
  "afterparty.galerij.nietBeschikbaar": "Niet beschikbaar",
} as const satisfies Record<string, Bericht>;

registreerTeksten(herinneringenTeksten);
