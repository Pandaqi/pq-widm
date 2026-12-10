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

  "kernui.tip.uitleg": "Uitleg",
  "kernui.tip.docs": "Lees meer in de documentatie",
  "kernui.paneel.inklappen": "Klap dit paneel in",
  "kernui.paneel.uitklappen": "Klap dit paneel uit",
  "kernui.modus.geen": "Geen sessie actief",
  "kernui.modus.sessie": "Sessie: {naam}",
  "kernui.modus.pakket": "Pakket: {naam}",

  "hub.tools.alles": "Alle hulpmiddelen",
  "hub.tools.minder": "Alleen wat ik nu kan gebruiken",
  "hub.tools.uitleg.bruikbaar":
    "Je ziet alleen hulpmiddelen die je nu kunt gebruiken.",
  "hub.tools.uitleg.alles":
    "Deze hulpmiddelen werken pas in een pakket. Open er een om hem in te stellen.",
  "hub.tools.begin": "Begin met {naam}",

  "hub.modus.geen.titel": "Je stelt nog geen pakket samen",
  "hub.modus.geen.tekst":
    "Kies een hulpmiddel. Je maakt dan vanzelf een conceptpakket dat je later bewaart.",
  "hub.modus.pakket.titel": "Je stelt een pakket samen",
  "hub.modus.pakket.tekst":
    "Klik op een hulpmiddel om het aan je pakket toe te voegen.",
  "hub.modus.sessie.titel": "Je speelt nu",
  "hub.modus.sessie.tekst":
    "Klik op een hulpmiddel om het te gebruiken zoals je het hebt ingesteld.",

  "instellingen.snel.titel": "Snelkoppelingen",
  "instellingen.snel.uitleg":
    "Kies welke hulpmiddelen altijd in de header staan. Je kunt er hoogstens acht kiezen.",
  "instellingen.snel.leeg": "Je hebt nog geen snelkoppelingen gekozen.",
  "instellingen.snel.kies": "Zet {naam} in de header",

  "tool.modus.geen.titel": "Dit hulpmiddel staat nog los",
  "tool.modus.geen.tekst":
    "Stel het hulpmiddel hier in. Wil je het bewaren? Maak dan een pakket met dit hulpmiddel.",
  "tool.modus.begin": "Maak een pakket met dit hulpmiddel",
  "tool.modus.pakket.titel": "Onderdeel van een pakket",
  "tool.modus.pakket.tekst":
    "Dit hulpmiddel gebruikt de instellingen uit je pakket. Pas ze aan in de editor.",
  "tool.modus.sessie.titel": "Sessie: {naam}",
  "tool.modus.sessie.tekst":
    "Je gebruikt dit hulpmiddel nu in een lopende sessie.",
  "tool.modus.concept.titel": "Conceptpakket",
  "tool.modus.concept.tekst":
    "Dit pakket groeit terwijl je hulpmiddelen opent. Bewaar het als bestand of open het op de home-pagina.",
  "tool.modus.bewaar": "Bewaar als bestand",
  "tool.modus.open": "Open het pakket",
  "tool.modus.bewaard": "Het pakket staat in je downloads.",
  "tool.modus.instellen": "Instellen",
  "tool.modus.instellen.open": "Uitklappen",
  "tool.modus.instellen.titel": "{naam} instellen",
  "tool.modus.instellen.uitleg":
    "Pas dit hulpmiddel hier aan. De weergave eronder verandert meteen.",
  "tool.modus.instellen.klaar": "Klaar",
} as const satisfies Record<string, Bericht>;

registreerTeksten(kernUiTeksten);
