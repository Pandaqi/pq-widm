/**
 * De volledige Engelse catalogus. De sleutels zijn gelijk aan de Nederlandse,
 * zodat elke tekst die de app toont ook in het Engels bestaat. Ontbreekt er
 * toch een sleutel, dan valt de app terug op het Nederlands.
 *
 * De runtime laadt de twee delen apart, zodat elke chunk klein blijft. Deze
 * module voegt ze samen voor tests en andere eenmalige lezers.
 */
import enBasis from "./en-basis";
import enSchermen from "./en-schermen";
import type { Catalogus } from "../types";

const en: Catalogus = {
  ...enBasis,
  ...enSchermen,
};

export default en;
