/**
 * De wizard voor een nieuwe avond.
 *
 * Deze module registreert zichzelf. Wordt het onderdeel niet gebouwd, dan
 * wordt deze module nooit geladen en blijven de teksten uit de bundel.
 */
import { registreerTeksten } from "../../core/i18n";
import type { Bericht } from "../../core/i18n/types";

export const wizardTeksten = {
  "wizard.titel": "Nieuwe avond",
  "wizard.intro": "Vijf korte stappen naar een geldig pakket. Je kunt alles later aanpassen.",
  "wizard.stap.1": "Naam en duur",
  "wizard.stap.2": "Spelers",
  "wizard.stap.3": "Opdrachten",
  "wizard.stap.4": "Thema",
  "wizard.stap.5": "Controleren",
  "wizard.naam": "Naam van de avond",
  "wizard.naamHelp": "Bijvoorbeeld: De Verdwenen Burgemeester.",
  "wizard.duur": "Duur in minuten",
  "wizard.duurHelp": "Een ruwe schatting is genoeg.",
  "wizard.stap1Fout": "Vul een naam in en een duur van minstens één minuut.",
  "wizard.spelers": "Spelers",
  "wizard.spelersHelp": "Eén naam per regel. Minstens twee spelers.",
  "wizard.spelersFout": "Vul minstens twee spelers in.",
  "wizard.dubbeleSpelers": "Deze namen staan er dubbel: {namen}.",
  "wizard.opdrachten": "Opdrachten",
  "wizard.opdrachtenHelp": "Elke opdracht krijgt een naam. Kies de hulpmiddelen die je nodig hebt.",
  "wizard.opdrachtNaam": "Naam van de opdracht",
  "wizard.opdrachtToevoegen": "Opdracht toevoegen",
  "wizard.opdrachtVerwijderen": "Verwijderen",
  "wizard.tools": "Hulpmiddelen",
  "wizard.eersteOpdracht": "De eerste opdracht",
  "wizard.standaardNaam": "Mijn molavond",
  "wizard.opdrachtStandaard": "Opdracht {nummer}",
  "wizard.thema": "Thema",
  "wizard.themaHelp": "Kies de sfeer van de app. Je kunt hem later altijd wisselen bij Thema.",
  "wizard.controle": "Controleren",
  "wizard.controleHelp": "Dit bestand krijgt de app. Je kunt het downloaden of direct openen.",
  "wizard.geenFouten": "Geen fouten.",
  "wizard.fouten": "Los deze meldingen nog op:",
  "wizard.terug": "Terug",
  "wizard.volgende": "Volgende",
  "wizard.download": "Download .widm",
  "wizard.naarEditor": "Open in de editor",
  "wizard.start": "Open de avond",
  "wizard.startHelp": "De app opent het pakket in de pakketweergave. Je kunt het daarna nog aanpassen.",
  "wizard.stap3Fout": "Voeg minstens één opdracht met een naam toe.",
} as const satisfies Record<string, Bericht>;

registreerTeksten(wizardTeksten);
