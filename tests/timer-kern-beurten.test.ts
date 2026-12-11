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

describe("beurten", () => {
  test("na een stop gaat de volgende speler verder", () => {
    const definitie = definitieVan(
      BASIS.replace("PerSpeler => Nee", "PerSpeler => Ja"),
    );
    let state = maakTimerState(definitie, 0, ["Tiamo", "Noor"], 3);
    expect(state.spelers).toEqual(["Tiamo", "Noor"]);
    state = bedienTimer(definitie, state, "start", 0);
    const eerste = timerProjectie(definitie, bedienTimer(definitie, state, "stop", 5000), 5000);
    expect(eerste.speler).toBe("Tiamo");
    expect(eerste.status).toBe("afgelopen");
    const na = volgendeBeurt(definitie, bedienTimer(definitie, state, "stop", 5000), 6000);
    expect(na.beurt).toBe(1);
    expect(na.status).toBe("klaar");
    const laatste = volgendeBeurt(definitie, na, 7000);
    expect(laatste.beurt).toBe(2);
  });

  test("de projectie telt de spelers die nog komen", () => {
    const definitie = definitieVan(
      BASIS.replace("PerSpeler => Nee", "PerSpeler => Ja"),
    );
    const state = maakTimerState(definitie, 0, ["Tiamo", "Noor", "Bram"], 3);
    const beeld = timerProjectie(definitie, state, 0);
    expect(beeld.speler).toBe("Tiamo");
    expect(beeld.spelersOver).toBe(2);
    expect(beeld.beurt).toBe(1);
  });
});
