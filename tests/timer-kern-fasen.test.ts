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

describe("fasen", () => {
  const DEFINITIE = definitieVan(`### Timer
Naam => in drieën
Fases => 5m | 10m | 5m
FaseNamen => Verkenning | Uitvoering | Eindspurt
`);

  test("de actieve fase volgt de verstreken tijd", () => {
    const state = bedienTimer(DEFINITIE, basisState(DEFINITIE, 0), "start", 0);
    expect(actieveFase(DEFINITIE, state, 0).naam).toBe("Verkenning");
    expect(actieveFase(DEFINITIE, state, 299_000).index).toBe(0);
    expect(actieveFase(DEFINITIE, state, 300_000).naam).toBe("Uitvoering");
    expect(actieveFase(DEFINITIE, state, 1_200_000).naam).toBe("Eindspurt");
  });

  test("een fase overslaan springt naar de volgende grens", () => {
    const state = bedienTimer(DEFINITIE, basisState(DEFINITIE, 0), "start", 0);
    const volgende = volgendeFase(DEFINITIE, state, 60_000);
    expect(volgende.status).toBe("loopt");
    expect(actieveFase(DEFINITIE, volgende, 60_000).index).toBe(1);
    expect(restMs(DEFINITIE, volgende, 60_000)).toBe(900_000);
  });

  test("de projectie toont de faseteller en de waarschuwing", () => {
    const definitie = definitieVan(`### Timer
Duur => 10m
Waarschuwing => 2m
Fases => 5m | 5m
`);
    const state = bedienTimer(definitie, basisState(definitie, 0), "start", 0);
    const beeld = timerProjectie(definitie, state, 481_000);
    expect(beeld.fase).toBe(2);
    expect(beeld.faseTotaal).toBe(2);
    expect(beeld.faseNaam).toBe("Fase 2");
    expect(beeld.waarschuwing).toBe(true);
  });
});
