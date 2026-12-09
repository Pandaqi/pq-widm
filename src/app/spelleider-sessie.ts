/**
 * De spelleider hoort bij de sessie. De host bewaart het draaiboek, de pot,
 * de notities, de preflight en het log. De gewone sessie-export laat alles
 * mee, want er zitten geen rollen of molgeheimen in.
 */
import type { WidmSessieBestand } from "../core/formaten/sessie";
import { t } from "../core/i18n";
import { parseWidm } from "../core/widm";
import {
  activeerNoodstop,
  corrigeerPot,
  draaiPotRegelTerug,
  herstelNoodstop,
  isSpelleiderSessie,
  logTekst,
  maakSpelleiderProjectie,
  maakSpelleiderState,
  pasPotToe,
  slaOpdrachtOver,
  spelleidersUitPakket,
  startAvond,
  startOpdracht,
  stopOpdracht,
  volgendeOpdracht,
  zetGeluidAan,
  zetNotitie,
  zetOverDeTop,
  zetPotDoel,
  zetPotStap,
  zetPreflight,
  zetProjectie,
  type NoodstopVorige,
  type SpelleiderDefinitie,
  type SpelleiderLogSoort,
  type SpelleiderProjectie,
  type SpelleiderProjectieSoort,
  type SpelleiderSessie,
  type SpelleiderStand,
  type SpelleiderState,
  type SpelleiderUitkomst,
  type SpelleiderUitslag,
} from "../core/spelleider";
import type { TestUitslag } from "../core/test";
import {
  bepaalExecutiePlan,
  rijenVanUitslag,
  vrijstellingMogelijk,
  type ExecutieDefinitie,
  type ExecutiePlan,
} from "../core/executie";

const SPEL_SLEUTEL = "spelleider";

/** Alle spelleiderblokken uit het pakket dat in de sessie bewaard is. */
export function spelleiderDefinitiesVanSessie(
  sessie: WidmSessieBestand | null | undefined,
): SpelleiderDefinitie[] {
  if (!sessie) return [];
  try {
    return spelleidersUitPakket(parseWidm(sessie.pakket.tekst).pakket);
  } catch {
    return [];
  }
}

export function spelleiderSessieVanSessie(
  sessie: WidmSessieBestand | null | undefined,
): SpelleiderSessie | undefined {
  const waarde = sessie?.extra[SPEL_SLEUTEL];
  return isSpelleiderSessie(waarde) ? waarde : undefined;
}

function logRegel(
  sessie: WidmSessieBestand,
  regel: string,
  nu = Date.now(),
): WidmSessieBestand {
  return {
    ...sessie,
    log: [...sessie.log, { tijd: new Date(nu).toISOString(), regel }],
  };
}

function metSpelleider(
  sessie: WidmSessieBestand,
  deel: SpelleiderSessie,
  state: SpelleiderState,
): WidmSessieBestand {
  if (state === deel.state) return sessie;
  const nieuw = state.log.slice(deel.state.log.length);
  return {
    ...sessie,
    pot: state.pot,
    bijgewerkt: new Date().toISOString(),
    extra: { ...sessie.extra, [SPEL_SLEUTEL]: { ...deel, state } },
    log: [
      ...sessie.log,
      ...nieuw.map((regel) => ({
        tijd: new Date(regel.tijd).toISOString(),
        regel: regel.tekst,
      })),
    ],
  };
}

function definitieVoor(
  sessie: WidmSessieBestand,
  deel: SpelleiderSessie,
): SpelleiderDefinitie | undefined {
  return spelleiderDefinitiesVanSessie(sessie).find(
    (item) => item.toolId === deel.toolId,
  );
}

export function startSpelleiderSessie(
  sessie: WidmSessieBestand,
  toolId: string,
  nu = Date.now(),
): WidmSessieBestand {
  const definitie = spelleiderDefinitiesVanSessie(sessie).find(
    (item) => item.toolId === toolId,
  );
  if (!definitie) return sessie;
  const state = maakSpelleiderState(definitie, {
    sessieId: sessie.id,
    pot: sessie.pot,
    nu,
  });
  const gestart: WidmSessieBestand = {
    ...sessie,
    bijgewerkt: new Date().toISOString(),
    extra: {
      ...sessie.extra,
      [SPEL_SLEUTEL]: { versie: 1, toolId, state },
    },
  };
  return logRegel(
    gestart,
    `Spelleider "${definitie.naam}" gestart met ${definitie.draaiboek.length} opdrachten.`,
    nu,
  );
}

export function stopSpelleiderSessie(
  sessie: WidmSessieBestand,
  nu = Date.now(),
): WidmSessieBestand {
  const deel = spelleiderSessieVanSessie(sessie);
  if (!deel) return sessie;
  const naam = definitieVoor(sessie, deel)?.naam ?? t("app.spelleider.titel");
  const { [SPEL_SLEUTEL]: _deel, ...rest } = sessie.extra;
  return logRegel(
    {
      ...sessie,
      extra: rest,
      bijgewerkt: new Date().toISOString(),
    },
    `Spelleider "${naam}" gestopt. De pot blijft staan.`,
    nu,
  );
}

export type SpelleiderActie =
  | { soort: "start"; toolId: string }
  | { soort: "stop" }
  | { soort: "pot"; bedrag: number; reden?: string }
  | { soort: "corrigeer"; bedrag: number; reden: string }
  | { soort: "potterug"; regelId: string }
  | { soort: "potstap"; stap: number }
  | { soort: "overdetop"; aan: boolean }
  | { soort: "potdoel"; doel: number }
  | { soort: "startopdracht"; id: string }
  | { soort: "stopopdracht"; id: string }
  | { soort: "volgende" }
  | { soort: "overslaan"; id: string; reden: string }
  | { soort: "notitie"; id: string; tekst: string }
  | { soort: "projectie"; projectie: SpelleiderProjectieSoort | null }
  | { soort: "geluid"; aan: boolean }
  | { soort: "preflight"; id: string; aan: boolean }
  | { soort: "avondstart" }
  | { soort: "noodstop"; vorige: NoodstopVorige }
  | { soort: "herstel" };

export interface SpelleiderSessieUitkomst {
  sessie: WidmSessieBestand;
  uitslag: SpelleiderUitslag;
  bericht?: string;
  volgende?: string | null;
}

function uitkomst(
  sessie: WidmSessieBestand,
  deel: SpelleiderSessie,
  resultaat: SpelleiderUitkomst,
): SpelleiderSessieUitkomst {
  if (resultaat.state === deel.state) {
    return {
      sessie,
      uitslag: resultaat.uitslag,
      ...(resultaat.bericht ? { bericht: resultaat.bericht } : {}),
      ...(resultaat.volgende !== undefined
        ? { volgende: resultaat.volgende }
        : {}),
    };
  }
  return {
    sessie: metSpelleider(sessie, deel, resultaat.state),
    uitslag: resultaat.uitslag,
    ...(resultaat.bericht ? { bericht: resultaat.bericht } : {}),
    ...(resultaat.volgende !== undefined
      ? { volgende: resultaat.volgende }
      : {}),
  };
}

/** Een executie die zonder extra keuze kan starten. */
export interface SpelleiderExecutieStart {
  plan: ExecutiePlan;
  veilig: string[];
}

/**
 * Bouwt het executieplan voor het draaiboek. Een gedeelde stand of een
 * ontbrekende uitslag geeft null: dan kiest de spelleider eerst in het
 * executiepaneel. Zo start het draaiboek nooit stil een verkeerde afvaller.
 */
export function spelleiderExecutieStart(
  definitie: ExecutieDefinitie,
  uitslag: TestUitslag | null | undefined,
  spelers: readonly string[],
  mol: string | null | undefined,
  vrijstellingen: Record<string, number> = {},
): SpelleiderExecutieStart | null {
  if (!uitslag) return null;
  // Zonder test of bij een handmatige bron hoort de afvaller bij de
  // spelleider. Het draaiboek start dan niet met een lege keuze.
  if (definitie.bron !== "test") return null;
  const veilig =
    definitie.vrijstelling !== "geen" && vrijstellingMogelijk(definitie, false)
      ? Object.entries(vrijstellingen)
          .filter(([, aantal]) => aantal > 0)
          .map(([naam]) => naam)
      : [];
  const plan = bepaalExecutiePlan(definitie, rijenVanUitslag(uitslag), {
    mol: mol ?? undefined,
    veilig,
  });
  if (plan.gedeeld) return null;
  return { plan, veilig };
}

/** Welke tools het draaiboek opent en sluit bij een actie. */
export interface SpelleiderToolplan {
  /** Tool-ids die dicht moeten. */
  stoppen: string[];
  /** De tool die opengaat, of null. */
  starten: string | null;
}

function toolsVan(
  definitie: SpelleiderDefinitie,
  opdrachtId: string,
): string[] {
  return (
    definitie.draaiboek
      .find((item) => item.id === opdrachtId)
      ?.tools.map((tool) => tool.id) ?? []
  );
}

function eersteTool(
  definitie: SpelleiderDefinitie,
  opdrachtId: string,
): string | null {
  return (
    definitie.draaiboek.find((item) => item.id === opdrachtId)?.tools[0]?.id ??
    null
  );
}

/**
 * Start opent de eerste tool van de opdracht. Stop sluit de tools van die
 * opdracht. Volgende sluit de oude en opent de eerste tool van de nieuwe.
 * De executie zit wel in het plan. De host start hem pas als er een veilig
 * plan is en vraagt anders om een keuze.
 */
export function spelleiderToolplan(
  definitie: SpelleiderDefinitie | undefined,
  vorige: string | null,
  actie: SpelleiderActie,
  volgende: string | null,
): SpelleiderToolplan {
  if (!definitie) return { stoppen: [], starten: null };
  const stopVorige = vorige ? toolsVan(definitie, vorige) : [];

  switch (actie.soort) {
    case "startopdracht":
      return {
        stoppen: vorige && vorige !== actie.id ? stopVorige : [],
        starten: eersteTool(definitie, actie.id),
      };
    case "stopopdracht":
      return { stoppen: toolsVan(definitie, actie.id), starten: null };
    case "volgende":
      return {
        stoppen: stopVorige,
        starten: volgende ? eersteTool(definitie, volgende) : null,
      };
    case "overslaan":
      return {
        stoppen: vorige === actie.id ? stopVorige : [],
        starten: null,
      };
    case "stop":
      return { stoppen: stopVorige, starten: null };
    default:
      return { stoppen: [], starten: null };
  }
}

/** Eén ingang voor alle knoppen van het paneel. */
export function spelleiderActieSessie(
  sessie: WidmSessieBestand,
  actie: SpelleiderActie,
  nu = Date.now(),
): SpelleiderSessieUitkomst {
  if (actie.soort === "start") {
    const volgende = startSpelleiderSessie(sessie, actie.toolId, nu);
    return {
      sessie: volgende,
      uitslag: volgende === sessie ? "onbekend" : "ok",
    };
  }
  if (actie.soort === "stop") {
    const volgende = stopSpelleiderSessie(sessie, nu);
    return {
      sessie: volgende,
      uitslag: volgende === sessie ? "onbekend" : "ok",
    };
  }

  const deel = spelleiderSessieVanSessie(sessie);
  if (!deel) return { sessie, uitslag: "onbekend" };
  const state = deel.state;

  switch (actie.soort) {
    case "pot":
      return uitkomst(
        sessie,
        deel,
        pasPotToe(state, actie.bedrag, actie.reden ?? "Pot", nu),
      );
    case "corrigeer":
      return uitkomst(
        sessie,
        deel,
        corrigeerPot(state, actie.bedrag, actie.reden, nu),
      );
    case "potterug":
      return uitkomst(sessie, deel, draaiPotRegelTerug(state, actie.regelId, nu));
    case "potstap":
      return uitkomst(sessie, deel, {
        state: zetPotStap(state, actie.stap),
        uitslag: "ok",
      });
    case "overdetop":
      return uitkomst(sessie, deel, {
        state: zetOverDeTop(state, actie.aan),
        uitslag: "ok",
      });
    case "potdoel":
      return uitkomst(sessie, deel, {
        state: zetPotDoel(state, actie.doel),
        uitslag: "ok",
      });
    case "startopdracht":
      return uitkomst(sessie, deel, startOpdracht(state, actie.id, nu));
    case "stopopdracht":
      return uitkomst(sessie, deel, stopOpdracht(state, actie.id, nu));
    case "volgende":
      return uitkomst(sessie, deel, volgendeOpdracht(state, nu));
    case "overslaan":
      return uitkomst(
        sessie,
        deel,
        slaOpdrachtOver(state, actie.id, actie.reden, nu),
      );
    case "notitie":
      return uitkomst(sessie, deel, {
        state: zetNotitie(state, actie.id, actie.tekst),
        uitslag: "ok",
      });
    case "projectie":
      return uitkomst(sessie, deel, {
        state: zetProjectie(state, actie.projectie),
        uitslag: "ok",
      });
    case "geluid":
      return uitkomst(sessie, deel, {
        state: zetGeluidAan(state, actie.aan),
        uitslag: "ok",
      });
    case "preflight":
      return uitkomst(sessie, deel, {
        state: zetPreflight(state, actie.id, actie.aan),
        uitslag: "ok",
      });
    case "avondstart":
      return uitkomst(sessie, deel, {
        state: startAvond(state, nu),
        uitslag: "ok",
      });
    case "noodstop":
      return uitkomst(sessie, deel, activeerNoodstop(state, actie.vorige, nu));
    case "herstel":
      return uitkomst(sessie, deel, herstelNoodstop(state, nu));
  }
}

export function spelleiderProjectieVanSessie(
  sessie: WidmSessieBestand | null | undefined,
  stand?: SpelleiderStand,
): SpelleiderProjectie | null {
  if (!sessie) return null;
  const deel = spelleiderSessieVanSessie(sessie);
  if (!deel) return null;
  const definitie = definitieVoor(sessie, deel);
  if (!definitie) return null;
  return maakSpelleiderProjectie(definitie, deel.state, stand);
}

/** De testuitslag als stand, zonder de mol of een rol. */
export function standVanUitslag(
  uitslag: TestUitslag,
  afvallers: readonly string[] = [],
): SpelleiderStand {
  return {
    naam: uitslag.naam,
    regels: uitslag.regels.map((regel) => ({
      speler: regel.speler,
      rang: regel.rang,
      score: regel.score,
      fout: regel.fout,
      tijd: regel.tijd,
    })),
    afvallers: [...afvallers],
  };
}

export function spelleiderLogTekst(
  sessie: WidmSessieBestand | null | undefined,
  soort: SpelleiderLogSoort | null = null,
): string {
  const deel = spelleiderSessieVanSessie(sessie);
  return deel ? logTekst(deel.state, soort) : "";
}

export function spelleiderTeller(sessie: WidmSessieBestand | null | undefined): {
  opdrachten: number;
  klaar: number;
} {
  const deel = spelleiderSessieVanSessie(sessie);
  if (!deel) return { opdrachten: 0, klaar: 0 };
  const standen = Object.values(deel.state.draaiboek);
  return {
    opdrachten: standen.length,
    klaar: standen.filter((stand) => stand.status === "klaar").length,
  };
}
