import { registreerTeksten } from "../../core/i18n";
import { spelUiTekstenBiechtOpname } from "./spelUiTeksten-biecht-opname";

declare const __PQ_HEEFT_EN__: boolean | undefined;

registreerTeksten(spelUiTekstenBiechtOpname);

if (typeof __PQ_HEEFT_EN__ === "undefined" || __PQ_HEEFT_EN__) {
  await import("./spelUiTeksten-biecht-opname.en");
}
