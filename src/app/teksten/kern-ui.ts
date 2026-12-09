/**
 * Teksten van de shell, de executie- en portofoonweergave en kleine
 * restplekken die nog geen eigen module hadden.
 */
import { registreerTeksten } from "../../core/i18n";
import type { Bericht } from "../../core/i18n/types";

export const kernUiTeksten = {
  "kernui.executie.titel": "Executie",
  "kernui.executie.status.kandidaat":
    "Kandidaat {nummer} van {totaal}: {naam}. {kleur}",
  "kernui.executie.status.afvaller": "Afvaller: {namen}.",
  "kernui.executie.status.geenAfvaller": "Geen afvaller deze ronde.",
  "kernui.executie.status.mol": "De mol is {naam}.",
  "kernui.executie.zwart.titel": "Zwarte vrijstelling",
  "kernui.executie.zwart.uitleg":
    "{naam} wijst een speler aan die deze ronde afvalt.",
  "kernui.executie.zwart.doelwit": "Doelwit",

  "kernui.spelleider.troefNietBeschikbaar": "Deze troef is niet beschikbaar.",
  "kernui.spelleider.lobbyNietBewaard":
    "De lobby kon niet worden bewaard. De deelnemer werkt wel in dit tabblad.",
  "kernui.spelleider.lobbyWijzigingNietBewaard":
    "De lobby kon niet worden bewaard. De wijziging geldt alleen in dit tabblad.",

  "kernui.portofoon.bestand.soort":
    "Kies een foto, een video of een geluidsbestand.",
  "kernui.portofoon.bestand.fotosUit":
    "Foto's sturen staat uit voor deze chat.",
  "kernui.portofoon.bestand.videosUit":
    "Video's sturen staat uit voor deze chat.",
  "kernui.portofoon.bestand.audioUit":
    "Audio sturen staat uit voor deze chat.",
  "kernui.portofoon.bestand.leeg": "Dit bestand is leeg.",
  "kernui.portofoon.bestand.teGroot":
    "Dit bestand is groter dan 50 MB. Verklein het eerst.",
  "kernui.portofoon.bestand.beschrijvingNodig":
    "Geef eerst een korte beschrijving van het bestand.",
  "kernui.portofoon.bestand.nietVerbonden":
    "Een bestand sturen kan pas als je verbonden bent.",
  "kernui.portofoon.bestand.label": "Bestand",
  "kernui.portofoon.bestand.met": "Bestand: {naam}",
  "kernui.portofoon.bestand.kiezen": "Bestand kiezen",
  "kernui.portofoon.bestand.beschrijving":
    "Beschrijving voor wie het niet ziet of hoort",
  "kernui.portofoon.bestand.voorbeeld":
    "Bijvoorbeeld: de blauwe deur met het nummer 12",
  "kernui.portofoon.bestand.weghalen": "Bestand weghalen",
  "kernui.code.master.uitleg": "Open het actieve slot zonder een poging te tellen.",
  "kernui.veld.geen": "geen",
  "kernui.open": "Open",
} as const satisfies Record<string, Bericht>;

registreerTeksten(kernUiTeksten);
