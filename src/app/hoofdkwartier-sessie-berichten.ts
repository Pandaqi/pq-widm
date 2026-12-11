import {
  stuurHoofdkwartierBericht,
  verwijderHoofdkwartierBericht,
  type HoofdkwartierUitslag,
} from "../core/hoofdkwartier";
import type { WidmSessieBestand } from "../core/formaten/sessie";
import { normaliseer } from "../core/widm/normaliseer";
import { actieveMap } from "./hoofdkwartier-sessie-lezen";
import {
  canoniekeNaam,
  metSessie,
} from "./hoofdkwartier-sessie-hulp";

export interface HoofdkwartierBerichtUitkomst {
  sessie: WidmSessieBestand;
  uitslag: HoofdkwartierUitslag;
}

export function hoofdkwartierBerichtSessie(
  sessie: WidmSessieBestand,
  toolId: string,
  kanaalId: string,
  tekst: string,
  nu = Date.now(),
  van = "",
  soort: "speler" | "host" | "systeem" = "speler",
): HoofdkwartierBerichtUitkomst {
  const huidig = actieveMap(sessie)[toolId];
  if (!huidig) return { sessie, uitslag: "onbekend" };
  let afzender = van.trim();
  if (soort === "host") {
    afzender = afzender || "Spelleider";
  } else {
    const speler = sessie.spelers.find(
      (item) => normaliseer(item.naam) === normaliseer(afzender),
    );
    if (!speler) return { sessie, uitslag: "onbekend" };
    afzender = speler.naam;
  }
  const uitkomst = stuurHoofdkwartierBericht(
    huidig.state,
    { kanaalId, van: afzender, tekst, soort },
    nu,
  );
  if (uitkomst.uitslag !== "ok") {
    return { sessie, uitslag: uitkomst.uitslag };
  }
  return {
    sessie: metSessie(sessie, {
      ...actieveMap(sessie),
      [toolId]: { ...huidig, state: uitkomst.state },
    }),
    uitslag: "ok",
  };
}

export function hoofdkwartierVerwijderBerichtSessie(
  sessie: WidmSessieBestand,
  toolId: string,
  berichtId: string,
  van: string,
  host = false,
  nu = Date.now(),
): HoofdkwartierBerichtUitkomst {
  const huidig = actieveMap(sessie)[toolId];
  if (!huidig) return { sessie, uitslag: "onbekend" };
  const afzender = host ? van : canoniekeNaam(sessie, van);
  if (!afzender) return { sessie, uitslag: "onbekend" };
  const uitkomst = verwijderHoofdkwartierBericht(
    huidig.state,
    berichtId,
    afzender,
    host,
    nu,
  );
  if (uitkomst.uitslag !== "ok") {
    return { sessie, uitslag: uitkomst.uitslag };
  }
  return {
    sessie: metSessie(sessie, {
      ...actieveMap(sessie),
      [toolId]: { ...huidig, state: uitkomst.state },
    }),
    uitslag: "ok",
  };
}

