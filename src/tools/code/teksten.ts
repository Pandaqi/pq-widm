/**
 * De teksten van de code-tool. Wordt het onderdeel niet gebouwd, dan wordt
 * deze module nooit geladen en blijven de teksten uit de bundel.
 */
import { registreerTeksten } from "../../core/i18n";
import type { Bericht } from "../../core/i18n/types";

export const codeTeksten = {
  "code.meta": "Ingebouwde tool · spel",
  "code.eigenWeergave": "Eigen weergave uit {pakket}.",
  "code.titel": "De code",
  "code.intro": "Een code intoetsen om een slot te openen.",
  "code.geen.titel": "Geen code in dit pakket.",
  "code.geen.tekst": "Voeg een Code-blok toe aan je pakket.",
  "code.kies.titel": "Kies de code",
  "code.slots": "{aantal} slots",
  "code.slot": "{aantal} slot",
  "code.start": "Start de code",
  "code.stop": "Stop de code",
  "code.slotVan": "Slot {nummer} van {totaal}",
  "code.pogingVan": "Poging {gebruikt} van {max}",
  "code.poging": "Poging {gebruikt}",
  "code.laatstePoging": "Dit is je laatste poging.",
  "code.verwacht": "Verwacht {aantal} tekens.",
  "code.verwachtEen": "Verwacht 1 teken.",
  "code.leeg": "Vul alle velden in.",
  "code.volgende": "Volgende slot",
  "code.afronden": "Afronden",
  "code.ontgrendel": "Ontgrendel slot",
  "code.resetSlot": "Reset slot",
  "code.reset": "Reset de code",
  "code.master": "Mastercode",
  "code.masterKnop": "Ontgrendel met mastercode",
  "code.masterFout": "De mastercode klopt niet.",
  "code.klaar": "De reeks is klaar.",
  "code.verder": "Verder",
  "code.verstuur": "Verstuur",
  "code.log.titel": "Log",
  "code.log.leeg": "Nog geen gebeurtenissen.",
  "code.hint": "Hint",
  "code.projectie": "Open het scherm",
  "code.projectie.geen": "Open eerst het scherm.",
  "code.problemen": "Los deze punten eerst op.",
  "code.reeks": "Reeks",
  "code.startUitleg":
    "De speler typt het antwoord op zijn telefoon. Jij ziet elke poging.",
  "code.startKlaar": "De code is klaar.",
  "code.opnieuw": "Opnieuw",
  "code.veld": "Veld {nummer}",
  "code.schermKlaar": "De code is klaar.",
  "code.schermStart": "De code begint.",
  "code.schermWacht": "Wachten op de spelleider.",
  "code.schermVrijgave": "Het slot is open.",
  "code.stand": "Stand",
  "code.open": "Open",
} as const satisfies Record<string, Bericht>;

registreerTeksten(codeTeksten);
