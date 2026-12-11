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

describe("de klok loopt op tijdstempels", () => {
  test("starten en aftellen", () => {
    const definitie = definitieVan();
    let state = basisState(definitie);
    expect(state.status).toBe("klaar");
    expect(restMs(definitie, state, 1000)).toBe(1_200_000);

    state = bedienTimer(definitie, state, "start", 1000);
    expect(state.status).toBe("loopt");
    expect(restMs(definitie, state, 1000)).toBe(1_200_000);
    expect(restMs(definitie, state, 61_000)).toBe(1_140_000);
    expect(klokTekst(restMs(definitie, state, 61_000))).toBe("19:00");
  });

  test("pauzeren en hervatten zonder drift", () => {
    const definitie = definitieVan();
    let state = bedienTimer(definitie, basisState(definitie), "start", 1000);
    state = bedienTimer(definitie, state, "pauze", 61_000);
    expect(state.status).toBe("gepauzeerd");
    expect(restMs(definitie, state, 121_000)).toBe(1_140_000);
    state = bedienTimer(definitie, state, "start", 121_000);
    expect(restMs(definitie, state, 181_000)).toBe(1_080_000);
  });

  test("een slapende tab haalt de tijd in", () => {
    const definitie = definitieVan();
    let state = bedienTimer(definitie, basisState(definitie), "start", 1000);
    // Geen tik tussen 1000 en 1 201 000.
    expect(restMs(definitie, state, 1_201_000)).toBe(0);
    state = tikTimer(definitie, state, 1_201_000);
    expect(state.status).toBe("afgelopen");
    expect(state.alarmOp).toBe(1_201_000);
    const nog = tikTimer(definitie, state, 1_260_000);
    expect(nog).toBe(state);
  });

  test("het alarm gaat één keer af", () => {
    const definitie = definitieVan();
    let state = bedienTimer(definitie, basisState(definitie), "start", 0);
    state = tikTimer(definitie, state, 1_200_000);
    expect(state.alarmOp).toBe(1_200_000);
    state = tikTimer(definitie, state, 1_210_000);
    expect(state.alarmOp).toBe(1_200_000);
  });

  test("zonder alarm blijft het stil", () => {
    const definitie = definitieVan(BASIS.replace("Alarm => Ja", "Alarm => Nee"));
    let state = bedienTimer(definitie, basisState(definitie, 0), "start", 0);
    state = tikTimer(definitie, state, 1_200_000);
    expect(state.status).toBe("afgelopen");
    expect(state.alarmOp).toBeNull();
  });

  test("reset zet alles terug", () => {
    const definitie = definitieVan();
    let state = bedienTimer(definitie, basisState(definitie), "start", 0);
    state = verlengTimer(definitie, state, 30_000);
    state = bedienTimer(definitie, state, "reset", 10_000);
    expect(state.status).toBe("klaar");
    expect(restMs(definitie, state, 10_000)).toBe(1_200_000);
    expect(state.alarmOp).toBeNull();
    expect(state.correctieMs).toBe(0);
  });

  test("verlengen en verkorten", () => {
    const definitie = definitieVan();
    let state = bedienTimer(definitie, basisState(definitie), "start", 0);
    state = verlengTimer(definitie, state, 60_000);
    expect(restMs(definitie, state, 0)).toBe(1_260_000);
    state = verlengTimer(definitie, state, -120_000);
    expect(restMs(definitie, state, 0)).toBe(1_140_000);
    expect(restMs(definitie, state, 10_000_000)).toBe(0);
  });
});
