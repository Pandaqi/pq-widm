/**
 * De portofoon-tool. Elke tool draagt zo zijn eigen teksten.
 *
 * Deze module registreert zichzelf. Wordt het onderdeel niet gebouwd, dan
 * wordt deze module nooit geladen en blijven de teksten uit de bundel.
 */
import { registreerTeksten } from "../../core/i18n";
import type { Bericht } from "../../core/i18n/types";

export const portofoonTeksten = {
  "portofoon.meta": "Ingebouwd hulpmiddel · verbinding",
  "portofoon.titel": "Portofoon",
  "portofoon.intro":
    "Een tijdelijke chat voor deze sessie. Na het stoppen blijft er niets van over.",

  "portofoon.paneel.titel": "De portofoon",
  "portofoon.paneel.leeg":
    "Je pakket heeft nog geen Portofoon-blok. Voeg er een toe als je wilt chatten.",
  "portofoon.paneel.start": "Start de portofoon",
  "portofoon.paneel.legUit":
    "Start \"{naam}\" om een tijdelijk kanaal te openen. Spelers zien het op hun telefoon zodra ze zijn toegelaten.",
  "portofoon.paneel.namenZichtbaar": "Namen zichtbaar",
  "portofoon.paneel.verwijderVraag":
    "Verwijder {naam} uit het kanaal? Diegene kan niet opnieuw meedoen zonder nieuwe goedkeuring.",
  "portofoon.paneel.stop": "Stop de portofoon",
  "portofoon.paneel.stopVraag":
    "Stop de portofoon? Alle berichten verdwijnen en spelers kunnen niet meer chatten.",
  "portofoon.paneel.open": "Kanaal open",
  "portofoon.paneel.gesloten": "Kanaal gesloten",
  "portofoon.paneel.kanaal": "Kanaal",
  "portofoon.paneel.alleKanalen": "Alle kanalen",
  "portofoon.paneel.geenGroepKanaal": "Geen groep",
  "portofoon.paneel.kanaalSessie": "de kamercode van deze sessie",
  "portofoon.paneel.wisKanaalVraag":
    "Wis de berichten van dit kanaal? De deelnemers blijven in het kanaal.",
  "portofoon.paneel.anoniem": "Anoniem",
  "portofoon.paneel.max": "Maximaal {aantal} berichten per speler",
  "portofoon.paneel.onbeperkt": "Onbeperkt aantal berichten",
  "portofoon.paneel.snelheid": "Maximaal {aantal} per minuut",
  "portofoon.paneel.geschiedenis": "{aantal} eerdere berichten voor een late joiner",
  "portofoon.paneel.deelnemers": "Deelnemers",
  "portofoon.paneel.geenDeelnemers": "Er is nog niemand lid.",
  "portofoon.paneel.berichten": "Berichten",
  "portofoon.paneel.geenBerichten": "Er zijn nog geen berichten.",
  "portofoon.paneel.bericht": "{aantal} bericht",
  "portofoon.paneel.berichtenAantal": "{aantal} berichten",
  "portofoon.paneel.demp": "Demp",
  "portofoon.paneel.ontdemp": "Laat weer meedoen",
  "portofoon.paneel.verwijder": "Verwijder uit kanaal",
  "portofoon.paneel.gedempt": "gedempt",
  "portofoon.paneel.wis": "Wis kanaal",
  "portofoon.paneel.wisVraag":
    "Wis alle berichten? De deelnemers blijven in het kanaal.",
  "portofoon.paneel.sluit": "Sluit kanaal",
  "portofoon.paneel.sluitVraag":
    "Sluit het kanaal? Niemand kan daarna nog een bericht sturen. De berichten blijven staan tot je stopt.",
  "portofoon.paneel.export": "Exporteer transcript",
  "portofoon.paneel.exportKlaar": "Het transcript is gedownload.",
  "portofoon.paneel.uitlegAnoniem":
    "Spelers zien alleen een kleur en een symbool. Jij ziet hier de namen.",
  "portofoon.paneel.uitlegModeratie":
    "Jij bent de moderator. Er is geen automatische filter.",
  "portofoon.paneel.nodig": "Start eerst de verbinding in de lobby.",
  "portofoon.paneel.geenVerbinding":
    "De chat werkt lokaal, maar andere apparaten zijn nu niet bereikbaar.",

  "portofoon.speler.titel": "Portofoon",
  "portofoon.speler.jij": "Jij",
  "portofoon.speler.anoniem": "Anoniem",
  "portofoon.speler.systeem": "Systeem",
  "portofoon.speler.eerder": "Eerdere berichten",
  "portofoon.speler.niks": "Nog geen berichten. Typ iets om te beginnen.",
  "portofoon.speler.placeholder": "Typ een bericht",
  "portofoon.speler.stuur": "Stuur",
  "portofoon.speler.teLang": "Te lang",
  "portofoon.speler.nog": "Je hebt nog {aantal} berichten.",
  "portofoon.speler.nogEen": "Je hebt nog 1 bericht.",
  "portofoon.speler.op": "Je maximum is bereikt.",
  "portofoon.speler.gedempt":
    "Je bent gedempt door de spelleider. Je kunt even niet meedoen.",
  "portofoon.speler.gesloten": "De spelleider heeft het kanaal gesloten.",
  "portofoon.speler.gestopt": "Deze portofoon is gestopt.",
  "portofoon.speler.verzonden": "Verzonden",
  "portofoon.speler.ontvangen": "Ontvangen door de host",
  "portofoon.speler.bijIedereen": "Bij iedereen",
  "portofoon.speler.bijAantal": "Bij {aantal} van {totaal}",
  "portofoon.speler.wachtrij": "{aantal} berichten wachten op verbinding.",
  "portofoon.speler.inWachtrij": "Je bericht staat in de wachtrij.",
  "portofoon.speler.geenBevestiging":
    "Geen bevestiging van de host. Probeer het opnieuw.",
  "portofoon.speler.meldingenAan": "Meldingen aan",
  "portofoon.speler.meldingenUit": "Meldingen uit",
  "portofoon.speler.meldingenGeweigerd":
    "Meldingen zijn geblokkeerd in je browser.",
  "portofoon.speler.snelheid": "Rustig aan. Probeer het over {seconden} seconden opnieuw.",
  "portofoon.speler.kanaal": "Jouw kanaal: {naam}",
  "portofoon.speler.geenKanaal":
    "Je bent nog niet aan een groep gekoppeld. Vraag de spelleider om je bij een groep te zetten.",
  "portofoon.speler.offline":
    "Geen verbinding. Je bericht blijft als concept staan tot de verbinding terug is.",
  "portofoon.speler.verwijder": "Verwijder",
  "portofoon.speler.verwijderd": "Je bericht is verwijderd.",
  "portofoon.speler.verwijderFout": "Dit bericht kun je niet meer verwijderen.",
  "portofoon.speler.eigenBericht": "Jij schreef",
  "portofoon.speler.max": "Maximum bereikt",
  "portofoon.speler.leeg": "Typ eerst een bericht.",

  "portofoon.view.titel": "Portofoon",
  "portofoon.view.intro":
    "De portofoon is een chat binnen een sessie. Start hem in de spelleider, dan verschijnt hij op de telefoon van elke toegelaten speler.",
  "portofoon.view.start": "Open de spelleider",
  "portofoon.view.uitleg":
    "De spelleider bewaart de berichten en kan dempen, verwijderen, wissen en sluiten. Zonder netwerk werkt alleen de chat tussen vensters op hetzelfde apparaat.",
  "portofoon.view.kanaal": "Kanaal",
  "portofoon.view.anoniem": "Anoniem",
  "portofoon.view.max": "Maximale berichten",
  "portofoon.view.geschiedenis": "Geschiedenis",
  "portofoon.view.snelheid": "Snelheid",
  "portofoon.view.moderatie": "Moderatie",
} as const satisfies Record<string, Bericht>;

registreerTeksten(portofoonTeksten);
