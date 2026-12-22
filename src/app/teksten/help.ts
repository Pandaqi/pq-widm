/**
 * De ingebouwde hulppagina.
 *
 * Deze module registreert zichzelf. Wordt het onderdeel niet gebouwd, dan
 * wordt deze module nooit geladen en blijven de teksten uit de bundel.
 */
import { registreerTeksten } from "../../core/i18n";
import type { Bericht } from "../../core/i18n/types";

export const helpTeksten = {
  "app.help.titel": "Hulp",
  "app.help.tekst": "Alles om een avond te leiden. Deze pagina werkt ook zonder internet.",
  "app.help.avond": "Zo speel je een avond",
  "app.help.stap.1.titel": "Kies of maak een avond",
  "app.help.stap.1.tekst": "Probeer de demo, pak een avond uit de galerij of maak er zelf een.",
  "app.help.stap.2.titel": "Start de avond",
  "app.help.stap.2.tekst": "Vul de namen in en kies de mol. Telefoons meedoen is een keuze.",
  "app.help.stap.3.titel": "Speel de opdrachten",
  "app.help.stap.3.tekst": "Druk op Start bij een opdracht. De juiste hulpmiddelen verschijnen vanzelf.",
  "app.help.stap.4.titel": "Doe de test",
  "app.help.stap.4.tekst": "Start de test, onthul de uitslag en speel de executie. Groen blijft, rood ligt eruit.",
  "app.help.stap.5.titel": "Praat na",
  "app.help.stap.5.tekst": "Druk op Rond de avond af. Daarna kijk je alles samen terug.",
  "app.help.mis": "Er gaat iets mis",
  "app.help.vraag.telefoon": "Een telefoon komt niet binnen",
  "app.help.antwoord.telefoon": "Zet beide apparaten op hetzelfde wifi. Laat de speler de kamercode opnieuw typen. Zet bij Instellingen de optie Alleen lokaal uit.",
  "app.help.vraag.scherm": "Het tweede scherm opent niet",
  "app.help.antwoord.scherm": "Je browser houdt nieuwe vensters tegen. Sta pop-ups toe, of typ de link onder de QR-code over op het andere apparaat.",
  "app.help.vraag.geluid": "Ik hoor geen geluid",
  "app.help.antwoord.geluid": "Klik eerst een keer in de app. Test daarna het geluid bij Instellingen.",
  "app.help.vraag.internet": "Er is geen internet",
  "app.help.antwoord.internet": "Speel gewoon door. Spelers kunnen hun resultaat als bestand inleveren bij Geen verbinding.",
  "app.help.vraag.kwijt": "Mijn avond is weg",
  "app.help.antwoord.kwijt": "Alles staat in deze browser. Zet bij Instellingen je reservekopie terug. Maak er na elke avond een.",
  "app.help.vraag.gelijk": "Twee spelers staan gelijk",
  "app.help.antwoord.gelijk": "De app kiest nooit stil. Jij kiest zelf wie afvalt en onthult daarna de uitslag.",
  "app.help.toetsen": "Sneltoetsen tijdens de show",
  "app.help.toets.spatie": "Volgende",
  "app.help.toets.terug": "Vorige",
  "app.help.toets.zwart": "Zwart beeld aan of uit",
  "app.help.toets.pauze": "Pauze",
  "app.help.toets.stop": "Stop de executie",
  "app.help.docs": "Alle uitleg online",
} as const satisfies Record<string, Bericht>;

registreerTeksten(helpTeksten);
