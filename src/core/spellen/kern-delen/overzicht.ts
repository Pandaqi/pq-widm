import type {
  JuryModus,
  SpellenDefinitie,
  SpellenDilemma,
  SpellenJuryUitslag,
  SpellenKoffer,
  SpellenState,
  SpellenTelling,
  SpellenTransactie,
  SpellenUitkomst,
  SpellenVeiling,
} from "../types";
import {
  fout,
  geheel,
  isGetal,
  kopie,
  logToe,
  maakUitkomst,
  spelerBestaat,
} from "./basis";
export function telGeld(state: SpellenState): SpellenTelling {
  const spelers: Record<string, { geld: number; schuld: number }> = {};
  let schulden = 0;
  for (const [naam, bezit] of Object.entries(state.bezit)) {
    spelers[naam] = { geld: bezit.geld, schuld: bezit.schuld };
    schulden += bezit.schuld;
  }
  return {
    pot: state.pot,
    kas: state.kas,
    teamkassen: { ...state.teamkassen },
    spelers,
    schulden,
  };
}

export function verantwoording(state: SpellenState): SpellenTransactie[] {
  return state.transacties.map((regel) => ({ ...regel }));
}

export function stelAfgevallenIn(
  state: SpellenState,
  namen: readonly string[],
  tijd = Date.now(),
): SpellenState {
  const volgende = kopie(state);
  volgende.afgevallen = [...new Set(namen)].filter((naam) =>
    spelerBestaat(state, naam),
  );
  logToe(
    volgende,
    volgende.afgevallen.length
      ? `Afgevallen: ${volgende.afgevallen.join(", ")}.`
      : "Afgevallen lijst leeggemaakt.",
    tijd,
  );
  return maakUitkomst(state, volgende, "Afgevallen bijgewerkt", tijd).state;
}

export function maakJury(state: SpellenState, modus: JuryModus): SpellenState {
  const volgende = kopie(state);
  volgende.jury = { modus, stemmen: [], onthuld: false };
  return volgende;
}

export function brengJuryStemUit(
  state: SpellenState,
  speler: string,
  op: string,
  tijd = Date.now(),
): SpellenUitkomst {
  if (state.jury.modus === "nee") return fout(state, "De jury staat uit.");
  if (!state.jury) return fout(state, "De jury staat uit.");
  if (!spelerBestaat(state, speler)) return fout(state, "Onbekende speler.");
  if (!spelerBestaat(state, op)) return fout(state, "Onbekende kandidaat.");
  if (!state.afgevallen.includes(speler)) {
    return fout(state, "Alleen afgevallen spelers mogen jury-stemmen.");
  }
  if (speler === op) return fout(state, "Je kunt niet op jezelf stemmen.");
  if (state.jury.stemmen.some((stem) => stem.speler === speler)) {
    return fout(state, "Deze speler heeft al gestemd.");
  }
  if (!state.jury.stemmen) return fout(state, "De jury staat uit.");
  const volgende = kopie(state);
  volgende.jury.stemmen.push({ speler, op, tijd });
  logToe(volgende, `${speler} bracht een jury-stem uit.`, tijd);
  return maakUitkomst(state, volgende, "Jury-stem", tijd);
}

export function juryUitslag(state: SpellenState): SpellenJuryUitslag[] {
  const telling = new Map<string, number>();
  for (const stem of state.jury.stemmen) {
    telling.set(stem.op, (telling.get(stem.op) ?? 0) + 1);
  }
  return [...telling.entries()]
    .map(([naam, stemmen]) => ({ naam, stemmen }))
    .sort((a, b) => b.stemmen - a.stemmen || a.naam.localeCompare(b.naam));
}

export function kanFinale(state: SpellenState): boolean {
  if (state.jury.modus === "nee") return true;
  if (state.afgevallen.length === 0) return false;
  return state.afgevallen.every((speler) =>
    state.jury.stemmen.some((stem) => stem.speler === speler),
  );
}

export function noteerVerdachte(
  state: SpellenState,
  speler: string,
  verdachte: string,
  ronde: number,
  tijd = Date.now(),
): SpellenUitkomst {
  if (!spelerBestaat(state, speler)) return fout(state, "Onbekende speler.");
  if (!spelerBestaat(state, verdachte)) return fout(state, "Onbekende verdachte.");
  if (speler === verdachte) return fout(state, "Je kunt jezelf niet als verdachte noteren.");
  const volgende = kopie(state);
  volgende.bezit[speler]!.molboekje.push({ ronde, verdachte, tijd });
  logToe(volgende, `${speler} noteerde een verdachte in ronde ${ronde}.`, tijd);
  return maakUitkomst(state, volgende, "Molboekje", tijd);
}

export function draaiTerug(
  state: SpellenState,
  tijd = Date.now(),
): SpellenUitkomst {
  const moment = state.geschiedenis.at(-1);
  if (!moment) return fout(state, "Er is niets om terug te draaien.");
  const volgende: SpellenState = {
    ...kopie(moment.snapshot),
    geschiedenis: state.geschiedenis.slice(0, -1),
    revisie: state.revisie + 1,
  };
  volgende.log = [
    ...volgende.log,
    {
      id: `log-${volgende.log.length + 1}`,
      tijd,
      tekst: `Ongedaan: ${moment.reden}.`,
    },
  ];
  return { state: volgende, ok: true };
}

/**
 * Oude standen bewaarden groepslgeld in `kas`. De zichtbare naam is nu de pot.
 * Deze migratie maakt dat geld zichtbaar en uitgaveklaar zonder de oude stand
 * te verliezen.
 */
export function migreerKasNaarPot(state: SpellenState): SpellenState {
  if (state.kas <= 0) return state;
  const volgende = kopie(state);
  volgende.pot += volgende.kas;
  volgende.kas = 0;
  return volgende;
}

export function leesSpellenState(
  basis: SpellenState,
  waarde: unknown,
): SpellenState {
  if (!waarde || typeof waarde !== "object" || Array.isArray(waarde)) {
    return kopie(basis);
  }
  const object = waarde as Record<string, unknown>;
  const state = kopie(basis);
  if (isGetal(object.pot)) state.pot = Math.max(0, geheel(object.pot));
  if (isGetal(object.kas)) state.kas = Math.max(0, geheel(object.kas));
  if (typeof object.penningmeester === "string") {
    state.penningmeester = object.penningmeester;
  }
  if (isGetal(object.inzetBedrag)) {
    state.inzetBedrag = Math.max(0, geheel(object.inzetBedrag));
  }
  if (Array.isArray(object.testJokersGebruikt)) {
    state.testJokersGebruikt = object.testJokersGebruikt.filter(
      (vraagId): vraagId is string => typeof vraagId === "string",
    );
  }

  if (object.bezit && typeof object.bezit === "object") {
    const bezit = object.bezit as Record<string, unknown>;
    for (const speler of Object.keys(state.bezit)) {
      const ruw = bezit[speler];
      if (!ruw || typeof ruw !== "object") continue;
      const rij = ruw as Record<string, unknown>;
      const doel = state.bezit[speler]!;
      if (isGetal(rij.jokers)) doel.jokers = Math.max(0, geheel(rij.jokers));
      if (isGetal(rij.pasvragen)) doel.pasvragen = Math.max(0, geheel(rij.pasvragen));
      if (isGetal(rij.verdubbelaars)) {
        doel.verdubbelaars = Math.max(0, geheel(rij.verdubbelaars));
      }
      if (isGetal(rij.geld)) doel.geld = geheel(rij.geld);
      if (isGetal(rij.schuld)) doel.schuld = Math.max(0, geheel(rij.schuld));
      if (rij.vrijstellingen && typeof rij.vrijstellingen === "object") {
        const vrij = rij.vrijstellingen as Record<string, unknown>;
        for (const soort of ["groen", "zwart", "groep"] as const) {
          if (isGetal(vrij[soort])) {
            doel.vrijstellingen[soort] = Math.max(0, geheel(vrij[soort]));
          }
        }
      }
      if (Array.isArray(rij.molboekje)) {
        doel.molboekje = rij.molboekje
          .filter((regel): regel is Record<string, unknown> =>
            Boolean(regel) && typeof regel === "object",
          )
          .map((regel) => ({
            ronde: isGetal(regel.ronde) ? geheel(regel.ronde) : 0,
            verdachte: typeof regel.verdachte === "string" ? regel.verdachte : "",
            tijd: isGetal(regel.tijd) ? geheel(regel.tijd) : 0,
          }))
          .filter((regel) => Boolean(regel.verdachte));
      }
    }
  }

  if (Array.isArray(object.koffers)) {
    state.koffers = object.koffers.filter(
      (koffer): koffer is SpellenKoffer =>
        Boolean(koffer) &&
        typeof koffer === "object" &&
        typeof (koffer as SpellenKoffer).id === "string",
    );
  } else {
    state.koffers = [];
  }
  if (Array.isArray(object.veilingen)) {
    state.veilingen = object.veilingen
      .filter(
        (veiling): veiling is SpellenVeiling =>
          Boolean(veiling) &&
          typeof veiling === "object" &&
          typeof (veiling as SpellenVeiling).id === "string",
      )
      .map((veiling) => ({
        ...veiling,
        klok: isGetal(veiling.klok) ? Math.max(0, geheel(veiling.klok)) : 0,
        loopt: veiling.loopt === true,
        klokSinds: isGetal(veiling.klokSinds) ? veiling.klokSinds : null,
      }));
  }
  if (Array.isArray(object.dilemmas)) {
    state.dilemmas = object.dilemmas.filter(
      (dilemma): dilemma is SpellenDilemma =>
        Boolean(dilemma) &&
        typeof dilemma === "object" &&
        typeof (dilemma as SpellenDilemma).id === "string",
    );
  }
  if (Array.isArray(object.log)) {
    state.log = object.log.filter(
      (regel): regel is SpellenState["log"][number] =>
        Boolean(regel) && typeof regel === "object" && typeof regel.tekst === "string",
    );
  }
  state.revisie = basis.revisie + 1;
  return state;
}

export function controleerSpellen(definitie: SpellenDefinitie): string[] {
  const problemen: string[] = [];
  if (definitie.verdubbelaars && definitie.testPunten <= 0) {
    problemen.push("Verdubbelaars vragen om punten in de test.");
  }
  if (definitie.jury !== "nee" && definitie.afgevallen.length === 0) {
    problemen.push("De jury heeft nog geen afgevallen spelers.");
  }
  if (definitie.veiling && definitie.spelers.length === 0) {
    problemen.push("Een veiling zonder spelers kan niet bieden.");
  }
  return problemen;
}
