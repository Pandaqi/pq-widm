/**
 * De Engelse teksten die altijd nodig zijn: de shell en de hub. Elk scherm en
 * elke tool laadt daarna zijn eigen Engelse teksten.
 */
import { kernEn } from "../teksten/kern.en";
import type { Catalogus } from "../types";

const en: Catalogus = { ...kernEn };

export default en;
