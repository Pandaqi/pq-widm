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

describe("duur en klok", () => {
  test("leest seconden, minuten, uren en kale getallen als minuten", () => {
    expect(leesDuur("90s")).toBe(90_000);
    expect(leesDuur("5m")).toBe(300_000);
    expect(leesDuur("2u")).toBe(7_200_000);
    expect(leesDuur("3")).toBe(180_000);
    expect(leesDuur(1500)).toBe(1500);
    expect(leesDuur("1m 30s")).toBe(90_000);
  });

  test("weigert onzin en negatieve tijd", () => {
    expect(leesDuur("morgen")).toBeNull();
    expect(leesDuur(-1)).toBeNull();
    expect(leesDuur(null)).toBeNull();
  });

  test("maakt een leesbare klok", () => {
    expect(klokTekst(0)).toBe("00:00");
    expect(klokTekst(65_000)).toBe("01:05");
    expect(klokTekst(3_665_000)).toBe("1:01:05");
    expect(klokTekst(-500)).toBe("00:00");
    expect(duurTekst(300_000)).toBe("5m");
    expect(duurTekst(90_000)).toBe("1m 30s");
  });
});
