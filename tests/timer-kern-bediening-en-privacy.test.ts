import { describe, expect, test } from "bun:test";
import { parseWidm } from "../src/core/widm";
import {
  actieveFase,
  bedienTimer,
  drukKnop,
  duurTekst,
  isTimerState,
  klokTekst,
  leesDuur,
  maakTimerState,
  magBedienen,
  restMs,
  strafTimer,
  tikTimer,
  timerDefinitieVanWaarden,
  timersUitPakket,
  timerProjectie,
  verlengTimer,
  verstrekenMs,
  vindTimer,
  volgendeBeurt,
  volgendeFase,
  type TimerDefinitie,
  type TimerState,
} from "../src/core/timer";

function pakket(blok: string): string {
  return `# Pakket
Naam => Timertest

# Spelers
## Tiamo
## Noor
## Bram
## Raf

# Opdrachten
## De avond
${blok}
`;
}

const BASIS = `### Timer
Naam => hoofdklok
Duur => 20m
Aftellen => Ja
Interactief => Stop
Alarm => Ja
Waarschuwing => 2m
Start => Handmatig
Geluid => Ja
Weergave => Groot
Verlengen => 1m
PerSpeler => Nee
Modus => Aftellen
BomMin => 30s
BomMax => 2m
BodStap => 50
Synchroniseer => Nee
Verborgen => Nee
TijdAlsGeld => Nee
Straf => 10s
`;

function definitieVan(blok: string = BASIS): TimerDefinitie {
  const { pakket: gelezen } = parseWidm(pakket(blok));
  return timersUitPakket(gelezen)[0]!;
}

function basisState(definitie: TimerDefinitie, nu = 1000): TimerState {
  return maakTimerState(definitie, nu, ["Tiamo", "Noor"], 7);
}

describe("bediening en privacy", () => {
  test("Interactief bepaalt wie wat mag", () => {
    const stop = definitieVan(BASIS.replace("Interactief => Stop", "Interactief => Stop"));
    const ja = definitieVan(BASIS.replace("Interactief => Stop", "Interactief => Ja"));
    const nee = definitieVan(BASIS.replace("Interactief => Stop", "Interactief => Nee"));
    expect(magBedienen(stop, "speler", "stop")).toBe(true);
    expect(magBedienen(stop, "speler", "reset")).toBe(false);
    expect(magBedienen(ja, "speler", "reset")).toBe(true);
    expect(magBedienen(nee, "speler", "stop")).toBe(false);
    expect(magBedienen(nee, "spelleider", "reset")).toBe(true);
  });

  test("een vergrendelde timer loopt door maar toont geen spelersknoppen", () => {
    const definitie = definitieVan(BASIS.replace("Interactief => Stop", "Interactief => Ja"));
    let state = bedienTimer(definitie, basisState(definitie, 0), "start", 0);
    state = bedienTimer(definitie, state, "vergrendel", 0);
    expect(state.vergrendeld).toBe(true);
    expect(magBedienen(definitie, "speler", "stop", state)).toBe(false);
    expect(restMs(definitie, state, 10_000)).toBe(1_190_000);
  });

  test("verborgen tijd blijft op de host zichtbaar", () => {
    const definitie = definitieVan(BASIS.replace("Verborgen => Nee", "Verborgen => Ja"));
    const state = bedienTimer(definitie, basisState(definitie, 0), "start", 0);
    expect(timerProjectie(definitie, state, 5000).restMs).not.toBeNull();
    const speler = timerProjectie(definitie, state, 5000, { voorSpeler: true });
    expect(speler.restMs).toBeNull();
    expect(speler.verborgen).toBe(true);
  });

  test("een stand overleeft opslag en herlaad", () => {
    const definitie = definitieVan();
    const state = verlengTimer(definitie, basisState(definitie), 15_000);
    expect(isTimerState(JSON.parse(JSON.stringify(state)))).toBe(true);
    expect(isTimerState({ versie: 1, status: "loopt" })).toBe(false);
  });

  test("een herlaad hervat dezelfde rest", () => {
    const definitie = definitieVan();
    let state = bedienTimer(definitie, basisState(definitie, 0), "start", 0);
    state = JSON.parse(JSON.stringify(state)) as TimerState;
    expect(restMs(definitie, state, 120_000)).toBe(1_080_000);
    expect(verstrekenMs(state, 120_000)).toBe(120_000);
  });
});
