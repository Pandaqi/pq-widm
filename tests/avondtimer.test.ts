import { describe, expect, test } from "bun:test";
import type { WidmSessieBestand } from "../src/core/formaten/sessie";
import {
  AVOND_TIMER_MIN_MINUTEN,
  avondTimerDefinitie,
  isAvondTimer,
  leesAvondTimer,
  maakAvondTimer,
  pauzeerAvondTimer,
  resetAvondTimer,
  startAvondTimer,
} from "../src/core/avondtimer";
import { restMs, verstrekenMs } from "../src/core/timer";

const MINUUT = 60_000;

describe("maakAvondTimer", () => {
  test("maakt een klaarstaande timer met de gekozen duur", () => {
    const timer = maakAvondTimer(10, 1000);
    expect(timer.versie).toBe(1);
    expect(timer.duurMs).toBe(10 * MINUUT);
    expect(timer.state.status).toBe("klaar");
    expect(timer.state.verstrekenMs).toBe(0);
    expect(timer.state.startOp).toBeNull();
  });

  test("houdt alleen een ondergrens aan en laat elke lange duur toe", () => {
    expect(maakAvondTimer(0, 1000).duurMs).toBe(AVOND_TIMER_MIN_MINUTEN * MINUUT);
    expect(maakAvondTimer(-5, 1000).duurMs).toBe(
      AVOND_TIMER_MIN_MINUTEN * MINUUT,
    );
    expect(maakAvondTimer(999, 1000).duurMs).toBe(999 * MINUUT);
    expect(maakAvondTimer(10_000, 1000).duurMs).toBe(10_000 * MINUUT);
    expect(Number.isFinite(maakAvondTimer(1e308, 1000).duurMs)).toBe(true);
    expect(maakAvondTimer(Number.NaN, 1000).duurMs).toBe(15 * MINUUT);
  });

  test("rondt halve minuten af naar een hele minuut", () => {
    expect(maakAvondTimer(12.6, 1000).duurMs).toBe(13 * MINUUT);
    expect(maakAvondTimer(12.4, 1000).duurMs).toBe(12 * MINUUT);
  });
});

describe("starten, pauzeren en hervatten", () => {
  test("start de klok en telt daarna echt door", () => {
    const klaar = maakAvondTimer(10, 1000);
    const loopt = startAvondTimer(klaar, 2000);
    expect(loopt.state.status).toBe("loopt");
    expect(loopt.state.startOp).toBe(2000);
    const definitie = avondTimerDefinitie(loopt);
    expect(restMs(definitie, loopt.state, 2000)).toBe(10 * MINUUT);
    expect(restMs(definitie, loopt.state, 62_000)).toBe(10 * MINUUT - 60_000);
  });

  test("pauzeren bewaart de verstreken tijd en hervatten telt verder", () => {
    const loopt = startAvondTimer(maakAvondTimer(10, 0), 0);
    const pauze = pauzeerAvondTimer(loopt, 30_000);
    expect(pauze.state.status).toBe("gepauzeerd");
    expect(pauze.state.startOp).toBeNull();
    const definitie = avondTimerDefinitie(pauze);
    expect(verstrekenMs(pauze.state, 90_000)).toBe(30_000);
    expect(restMs(definitie, pauze.state, 90_000)).toBe(10 * MINUUT - 30_000);

    const hervat = startAvondTimer(pauze, 90_000);
    expect(hervat.state.status).toBe("loopt");
    expect(hervat.state.startOp).toBe(90_000);
    expect(restMs(definitie, hervat.state, 120_000)).toBe(10 * MINUUT - 60_000);
  });

  test("pauzeren op een stilstaande timer verandert niets", () => {
    const klaar = maakAvondTimer(5, 0);
    expect(pauzeerAvondTimer(klaar, 1000)).toBe(klaar);
  });

  test("starten op een afgelopen timer begint opnieuw", () => {
    const loopt = startAvondTimer(maakAvondTimer(1, 0), 0);
    const afgelopen = {
      ...loopt,
      state: {
        ...loopt.state,
        status: "afgelopen" as const,
        verstrekenMs: MINUUT,
        startOp: null,
      },
    };
    const opnieuw = startAvondTimer(afgelopen, 5000);
    expect(opnieuw.state.status).toBe("loopt");
    expect(opnieuw.state.verstrekenMs).toBe(0);
    expect(opnieuw.state.startOp).toBe(5000);
  });
});

describe("resetAvondTimer", () => {
  test("zet de klok terug naar dezelfde duur", () => {
    const loopt = startAvondTimer(maakAvondTimer(25, 0), 0);
    const pauze = pauzeerAvondTimer(loopt, 60_000);
    const reset = resetAvondTimer(pauze, 120_000);
    expect(reset.duurMs).toBe(25 * MINUUT);
    expect(reset.state.status).toBe("klaar");
    expect(reset.state.verstrekenMs).toBe(0);
    expect(reset.state.startOp).toBeNull();
  });
});

describe("isAvondTimer en leesAvondTimer", () => {
  test("herkent geldige data en weigert kapotte data", () => {
    const geldig = maakAvondTimer(10, 1000);
    expect(isAvondTimer(geldig)).toBe(true);
    expect(isAvondTimer(null)).toBe(false);
    expect(isAvondTimer({})).toBe(false);
    expect(isAvondTimer({ ...geldig, versie: 2 })).toBe(false);
    expect(isAvondTimer({ ...geldig, duurMs: 0 })).toBe(false);
    expect(isAvondTimer({ ...geldig, duurMs: 241 * MINUUT })).toBe(true);
    expect(isAvondTimer({ ...geldig, duurMs: 10_000 * MINUUT })).toBe(true);
    expect(
      isAvondTimer({ ...geldig, state: { ...geldig.state, status: "onbekend" } }),
    ).toBe(false);
  });

  test("leest de timer uit de sessie en geeft null bij onbruikbare data", () => {
    const timer = startAvondTimer(maakAvondTimer(10, 0), 1000);
    const sessie = {
      extra: { avondtimer: timer },
    } as unknown as WidmSessieBestand;
    expect(leesAvondTimer(sessie)).toEqual(timer);
    expect(leesAvondTimer(null)).toBeNull();
    expect(
      leesAvondTimer({ extra: { avondtimer: { versie: 1 } } } as unknown as WidmSessieBestand),
    ).toBeNull();
  });
});
