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

describe("spelen vanaf de telefoon", () => {
  function knop(): TimerDefinitie {
    return definitieVan(BASIS.replace("Modus => Aftellen", "Modus => Knop"));
  }

  function veiling(): TimerDefinitie {
    return definitieVan(
      BASIS.replace("Modus => Aftellen", "Modus => Veiling").replace(
        "Duur => 20m",
        "Duur => 1m",
      ),
    );
  }

  test("een speler drukt de knop en wint", () => {
    const definitie = knop();
    let state = bedienTimer(definitie, basisState(definitie, 0), "start", 0);
    state = bedienTimer(definitie, state, "druk", 2500, "Tiamo");
    expect(state.winnaar).toBe("Tiamo");
    expect(state.status).toBe("afgelopen");
    const dubbel = bedienTimer(definitie, state, "druk", 3000, "Noor");
    expect(dubbel.winnaar).toBe("Tiamo");
  });

  test("een speler zonder naam drukt geen knop in", () => {
    const definitie = knop();
    const state = bedienTimer(definitie, basisState(definitie, 0), "start", 0);
    expect(bedienTimer(definitie, state, "druk", 100, "  ")).toBe(state);
  });

  test("een speler mag bieden en de klok groeit", () => {
    const definitie = veiling();
    let state = bedienTimer(definitie, basisState(definitie, 0), "start", 0);
    expect(magBedienen(definitie, "speler", "bied")).toBe(true);
    state = bedienTimer(definitie, state, "bied", 10_000);
    state = bedienTimer(definitie, state, "bied", 11_000);
    expect(state.bod).toBe(100);
    expect(restMs(definitie, state, 11_000)).toBe(149_000);
    const beeld = timerProjectie(definitie, state, 11_000, { voorSpeler: true });
    expect(beeld.bod).toBe(100);
  });

  test("de spelknop werkt ook bij Interactief => Nee, maar niet vergrendeld", () => {
    const definitie = definitieVan(
      BASIS.replace("Modus => Aftellen", "Modus => Knop").replace(
        "Interactief => Stop",
        "Interactief => Nee",
      ),
    );
    expect(magBedienen(definitie, "speler", "druk")).toBe(true);
    expect(magBedienen(definitie, "speler", "stop")).toBe(false);
    const state = { ...basisState(definitie, 0), vergrendeld: true };
    expect(magBedienen(definitie, "speler", "druk", state)).toBe(false);
    expect(magBedienen(definitie, "speler", "bied", state)).toBe(false);
  });

  test("de knop en het bod gelden alleen in hun eigen modus", () => {
    const aftellen = definitieVan();
    expect(magBedienen(aftellen, "speler", "druk")).toBe(false);
    expect(magBedienen(aftellen, "speler", "bied")).toBe(false);
    expect(magBedienen(knop(), "speler", "bied")).toBe(false);
    expect(magBedienen(veiling(), "speler", "druk")).toBe(false);
  });
});
