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
  "app.help.tekst": "Open een .widm of .widm-pakket via Home. Een pakket met code vraagt eerst om toestemming.",
  "app.help.editor": "In de editor schrijf je je eigen avond.",
} as const satisfies Record<string, Bericht>;

registreerTeksten(helpTeksten);
