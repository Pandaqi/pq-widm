/**
 * De teksten die altijd nodig zijn: de shell en de hub. Elk scherm en elke
 * tool laadt daarna zijn eigen teksten. Zo belanden de teksten van een tool
 * die niet in de build zit ook niet in de bundel.
 */
import { kern } from "../teksten/kern";
import type { Catalogus } from "../types";

const nl: Catalogus = { ...kern };

export default nl;
