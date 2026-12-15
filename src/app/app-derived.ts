import { huidigeTaal } from "../core/i18n";
import { bepaalModus } from "../core/modus";
import { parseWidm } from "../core/widm";
import { molTeller } from "../core/mol";
import { leesSpeelVoortgang } from "../core/voortgang";
import { leesAvondTimer } from "../core/avondtimer";
import { GEBUNDELDE_PAKKETTEN } from "../core/pakketten/pakketten.generated";
import { pakketKaart } from "../core/pakketten/meta";
import { groepeerGebundeld } from "../core/pakketten/galerij";
import { rolHeeftToegang } from "./rol";
import { testenVanSessie, testSessieVanSessie } from "./test-sessie";
import {
  spellenDefinitiesVanSessie,
  spellenSessieVanSessie,
} from "./spellen-sessie";
import {
  schermenVanSessie,
  schermenSessieVanSessie,
} from "./schermen-sessie";
import {
  executiesVanSessie,
  executieSessieVanSessie,
} from "./executie-sessie";
import {
  timersVanSessie,
  timerSessieVanSessie,
} from "./timer-sessie";
import { codesVanSessie, codeSessieVanSessie } from "./code-sessie";
import {
  portofoonsVanSessie,
  portofoonSessieVanSessie,
  portofoonHerinneringen,
} from "./portofoon-sessie";
import { groepenKanalen } from "./groepen-sessie";
import {
  molDefinitiesVanSessie,
  molSessieVanSessie,
  molOpdrachtenVanSessie,
} from "./mol-sessie";
import {
  spelleiderDefinitiesVanSessie,
  spelleiderSessieVanSessie,
} from "./spelleider-sessie";
import {
  hoofdkwartierenVanSessie,
  hoofdkwartierSessiesVanSessie,
  hoofdkwartierOpnamesVanSessie,
  hoofdkwartierChatsVanSessie,
} from "./hoofdkwartier-sessie";
import { groepeerPakketten } from "./pakket-taal";
import type { AppState } from "./app-state";

export function maakAfgeleiden(state: AppState) {
  const actieveSessie = state.sessies.find(
    (sessie) => sessie.id === state.actieveSessieId,
  );

  const hostSessie =
    actieveSessie ??
    ([...state.sessies]
      .filter((sessie) => sessie.status !== "gearchiveerd")
      .sort((a, b) => b.bijgewerkt.localeCompare(a.bijgewerkt))[0] ?? null);

  const hostTesten = testenVanSessie(hostSessie);
  const hostTestSessie = testSessieVanSessie(hostSessie);
  const hostSpellen = spellenDefinitiesVanSessie(hostSessie);
  const hostSpellenSessie = spellenSessieVanSessie(hostSessie);
  const hostSchermen = schermenVanSessie(hostSessie);
  const hostSchermenSessie = schermenSessieVanSessie(hostSessie);
  const hostExecuties = executiesVanSessie(hostSessie);
  const hostExecutie = executieSessieVanSessie(hostSessie);
  const hostTimers = timersVanSessie(hostSessie);
  const hostTimer = timerSessieVanSessie(hostSessie);
  const hostCodes = codesVanSessie(hostSessie);
  const hostCode = codeSessieVanSessie(hostSessie);
  const hostPortofoons = portofoonsVanSessie(hostSessie);
  const hostPortofoon = portofoonSessieVanSessie(hostSessie);
  const hostPortofoonKanalen = groepenKanalen(hostSessie);
  const hostPortofoonHerinneringen = portofoonHerinneringen(hostSessie);
  const hostMollen = molDefinitiesVanSessie(hostSessie);
  const hostMol = molSessieVanSessie(hostSessie);
  const hostSpelleiders = spelleiderDefinitiesVanSessie(hostSessie);
  const hostSpelleider = spelleiderSessieVanSessie(hostSessie);
  const hostVoortgang = leesSpeelVoortgang(hostSessie);
  const hostAvondTimer = leesAvondTimer(hostSessie);

  const afvallers = new Set<string>();
  for (const naam of hostExecutie?.state.afvallers ?? []) afvallers.add(naam);
  if (hostTestSessie?.afvaller) afvallers.add(hostTestSessie.afvaller);

  const hostVrijstellingen = Object.fromEntries(
    (
      hostSessie?.spelers.map((speler) => speler.naam) ??
      hostMol?.state.spelers ??
      []
    ).map((naam) => {
      const uitMol = hostMol
        ? molTeller(hostMol.state, naam).vrijstellingen
        : 0;
      const bezit = hostSpellenSessie?.state.bezit[naam];
      const uitSpellen = bezit
        ? bezit.vrijstellingen.groen +
          bezit.vrijstellingen.zwart +
          bezit.vrijstellingen.groep
        : 0;
      return [naam, uitMol + uitSpellen];
    }),
  );

  const hubPakketten = groepeerPakketten(
    state.pakketten,
    huidigeTaal(),
  ).map((groep) => groep.record);

  const actiefPakket =
    hubPakketten.find((pakket) => pakket.id === state.actiefPakketId) ?? null;

  const modus = bepaalModus({
    sessieStatus: actieveSessie?.status ?? null,
    heeftPakket: actiefPakket !== null,
  });

  const sessiePakket = (() => {
    if (!hostSessie) return actiefPakket?.pakket ?? null;
    const installatieId = hostSessie.pakket.installatieId;
    const record = installatieId
      ? state.pakketten.find((pakket) => pakket.id === installatieId)
      : undefined;
    if (record) return record.pakket;
    try {
      return parseWidm(hostSessie.pakket.tekst).pakket;
    } catch {
      return null;
    }
  })();

  const sessieDigitaal = sessiePakket?.digitaleTools === true;

  const actieveOpdracht = (() => {
    const id = hostSpelleider?.state.actief ?? hostVoortgang?.actief;
    if (!id) return "";
    const definitie =
      hostSpelleiders.find(
        (item) => item.toolId === hostSpelleider?.toolId,
      ) ?? hostSpelleiders[0];
    const uitDraaiboek = definitie?.draaiboek.find(
      (item) => item.id === id,
    )?.naam;
    if (uitDraaiboek) return uitDraaiboek;
    return (
      sessiePakket?.opdrachten.find(
        (opdracht, index) =>
          (opdracht.id || `opdracht-${index + 1}`) === id,
      )?.naam ?? ""
    );
  })();

  const hubToolIds: string[] = [];
  const ids = new Set<string>();
  for (const record of hubPakketten) {
    for (const opdracht of record.pakket.opdrachten) {
      for (const tool of opdracht.tools) {
        if (ids.has(tool.type)) continue;
        ids.add(tool.type);
        hubToolIds.push(tool.type);
      }
    }
  }

  const snelPakket = hostSessie ? sessiePakket : (actiefPakket?.pakket ?? null);
  const quickAccess: string[] = [];
  const snelGezien = new Set<string>();
  for (const id of state.instellingen.quickAccess) {
    if (snelGezien.has(id)) continue;
    snelGezien.add(id);
    quickAccess.push(id);
  }
  for (const opdracht of snelPakket?.opdrachten ?? []) {
    for (const tool of opdracht.tools) {
      if (snelGezien.has(tool.type)) continue;
      snelGezien.add(tool.type);
      quickAccess.push(tool.type);
    }
  }

  const galerijKaarten = groepeerGebundeld(
    GEBUNDELDE_PAKKETTEN,
    huidigeTaal(),
  ).map(({ kaart }) =>
    pakketKaart(kaart.tekst, {
      id: kaart.id,
      groep: kaart.groep,
      heeftCode: Boolean(kaart.code),
      codeBestanden: kaart.code ? ["code/main.js"] : [],
      tags: kaart.tags,
      licentie: kaart.licentie,
      bron: "meegeleverd",
    }),
  );

  const galerijGeopend = new Set(
    state.pakketten
      .map((pakket) => pakket.galerijId)
      .filter((id): id is string => Boolean(id))
      .map(
        (id) => GEBUNDELDE_PAKKETTEN.find((item) => item.id === id)?.groep,
      )
      .filter((groep): groep is string => Boolean(groep)),
  );

  return {
    actieveSessie,
    hostSessie,
    hostTesten,
    hostTestSessie,
    hostSpellen,
    hostSpellenSessie,
    hostSchermen,
    hostSchermenSessie,
    hostExecuties,
    hostExecutie,
    hostTimers,
    hostTimer,
    hostCodes,
    hostCode,
    hostPortofoons,
    hostPortofoon,
    hostPortofoonKanalen,
    hostPortofoonHerinneringen,
    hostMollen,
    hostMol,
    hostSpelleiders,
    hostSpelleider,
    hostVoortgang,
    hostAvondTimer,
    hostAfvallers: [...afvallers],
    hostMolOpdrachten: molOpdrachtenVanSessie(hostSessie),
    hostVrijstellingen,
    hostHoofdkwartieren: hoofdkwartierenVanSessie(hostSessie),
    hostHoofdkwartierSessies: hoofdkwartierSessiesVanSessie(hostSessie),
    hostHoofdkwartierOpnames: hoofdkwartierOpnamesVanSessie(hostSessie),
    hostHoofdkwartierChats: hoofdkwartierChatsVanSessie(hostSessie),
    hubPakketten,
    actiefPakket,
    modus,
    modusNaam: actieveSessie?.naam ?? actiefPakket?.naam ?? "",
    sessiePakket,
    sessieDigitaal,
    actieveOpdracht,
    toonOnboarding: !state.onboardingGezien && state.sessies.length === 0,
    toegang: rolHeeftToegang(state.rol, state.route),
    hubToolIds,
    quickAccess,
    galerijKaarten,
    galerijGeopend,
  };
}

export type AppDerived = ReturnType<typeof maakAfgeleiden>;
