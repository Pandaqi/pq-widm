import type {
  BiechtDefinitie,
  BiechtState,
  BiechtUitkomst,
} from "./types";

function isGetal(waarde: unknown): waarde is number {
  return typeof waarde === "number" && Number.isFinite(waarde);
}

function isRecord(waarde: unknown): waarde is Record<string, unknown> {
  return Boolean(waarde) && typeof waarde === "object" && !Array.isArray(waarde);
}

function kopie<T>(waarde: T): T {
  return JSON.parse(JSON.stringify(waarde)) as T;
}

function logToe(state: BiechtState, tekst: string, tijd: number): void {
  state.log.push({ tijd, tekst });
}

function fout(state: BiechtState, bericht: string): BiechtUitkomst {
  return { state, ok: false, bericht };
}

export function maakBiechtState(
  definitie: BiechtDefinitie,
  nu = Date.now(),
): BiechtState {
  return {
    versie: 1,
    toolId: definitie.toolId,
    modus: definitie.modus,
    actief: null,
    antwoorden: [],
    log: [{ tijd: nu, tekst: `${definitie.naam} klaar.` }],
    revisie: 1,
  };
}

export function stelBiechtVraag(
  state: BiechtState,
  definitie: BiechtDefinitie,
  vraagId?: string,
  vrijeVraag?: string,
  nu = Date.now(),
): BiechtUitkomst {
  if (
    definitie.maxVragen > 0 &&
    state.antwoorden.length >= definitie.maxVragen
  ) {
    return fout(
      state,
      `Deze ronde zijn er maximaal ${definitie.maxVragen} vragen.`,
    );
  }
  const record = vraagId
    ? definitie.vragen.find((vraag) => vraag.id === vraagId)
    : undefined;
  const vrije = (vrijeVraag ?? "").trim();
  if (vraagId && !record) return fout(state, "Kies een bestaande vraag.");
  const vraag = record?.vraag ?? vrije;
  if (!vraag) return fout(state, "Vul eerst een vraag in.");
  const volgende = kopie(state);
  volgende.actief = {
    vraagId: record?.id ?? "vrij",
    vraag,
    gestart: nu,
  };
  volgende.revisie += 1;
  logToe(volgende, `Vraag gesteld: "${vraag}"`, nu);
  return { state: volgende, ok: true };
}

export function beantwoordBiecht(
  state: BiechtState,
  antwoord: string,
  nu = Date.now(),
): BiechtUitkomst {
  if (!state.actief) return fout(state, "Er staat geen vraag open.");
  const schoon = antwoord.trim();
  if (!schoon) return fout(state, "Vul eerst een antwoord in.");
  if (schoon.length > 400) return fout(state, "Houd het antwoord kort.");
  let antwoordTekst = schoon;
  if (state.modus === "WaarOnwaar") {
    const waar = isWaarOfOnwaar(schoon);
    if (!waar) return fout(state, "Kies waar of onwaar.");
    antwoordTekst = waar;
  }
  const volgende = kopie(state);
  const actief = volgende.actief!;
  volgende.antwoorden.push({
    id: `antwoord-${volgende.antwoorden.length + 1}`,
    vraagId: actief.vraagId,
    vraag: actief.vraag,
    speler: "",
    antwoord: antwoordTekst,
    tijd: nu,
  });
  volgende.actief = null;
  volgende.revisie += 1;
  // Geen oordeel en geen mol in de log. Alleen het feit dat er antwoord is.
  logToe(volgende, `Antwoord vastgelegd voor vraag "${actief.vraag}".`, nu);
  return { state: volgende, ok: true };
}

export function geenAntwoordBiecht(
  state: BiechtState,
  nu = Date.now(),
): BiechtUitkomst {
  if (!state.actief) return fout(state, "Er staat geen vraag open.");
  const volgende = kopie(state);
  const actief = volgende.actief!;
  volgende.antwoorden.push({
    id: `antwoord-${volgende.antwoorden.length + 1}`,
    vraagId: actief.vraagId,
    vraag: actief.vraag,
    speler: "",
    antwoord: null,
    tijd: nu,
  });
  volgende.actief = null;
  volgende.revisie += 1;
  logToe(volgende, `Geen antwoord op vraag "${actief.vraag}".`, nu);
  return { state: volgende, ok: true };
}

/** Waar of onwaar, zonder de mol te noemen. */
export function isWaarOfOnwaar(tekst: string): "Waar" | "Onwaar" | undefined {
  const schoon = tekst.trim().toLowerCase();
  if (schoon === "waar") return "Waar";
  if (schoon === "onwaar" || schoon === "niet waar") return "Onwaar";
  return undefined;
}

export function leesBiechtState(
  basis: BiechtState,
  waarde: unknown,
): BiechtState {
  if (!isRecord(waarde)) return kopie(basis);
  const state = kopie(basis);
  state.modus =
    waarde.modus === "Tekst" || waarde.modus === "Vrij"
      ? waarde.modus
      : waarde.modus === "WaarOnwaar"
        ? "WaarOnwaar"
        : basis.modus;
  state.antwoorden = Array.isArray(waarde.antwoorden)
    ? waarde.antwoorden
        .filter(
          (item): item is Record<string, unknown> =>
            Boolean(item) && typeof item === "object",
        )
        .filter(
          (item) =>
            typeof item.id === "string" &&
            typeof item.vraag === "string" &&
            isGetal(item.tijd),
        )
        .map((item) => ({
          id: item.id as string,
          vraagId: typeof item.vraagId === "string" ? item.vraagId : "",
          vraag: item.vraag as string,
          speler: typeof item.speler === "string" ? item.speler : "",
          antwoord: typeof item.antwoord === "string" ? item.antwoord : null,
          tijd: item.tijd as number,
        }))
    : [];
  state.actief =
    isRecord(waarde.actief) &&
    typeof waarde.actief.vraag === "string" &&
    typeof waarde.actief.vraagId === "string"
      ? {
          vraag: waarde.actief.vraag,
          vraagId: waarde.actief.vraagId,
          gestart: isGetal(waarde.actief.gestart) ? waarde.actief.gestart : 0,
        }
      : null;
  state.log = Array.isArray(waarde.log)
    ? waarde.log
        .filter(
          (regel): regel is Record<string, unknown> =>
            Boolean(regel) && typeof regel === "object",
        )
        .filter(
          (regel) => typeof regel.tekst === "string" && isGetal(regel.tijd),
        )
        .map((regel) => ({
          tekst: regel.tekst as string,
          tijd: regel.tijd as number,
        }))
    : [];
  state.revisie = basis.revisie + 1;
  return state;
}
