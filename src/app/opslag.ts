import type { Opslag } from "../core/types";
import { standaardOpslag } from "./opslag-lagen";

const PREFIX = "pqwidm:v1:";

export function maakBrowserOpslag(): Opslag {
  return {
    lees(sleutel) {
      return standaardOpslag().lees(PREFIX + sleutel);
    },
    schrijf(sleutel, waarde) {
      standaardOpslag().schrijf(PREFIX + sleutel, waarde);
    },
    verwijder(sleutel) {
      standaardOpslag().verwijder(PREFIX + sleutel);
    },
  };
}
