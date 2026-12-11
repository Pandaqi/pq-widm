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

describe("de timer uit het pakket", () => {
  test("elke sleutel uit de specificatie komt in de definitie", () => {
    const definitie = definitieVan();
    expect(definitie.naam).toBe("hoofdklok");
    expect(definitie.duurMs).toBe(1_200_000);
    expect(definitie.aftellen).toBe(true);
    expect(definitie.interactief).toBe("stop");
    expect(definitie.alarm).toBe(true);
    expect(definitie.waarschuwingMs).toBe(120_000);
    expect(definitie.start).toBe("handmatig");
    expect(definitie.geluid).toBe(true);
    expect(definitie.weergave).toBe("groot");
    expect(definitie.verlengMs).toBe(60_000);
    expect(definitie.perSpeler).toBe(false);
    expect(definitie.modus).toBe("aftellen");
    expect(definitie.bomMinMs).toBe(30_000);
    expect(definitie.bomMaxMs).toBe(120_000);
    expect(definitie.bodStap).toBe(50);
    expect(definitie.synchroniseer).toBe(false);
    expect(definitie.verborgen).toBe(false);
    expect(definitie.tijdAlsGeld).toBe(false);
    expect(definitie.strafMs).toBe(10_000);
    expect(definitie.problemen).toEqual([]);
  });

  test("zonder sleutels geldt de standaard uit de specificatie", () => {
    const definitie = definitieVan("### Timer\nNaam => kaal\n");
    expect(definitie.duurMs).toBe(300_000);
    expect(definitie.interactief).toBe("stop");
    expect(definitie.modus).toBe("aftellen");
    expect(definitie.verlengMs).toBe(60_000);
    expect(definitie.weergave).toBe("groot");
    expect(definitie.problemen).toEqual([]);
  });

  test("alleen fasen bepalen de duur en de namen", () => {
    const definitie = definitieVan(`### Timer
Naam => in drieën
Fases => 5m | 10m | 5m
FaseNamen => Verkenning | Uitvoering | Eindspurt
`);
    expect(definitie.duurMs).toBe(1_200_000);
    expect(definitie.fases.map((fase) => fase.duurMs)).toEqual([
      300_000, 600_000, 300_000,
    ]);
    expect(definitie.fases.map((fase) => fase.naam)).toEqual([
      "Verkenning",
      "Uitvoering",
      "Eindspurt",
    ]);
    expect(definitie.problemen).toEqual([]);
  });

  test("een duur die niet bij de fasen past is een probleem", () => {
    const definitie = definitieVan(`### Timer
Naam => krap
Duur => 10m
Fases => 5m | 10m
`);
    expect(definitie.duurMs).toBe(600_000);
    expect(definitie.problemen.join(" ")).toContain("fasen");
  });

  test("een timer van nul seconden start niet", () => {
    const definitie = definitieVan("### Timer\nDuur => 0s\n");
    expect(definitie.problemen.join(" ")).toContain("seconde");
  });

  test("de molregel van de timer raakt de mol niet", () => {
    const { pakket: gelezen } = parseWidm(pakket(BASIS));
    expect(vindTimer(gelezen, "timer")?.naam).toBe("hoofdklok");
  });
});
