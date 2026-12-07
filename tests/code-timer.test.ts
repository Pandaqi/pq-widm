import { describe, expect, test } from "bun:test";
import { maakSessie } from "../src/core/sessie/cyclus";
import {
  codeAntwoordSessie,
  codesVanSessie,
  startCodeSessie,
} from "../src/app/code-sessie";
import { stopTimerNaCode } from "../src/app/code-timer";
import {
  startTimerSessieDirect,
  timersVanSessie,
  timerSessieVanSessie,
} from "../src/app/timer-sessie";

const PAKKET = `# Pakket
Naam => Codeavond
Thema => basis

# Spelers
## Tiamo
## Noor

# Mol
## Noor

# Opdrachten
## De avond
### Timer
Naam => hoofdklok
Duur => 2m
Geluid => Nee
Start => Handmatig

### Code
Naam => De kluis
Volgorde => hek
Mastercode => 0000
Geluid => Nee
Afsluiten => Handmatig

#### Slot: hek
Kop => Het hek
Type => Getal
Code => 4711
StopTimer => hoofdklok
`;

function maak(tekst = PAKKET) {
  return maakSessie({
    id: "sessie-code-timer",
    naam: "Codeavond",
    pakketNaam: "Codeavond",
    pakketTekst: tekst,
    spelers: ["Tiamo", "Noor"],
    thema: "basis",
    kamer: "4F7K2M",
    nu: "2026-12-07T19:00:00.000Z",
  });
}

function lopend(tekst = PAKKET) {
  const sessie = maak(tekst);
  const timer = timersVanSessie(sessie)[0]!;
  const code = codesVanSessie(sessie)[0]!;
  const metTimer = startTimerSessieDirect(sessie, timer.toolId, 1000);
  return startCodeSessie(metTimer, code.toolId, 1000);
}

describe("een code en de timer", () => {
  test("een goed antwoord stopt de timer met de naam uit StopTimer", () => {
    const voor = lopend();
    expect(timerSessieVanSessie(voor)?.state.status).toBe("loopt");

    const na = codeAntwoordSessie(voor, "Tiamo", ["4711"], 2000);
    const gestopt = stopTimerNaCode(na, 2500);

    expect(timerSessieVanSessie(gestopt)?.state.status).toBe("afgelopen");
  });

  test("een verkeerd antwoord laat de timer lopen", () => {
    const voor = lopend();
    const na = codeAntwoordSessie(voor, "Tiamo", ["0000"], 2000);
    const gestopt = stopTimerNaCode(na, 2500);

    expect(timerSessieVanSessie(gestopt)?.state.status).toBe("loopt");
  });

  test("een andere naam in StopTimer raakt de timer niet", () => {
    const voor = lopend(PAKKET.replace("StopTimer => hoofdklok", "StopTimer => andereklok"));
    const na = codeAntwoordSessie(voor, "Tiamo", ["4711"], 2000);
    const gestopt = stopTimerNaCode(na, 2500);

    expect(timerSessieVanSessie(gestopt)?.state.status).toBe("loopt");
  });

  test("zonder code verandert er niets", () => {
    const sessie = maak();
    const timer = timersVanSessie(sessie)[0]!;
    const metTimer = startTimerSessieDirect(sessie, timer.toolId, 1000);

    expect(stopTimerNaCode(metTimer, 2000)).toBe(metTimer);
  });
});
