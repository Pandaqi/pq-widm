import {
  herschikHoofdkwartierKanalen,
  meldHoofdkwartierApparaat,
  meldHoofdkwartierApparaatWeg,
  verplaatsHoofdkwartierApparaat,
  verwijderHoofdkwartierKanaal,
  voegHoofdkwartierKanaalToe,
  wijzigHoofdkwartierKanaal,
  zetHoofdkwartierApparaatStatus,
  zetHoofdkwartierKanaalNotitie,
  zetHoofdkwartierKanaalStatus,
  type HoofdkwartierApparaatInvoer,
  type HoofdkwartierKanaalStand,
  type HoofdkwartierKanaalToevoer,
  type HoofdkwartierSessie,
  type HoofdkwartierUitslag,
} from "../core/hoofdkwartier";
import type { WidmSessieBestand } from "../core/formaten/sessie";
import { actieveMap } from "./hoofdkwartier-sessie-lezen";
import {
  canoniekeNaam,
  logRegel,
  metSessie,
  pasToe,
} from "./hoofdkwartier-sessie-hulp";

export interface HoofdkwartierApparaatUitkomst {
  sessie: WidmSessieBestand;
  uitslag: HoofdkwartierUitslag;
}

export function hoofdkwartierApparaatSessie(
  sessie: WidmSessieBestand,
  toolId: string,
  invoer: HoofdkwartierApparaatInvoer,
  nu = Date.now(),
): HoofdkwartierApparaatUitkomst {
  const huidig = actieveMap(sessie)[toolId];
  if (!huidig) return { sessie, uitslag: "onbekend" };
  const naam = canoniekeNaam(sessie, invoer.naam) || "Camera";
  const uitkomst = meldHoofdkwartierApparaat(
    huidig.state,
    { ...invoer, naam },
    nu,
  );
  if (uitkomst.uitslag !== "ok") {
    return { sessie, uitslag: uitkomst.uitslag };
  }
  const bestond = huidig.state.apparaten[invoer.apparaatId];
  const volgende: HoofdkwartierSessie = {
    ...huidig,
    state: uitkomst.state,
  };
  let bijgewerkt = metSessie(sessie, {
    ...actieveMap(sessie),
    [toolId]: volgende,
  });
  if (!bestond) {
    const kanaal = uitkomst.state.kanalen[invoer.kanaalId]?.naam ?? invoer.kanaalId;
    bijgewerkt = logRegel(
      bijgewerkt,
      `Hoofdkwartier: ${naam} meldt zich op ${kanaal}.`,
    );
  } else if (bestond.kanaalId !== invoer.kanaalId) {
    const kanaal = uitkomst.state.kanalen[invoer.kanaalId]?.naam ?? invoer.kanaalId;
    bijgewerkt = logRegel(
      bijgewerkt,
      `Hoofdkwartier: ${naam} gaat naar ${kanaal}.`,
    );
  }
  return { sessie: bijgewerkt, uitslag: "ok" };
}

export function hoofdkwartierHartslagSessie(
  sessie: WidmSessieBestand,
  toolId: string,
  apparaatId: string,
  nu = Date.now(),
): WidmSessieBestand {
  const huidig = actieveMap(sessie)[toolId];
  if (!huidig) return sessie;
  const apparaat = huidig.state.apparaten[apparaatId];
  if (!apparaat) return sessie;
  const volgende: HoofdkwartierSessie = {
    ...huidig,
    state: {
      ...huidig.state,
      apparaten: {
        ...huidig.state.apparaten,
        [apparaatId]: { ...apparaat, laatste: nu },
      },
    },
  };
  return metSessie(sessie, { ...actieveMap(sessie), [toolId]: volgende });
}

export function hoofdkwartierWegSessie(
  sessie: WidmSessieBestand,
  toolId: string,
  apparaatId: string,
  nu = Date.now(),
): WidmSessieBestand {
  const huidig = actieveMap(sessie)[toolId];
  if (!huidig) return sessie;
  const state = meldHoofdkwartierApparaatWeg(huidig.state, apparaatId, nu);
  if (state === huidig.state) return sessie;
  const naam = huidig.state.apparaten[apparaatId]?.naam;
  let volgende = metSessie(sessie, {
    ...actieveMap(sessie),
    [toolId]: { ...huidig, state },
  });
  if (naam) {
    volgende = logRegel(
      volgende,
      `Hoofdkwartier: ${naam} is weg.`,
    );
  }
  return volgende;
}


export function hoofdkwartierKanaalStatusSessie(
  sessie: WidmSessieBestand,
  toolId: string,
  kanaalId: string,
  status: string,
  nu = Date.now(),
): WidmSessieBestand {
  return pasToe(sessie, toolId, (item) => ({
    ...item,
    state: zetHoofdkwartierKanaalStatus(item.state, kanaalId, status, nu).state,
  })).sessie;
}

export function hoofdkwartierKanaalNotitieSessie(
  sessie: WidmSessieBestand,
  toolId: string,
  kanaalId: string,
  notitie: string,
  nu = Date.now(),
): WidmSessieBestand {
  return pasToe(sessie, toolId, (item) => ({
    ...item,
    state: zetHoofdkwartierKanaalNotitie(item.state, kanaalId, notitie, nu)
      .state,
  })).sessie;
}

export function hoofdkwartierApparaatKanaalSessie(
  sessie: WidmSessieBestand,
  toolId: string,
  apparaatId: string,
  kanaalId: string,
  nu = Date.now(),
): WidmSessieBestand {
  const huidig = actieveMap(sessie)[toolId];
  if (!huidig) return sessie;
  const uitkomst = verplaatsHoofdkwartierApparaat(
    huidig.state,
    apparaatId,
    kanaalId,
    nu,
  );
  if (uitkomst.uitslag !== "ok") return sessie;
  return metSessie(sessie, {
    ...actieveMap(sessie),
    [toolId]: { ...huidig, state: uitkomst.state },
  });
}

export function hoofdkwartierApparaatStatusSessie(
  sessie: WidmSessieBestand,
  toolId: string,
  apparaatId: string,
  status: string,
  nu = Date.now(),
): WidmSessieBestand {
  return pasToe(sessie, toolId, (item) => ({
    ...item,
    state: zetHoofdkwartierApparaatStatus(
      item.state,
      apparaatId,
      status,
      nu,
    ).state,
  })).sessie;
}

export function hoofdkwartierKanaalToevoegenSessie(
  sessie: WidmSessieBestand,
  toolId: string,
  invoer: HoofdkwartierKanaalToevoer,
  nu = Date.now(),
): { sessie: WidmSessieBestand; kanaalId: string } {
  const huidig = actieveMap(sessie)[toolId];
  if (!huidig) return { sessie, kanaalId: "" };
  const uitkomst = voegHoofdkwartierKanaalToe(huidig.state, invoer, nu);
  return {
    sessie: metSessie(sessie, {
      ...actieveMap(sessie),
      [toolId]: { ...huidig, state: uitkomst.state },
    }),
    kanaalId: uitkomst.kanaalId,
  };
}

export function hoofdkwartierKanaalWijzigenSessie(
  sessie: WidmSessieBestand,
  toolId: string,
  kanaalId: string,
  wijziging: Partial<Omit<HoofdkwartierKanaalStand, "id">>,
  nu = Date.now(),
): WidmSessieBestand {
  return pasToe(sessie, toolId, (item) => ({
    ...item,
    state: wijzigHoofdkwartierKanaal(item.state, kanaalId, wijziging, nu).state,
  })).sessie;
}

export function hoofdkwartierKanaalVerwijderenSessie(
  sessie: WidmSessieBestand,
  toolId: string,
  kanaalId: string,
  nu = Date.now(),
): WidmSessieBestand {
  return pasToe(sessie, toolId, (item) => ({
    ...item,
    state: verwijderHoofdkwartierKanaal(item.state, kanaalId, nu).state,
  })).sessie;
}

export function hoofdkwartierKanalenHerschikkenSessie(
  sessie: WidmSessieBestand,
  toolId: string,
  volgorde: readonly string[],
  nu = Date.now(),
): WidmSessieBestand {
  return pasToe(sessie, toolId, (item) => ({
    ...item,
    state: herschikHoofdkwartierKanalen(item.state, volgorde, nu),
  })).sessie;
}

