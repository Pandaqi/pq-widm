import { get, writable } from "svelte/store";
import { standaardOpslag } from "./opslag-lagen";
import {
  leesPaneelDelen,
  wisselPaneelDeel,
  type PaneelDeel,
} from "./paneel-delen";

const SLEUTEL = "pqwidm:v1:paneel-delen";

function begin(): Set<PaneelDeel> {
  if (typeof window === "undefined") return leesPaneelDelen(null);
  return leesPaneelDelen(standaardOpslag().lees(SLEUTEL));
}

/** De gekozen panelen, gedeeld door de balk en de spelleiderpagina. */
export const paneelDelen = writable<Set<PaneelDeel>>(begin());

/** Zet een paneel aan of uit en bewaart de keuze op dit apparaat. */
export function zetPaneelDeel(deel: PaneelDeel, aan: boolean): void {
  const volgende = wisselPaneelDeel(get(paneelDelen), deel, aan);
  paneelDelen.set(volgende);
  standaardOpslag().schrijf(SLEUTEL, JSON.stringify([...volgende]));
}
