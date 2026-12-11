import { formatteerKlok, resultaat, voegLogToe } from "./kern-basis";
import type {
  NoodstopVorige,
  SpelleiderDefinitie,
  SpelleiderLogSoort,
  SpelleiderProjectie,
  SpelleiderProjectieSoort,
  SpelleiderStand,
  SpelleiderState,
  SpelleiderUitkomst,
} from "./types";

export function activeerNoodstop(
  state: SpelleiderState,
  vorige: NoodstopVorige,
  nu = Date.now(),
): SpelleiderUitkomst {
  if (state.noodstop?.actief) return resultaat(state, "alActief");
  const noodstop: SpelleiderState["noodstop"] = {
    actief: true,
    sinds: nu,
    hersteldOp: null,
    vorige,
  };
  return resultaat(
    voegLogToe(
      { ...state, noodstop, geluidAan: false },
      "nood",
      "Noodknop: scherm, timers en geluid staan stil.",
      nu,
    ),
    "ok",
  );
}

export function herstelNoodstop(
  state: SpelleiderState,
  nu = Date.now(),
): SpelleiderUitkomst {
  const noodstop = state.noodstop;
  if (!noodstop?.actief) return resultaat(state, "nietActief");
  const hersteld: SpelleiderState = {
    ...state,
    noodstop: { ...noodstop, actief: false, hersteldOp: nu },
    geluidAan: noodstop.vorige.geluidAan,
    projectie: noodstop.vorige.projectie,
  };
  return resultaat(
    voegLogToe(hersteld, "nood", "Noodknop hersteld.", nu),
    "ok",
  );
}

export function zetProjectie(
  state: SpelleiderState,
  soort: SpelleiderProjectieSoort | null,
): SpelleiderState {
  if (state.projectie === soort) return state;
  const tekst =
    soort === "pot"
      ? "De pot staat op het scherm."
      : soort === "stand"
        ? "De stand staat op het scherm."
        : "De projectie is verborgen.";
  return voegLogToe({ ...state, projectie: soort }, "projectie", tekst);
}

export function zetGeluidAan(
  state: SpelleiderState,
  aan: boolean,
): SpelleiderState {
  if (state.geluidAan === aan) return state;
  return voegLogToe(
    { ...state, geluidAan: aan },
    "geluid",
    aan ? "Geluid staat aan." : "Geluid staat uit.",
  );
}

function schoneStand(stand: SpelleiderStand | undefined): SpelleiderStand {
  const regels = (stand?.regels ?? []).map((regel) => ({
    speler: regel.speler,
    rang: regel.rang,
    score: regel.score,
    fout: regel.fout,
    tijd: regel.tijd,
  }));
  return {
    naam: stand?.naam?.trim() || "De stand",
    regels,
    afvallers: [...(stand?.afvallers ?? [])],
  };
}

/**
 * Wat er nu op de projector hoort. De noodknop gaat voor alles. De stand
 * bevat nooit de mol of een rol.
 */
export function maakSpelleiderProjectie(
  definitie: SpelleiderDefinitie,
  state: SpelleiderState,
  stand?: SpelleiderStand,
): SpelleiderProjectie | null {
  void definitie;
  if (state.noodstop?.actief) {
    return { versie: 1, soort: "pauze", revisie: state.revisie };
  }
  if (state.projectie === "pot") {
    return {
      versie: 1,
      soort: "pot",
      pot: { bedrag: state.pot, doel: state.potDoel },
      revisie: state.revisie,
    };
  }
  if (state.projectie === "stand") {
    return {
      versie: 1,
      soort: "stand",
      stand: schoneStand(stand),
      revisie: state.revisie,
    };
  }
  return null;
}

export function filterLog(
  state: SpelleiderState,
  soort: SpelleiderLogSoort | null,
): SpelleiderState["log"] {
  return soort === null
    ? state.log
    : state.log.filter((regel) => regel.soort === soort);
}

export function logTekst(
  state: SpelleiderState,
  soort: SpelleiderLogSoort | null = null,
): string {
  return filterLog(state, soort)
    .map((regel) => `${formatteerKlok(regel.tijd)}  ${regel.tekst}`)
    .join("\n");
}
