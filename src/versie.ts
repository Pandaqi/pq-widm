/**
 * De app-versie. De build vult `__PQ_VERSIE__` met de waarde uit
 * package.json. Buiten de build, bijvoorbeeld in een unit-test, blijft de
 * terugval staan.
 */
export const APP_VERSIE =
  typeof __PQ_VERSIE__ !== "undefined" ? __PQ_VERSIE__ : "0.1.0";
