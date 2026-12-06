import type { Opslag } from "../core/types";

const PREFIX = "pqwidm:v1:";

export function maakBrowserOpslag(): Opslag {
  const opslag =
    typeof localStorage !== "undefined" ? localStorage : undefined;

  return {
    lees(sleutel) {
      try {
        return opslag?.getItem(PREFIX + sleutel) ?? null;
      } catch {
        return null;
      }
    },
    schrijf(sleutel, waarde) {
      try {
        opslag?.setItem(PREFIX + sleutel, waarde);
      } catch {
        // De runtime werkt ook zonder persistente opslag.
      }
    },
    verwijder(sleutel) {
      try {
        opslag?.removeItem(PREFIX + sleutel);
      } catch {
        // Niets te doen.
      }
    },
  };
}
