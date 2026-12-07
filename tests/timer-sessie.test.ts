import { describe, expect, test } from "bun:test";
import {
  parseSessieBestand,
  serialiseerSessieBestand,
} from "../src/core/formaten/sessie";
import { maakSessie } from "../src/core/sessie/cyclus";
import {
  bedienTimer,
  isTimerState,
  timerDefinitieVanWaarden,
  tikTimer,
} from "../src/core/timer";
import {
  bewaarTimerState,
  startTimerSessie,
  startTimerSessieDirect,
  stopTimerSessie,
  timersVanSessie,
  timerSamenvatting,
  timerSessieVanSessie,
} from "../src/app/timer-sessie";

const PAKKET = `# Pakket
Naam => Timeravond

# Spelers
## Tiamo
## Noor
## Bram

# Opdrachten
## De avond
### Timer
Naam => hoofdklok
Duur => 2m
Modus => Aftellen
Fases => 1m | 1m
FaseNamen => Start | Slot
`;

function maak() {
  return maakSessie({
    id: "sessie-timer",
    naam: "Timeravond",
    pakketNaam: "Timeravond",
    pakketTekst: PAKKET,
    spelers: ["Tiamo", "Noor", "Bram"],
    thema: "basis",
    kamer: "4F7K2M",
    nu: "2026-12-07T19:00:00.000Z",
  });
}

describe("de timer in de sessie", () => {
  test("de timer uit het pakket komt terug in de sessie", () => {
    const timers = timersVanSessie(maak());
    expect(timers.length).toBe(1);
    expect(timers[0]?.naam).toBe("hoofdklok");
    expect(timers[0]?.fases.map((fase) => fase.naam)).toEqual([
      "Start",
      "Slot",
    ]);
    expect(timerSessieVanSessie(maak())).toBeUndefined();
  });

  test("starten bewaart de stand en schrijft een logregel", () => {
    const sessie = maak();
    const timer = timersVanSessie(sessie)[0]!;
    const gestart = startTimerSessie(sessie, timer.toolId, 1000, 5);
    const stand = timerSessieVanSessie(gestart);
    expect(stand).toBeDefined();
    expect(stand!.toolId).toBe(timer.toolId);
    expect(stand!.state.status).toBe("klaar");
    expect(stand!.state.spelers).toEqual(["Tiamo", "Noor", "Bram"]);
    expect(gestart.log.at(-1)?.regel).toContain("gestart");
  });

  test("de startknop laat de klok meteen lopen", () => {
    const sessie = maak();
    const timer = timersVanSessie(sessie)[0]!;
    const gestart = startTimerSessieDirect(sessie, timer.toolId, 5000);
    const stand = timerSessieVanSessie(gestart);
    expect(stand?.state.status).toBe("loopt");
    expect(stand?.state.startOp).toBe(5000);
    expect(stand?.state.revisie).toBeGreaterThan(0);
  });

  test("de stand overleeft een export en een herlaad", () => {
    const sessie = maak();
    const timer = timersVanSessie(sessie)[0]!;
    let bijgewerkt = startTimerSessie(sessie, timer.toolId, 1000);
    const definitie = timerDefinitieVanWaarden(
      { duur: 120_000 },
      { toolId: timer.toolId, toolNaam: "Timer", naam: "hoofdklok" },
    );
    const lopend = bedienTimer(
      definitie,
      timerSessieVanSessie(bijgewerkt)!.state,
      "start",
      2000,
    );
    bijgewerkt = bewaarTimerState(bijgewerkt, tikTimer(definitie, lopend, 62_000));

    const tekst = serialiseerSessieBestand(bijgewerkt);
    expect(tekst).toContain("timer");
    const terug = parseSessieBestand(tekst).sessie;
    const stand = timerSessieVanSessie(terug);
    expect(stand).toBeDefined();
    expect(isTimerState(stand!.state)).toBe(true);
    expect(stand!.state.status).toBe("loopt");
    expect(stand!.state.startOp).toBe(2000);
  });

  test("stoppen haalt de timer uit de sessie en laat een regel achter", () => {
    const sessie = maak();
    const timer = timersVanSessie(sessie)[0]!;
    const gestart = startTimerSessie(sessie, timer.toolId, 1000);
    const gestopt = stopTimerSessie(gestart);
    expect(timerSessieVanSessie(gestopt)).toBeUndefined();
    expect(gestopt.log.at(-1)?.regel).toContain("gestopt");
    expect(timerSamenvatting(gestopt)).toBeUndefined();
  });

  test("de samenvatting noemt de naam, status en revisie", () => {
    const sessie = maak();
    const timer = timersVanSessie(sessie)[0]!;
    const samenvatting = timerSamenvatting(
      startTimerSessie(sessie, timer.toolId, 1000),
    );
    expect(samenvatting).toEqual({
      naam: "hoofdklok",
      status: "klaar",
      revisie: 0,
    });
  });

  test("starten zonder timer in het pakket verandert niets", () => {
    const sessie = maak();
    expect(startTimerSessie(sessie, "bestaat-niet", 1000)).toBe(sessie);
  });
});
