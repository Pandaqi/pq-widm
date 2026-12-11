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

describe("spelvormen", () => {
  test("bom heeft een geheime nul tussen min en max", () => {
    const definitie = definitieVan(
      BASIS.replace("Modus => Aftellen", "Modus => Bom").replace(
        "Duur => 20m",
        "Duur => 2m",
      ),
    );
    const state = bedienTimer(definitie, basisState(definitie, 0), "start", 0);
    expect(state.bomDuurMs).not.toBeNull();
    expect(state.bomDuurMs!).toBeGreaterThanOrEqual(30_000);
    expect(state.bomDuurMs!).toBeLessThanOrEqual(120_000);
    const host = timerProjectie(definitie, state, 0);
    const speler = timerProjectie(definitie, state, 0, { voorSpeler: true });
    expect(host.restMs).not.toBeNull();
    expect(speler.restMs).toBeNull();
    expect(speler.verborgen).toBe(true);
  });

  test("de bom ontploft op zijn eigen moment", () => {
    const definitie = definitieVan(
      BASIS.replace("Modus => Aftellen", "Modus => Bom"),
    );
    let state = bedienTimer(definitie, basisState(definitie, 0), "start", 0);
    const bom = state.bomDuurMs!;
    state = tikTimer(definitie, state, bom - 1);
    expect(state.status).toBe("loopt");
    state = tikTimer(definitie, state, bom);
    expect(state.status).toBe("afgelopen");
  });

  test("push-the-button kent één winnaar", () => {
    const definitie = definitieVan(
      BASIS.replace("Modus => Aftellen", "Modus => Knop"),
    );
    let state = bedienTimer(definitie, basisState(definitie, 0), "start", 0);
    state = drukKnop(definitie, state, "Noor", 500);
    expect(state.winnaar).toBe("Noor");
    expect(state.status).toBe("afgelopen");
    const dubbel = drukKnop(definitie, state, "Tiamo", 600);
    expect(dubbel.winnaar).toBe("Noor");
  });

  test("een bod verlengt de veilingklok", () => {
    const definitie = definitieVan(
      BASIS.replace("Modus => Aftellen", "Modus => Veiling").replace(
        "Duur => 20m",
        "Duur => 1m",
      ),
    );
    let state = bedienTimer(definitie, basisState(definitie, 0), "start", 0);
    state = bedienTimer(definitie, state, "bied", 10_000);
    expect(state.bod).toBe(50);
    expect(restMs(definitie, state, 10_000)).toBe(100_000);
  });

  test("tijdstraf maakt de timer korter", () => {
    const definitie = definitieVan();
    let state = bedienTimer(definitie, basisState(definitie, 0), "start", 0);
    state = strafTimer(definitie, state, 10_000, 30_000);
    expect(restMs(definitie, state, 0)).toBe(1_170_000);
  });

  test("opbouwen telt op in plaats van af", () => {
    const definitie = definitieVan(
      BASIS.replace("Aftellen => Ja", "Aftellen => Nee").replace(
        "Duur => 20m",
        "Duur => 1m",
      ),
    );
    expect(definitie.modus).toBe("opbouwen");
    const state = bedienTimer(definitie, basisState(definitie, 0), "start", 0);
    const beeld = timerProjectie(definitie, state, 30_000);
    expect(beeld.restMs).toBe(30_000);
    expect(beeld.balk).toBeCloseTo(0.5, 2);
  });
});
