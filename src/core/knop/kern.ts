import type {
  KnopDefinitie,
  KnopRonde,
  KnopState,
  KnopUitkomst,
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

function logToe(state: KnopState, tekst: string, tijd: number): void {
  state.log.push({ tijd, tekst });
}

function fout(state: KnopState, bericht: string): KnopUitkomst {
  return { state, ok: false, bericht };
}

function actieve(state: KnopState): KnopRonde | undefined {
  if (!state.actief) return undefined;
  return state.rondes.find((ronde) => ronde.id === state.actief);
}

export function maakKnopState(
  definitie: KnopDefinitie,
  nu = Date.now(),
): KnopState {
  return {
    versie: 1,
    toolId: definitie.toolId,
    spelers: [...definitie.spelers],
    venster: definitie.venster,
    rondes: [],
    actief: null,
    log: [
      {
        tijd: nu,
        tekst: `${definitie.naam} klaar. Het venster is ${definitie.venster} ms.`,
      },
    ],
    revisie: 1,
  };
}

export function startKnopRonde(
  state: KnopState,
  definitie: KnopDefinitie,
  rondeId?: string,
  nu = Date.now(),
): KnopUitkomst {
  const record =
    definitie.rondes.find((ronde) => ronde.id === rondeId) ??
    (rondeId ? undefined : definitie.rondes[0]);
  if (!record) return fout(state, "Kies een bestaande ronde.");
  const volgende = kopie(state);
  const id = `ronde-${volgende.rondes.length + 1}`;
  volgende.rondes.push({
    id,
    recordId: record.id,
    vraag: record.vraag,
    beloning: record.beloning,
    straf: record.straf,
    gestart: nu,
    drukken: [],
    gesloten: false,
    winnaar: null,
    gelijk: [],
    beslist: false,
  });
  volgende.actief = id;
  volgende.revisie += 1;
  logToe(volgende, `Ronde "${record.naam}" gestart.`, nu);
  return { state: volgende, ok: true };
}

export function drukKnop(
  state: KnopState,
  speler: string,
  nu = Date.now(),
): KnopUitkomst {
  const ronde = actieve(state);
  if (!ronde) return fout(state, "Er loopt geen ronde.");
  if (ronde.gesloten) return fout(state, "Deze ronde is al gesloten.");
  const naam = speler.trim();
  if (!naam) return fout(state, "Kies eerst een speler.");
  if (!state.spelers.includes(naam)) {
    return fout(state, `${naam} doet niet mee in deze ronde.`);
  }
  if (ronde.drukken.some((druk) => druk.speler === naam)) {
    return fout(state, `${naam} drukte al.`);
  }
  const volgende = kopie(state);
  const doel = actieve(volgende)!;
  doel.drukken.push({ speler: naam, tijd: nu });
  volgende.revisie += 1;
  logToe(volgende, `${naam} drukte.`, nu);
  return { state: volgende, ok: true };
}

/**
 * Sluit de ronde en bepaalt de winnaar. Iedereen die binnen het venster na de
 * eerste druk valt, doet mee aan de gelijkstand. De host beslist daarna.
 */
export function sluitKnopRonde(
  state: KnopState,
  nu = Date.now(),
): KnopUitkomst {
  const ronde = actieve(state);
  if (!ronde) return fout(state, "Er loopt geen ronde.");
  const volgende = kopie(state);
  const doel = actieve(volgende)!;
  doel.gesloten = true;
  doel.drukken.sort((a, b) => a.tijd - b.tijd);
  if (doel.drukken.length === 0) {
    doel.winnaar = null;
    doel.gelijk = [];
    doel.beslist = true;
  } else {
    const eerste = doel.drukken[0]!;
    doel.gelijk = doel.drukken
      .filter((druk) => druk.tijd - eerste.tijd <= volgende.venster)
      .map((druk) => druk.speler);
    doel.winnaar = doel.gelijk.length === 1 ? eerste.speler : null;
    doel.beslist = doel.gelijk.length === 1;
  }
  volgende.actief = null;
  volgende.revisie += 1;
  if (doel.drukken.length === 0) {
    logToe(volgende, `Ronde "${ronde.vraag}" gesloten. Niemand drukte.`, nu);
  } else if (doel.winnaar) {
    logToe(volgende, `Ronde "${ronde.vraag}" gewonnen door ${doel.winnaar}.`, nu);
  } else if (!doel.winnaar && !doel.beslist) {
    logToe(
      volgende,
      `Ronde "${ronde.vraag}" gesloten met een gelijkstand: ${doel.gelijk.join(", ")}.`,
      nu,
    );
  } else {
    logToe(volgende, `Ronde "${ronde.vraag}" gesloten.`, nu);
  }
  return { state: volgende, ok: true };
}

export function beslisKnop(
  state: KnopState,
  speler: string,
  nu = Date.now(),
): KnopUitkomst {
  const naam = speler.trim();
  const doel = [...state.rondes]
    .reverse()
    .find(
      (item) =>
        item.gesloten && item.winnaar === null && item.gelijk.includes(naam),
    );
  if (!doel) return fout(state, "Er is geen gelijkstand om te beslissen.");
  if (!doel.gelijk.includes(naam)) {
    return fout(state, `${naam} hoort niet bij de gelijkstand.`);
  }
  const volgende = kopie(state);
  const gekozen = volgende.rondes.find((item) => item.id === doel.id)!;
  gekozen.winnaar = naam;
  gekozen.beslist = true;
  volgende.revisie += 1;
  logToe(volgende, `De host koos ${naam} als winnaar.`, nu);
  return { state: volgende, ok: true };
}

export function leesKnopState(basis: KnopState, waarde: unknown): KnopState {
  if (!isRecord(waarde)) return kopie(basis);
  const state = kopie(basis);
  state.venster = isGetal(waarde.venster)
    ? Math.max(0, waarde.venster)
    : basis.venster;
  state.spelers = Array.isArray(waarde.spelers)
    ? waarde.spelers.filter((item): item is string => typeof item === "string")
    : basis.spelers;
  state.rondes = Array.isArray(waarde.rondes)
    ? waarde.rondes
        .filter(
          (ronde): ronde is Record<string, unknown> =>
            Boolean(ronde) && typeof ronde === "object",
        )
        .filter(
          (ronde) =>
            typeof ronde.id === "string" && typeof ronde.vraag === "string",
        )
        .map((ronde) => ({
          id: ronde.id as string,
          recordId:
            typeof ronde.recordId === "string" ? ronde.recordId : "",
          vraag: ronde.vraag as string,
          beloning:
            typeof ronde.beloning === "string" ? ronde.beloning : "",
          straf: typeof ronde.straf === "string" ? ronde.straf : "",
          gestart: isGetal(ronde.gestart) ? ronde.gestart : 0,
          drukken: Array.isArray(ronde.drukken)
            ? ronde.drukken
                .filter(
                  (druk): druk is Record<string, unknown> =>
                    Boolean(druk) && typeof druk === "object",
                )
                .filter(
                  (druk) =>
                    typeof druk.speler === "string" && isGetal(druk.tijd),
                )
                .map((druk) => ({
                  speler: druk.speler as string,
                  tijd: druk.tijd as number,
                }))
            : [],
          gesloten: ronde.gesloten === true,
          winnaar: typeof ronde.winnaar === "string" ? ronde.winnaar : null,
          gelijk: Array.isArray(ronde.gelijk)
            ? ronde.gelijk.filter(
                (item): item is string => typeof item === "string",
              )
            : [],
          beslist: ronde.beslist === true,
        }))
    : [];
  state.actief =
    typeof waarde.actief === "string" &&
    state.rondes.some((ronde) => ronde.id === waarde.actief)
      ? waarde.actief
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
