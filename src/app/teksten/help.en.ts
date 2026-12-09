import { registreerTeksten } from "../../core/i18n";
/**
 * The built-in help page.
 * English translation. Keys match `help.ts` exactly.
 */
import type { Bericht } from "../../core/i18n/types";

export const helpTekstenEn = {
  "app.help.titel": "Help",
  "app.help.tekst": "Open a .widm or .widm-package via Home. A package with code asks for permission first.",
  "app.help.editor": "In the editor you write your own evening.",
} as const satisfies Record<string, Bericht>;

registreerTeksten(helpTekstenEn, "en");
