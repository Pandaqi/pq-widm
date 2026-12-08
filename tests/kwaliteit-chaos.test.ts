import { describe, expect, test } from "bun:test";
import {
  pauzeerAndereActieve,
  type NieuweSessie,
} from "../src/core/sessie/cyclus";
import { maakSessie } from "../src/core/sessie/cyclus";
import {
  BerichtLimiet,
  MAX_BERICHT_BYTES,
  maakBericht,
  leesBericht,
} from "../src/core/verbinding";
import { beoordeelJoin, type LobbyDeelnemer } from "../src/core/verbinding/lobby";
import { parseWidm } from "../src/core/widm";
import {
  bedienTimer,
  restMs,
  tikTimer,
  timersUitPakket,
  totaleDuur,
  type TimerDefinitie,
  type TimerState,
} from "../src/core/timer";

function sessie(invoer: Partial<NieuweSessie> = {}) {
  return maakSessie({
    pakketNaam: "Chaos",
    pakketTekst: "# Chaos\nNaam => Chaos\n",
    spelers: ["Tiamo", "Noor"],
    nu: "2026-12-08T19:00:00.000Z",
    ...invoer,
  });
}

const TIMER_BLOK = `### Timer
Naam => chaosklok
Duur => 20m
Aftellen => Ja
Interactief => Stop
Alarm => Ja
Waarschuwing => 2m
Modus => Aftellen
`;

function timerDefinitie(): TimerDefinitie {
  const { pakket } = parseWidm(
    `# Pakket\nNaam => Chaos\n\n# Spelers\n## Tiamo\n\n# Opdrachten\n## De avond\n${TIMER_BLOK}`,
  );
  return timersUitPakket(pakket)[0]!;
}

function gestarteTimer(definitie: TimerDefinitie): TimerState {
  const klaar = {
    versie: 1 as const,
    status: "klaar" as const,
    verstrekenMs: 0,
    startOp: null,
    correctieMs: 0,
    beurt: 0,
    spelers: ["Tiamo"],
    bomDuurMs: null,
    winnaar: null,
    bod: null,
    alarmOp: null,
    vergrendeld: false,
    seed: 1,
    revisie: 0,
  };
  return bedienTimer(definitie, klaar, "start", 1_000);
}

describe("chaos: de klok", () => {
  test("een klok die terugspringt geeft geen negatieve of oneindige tijd", () => {
    const definitie = timerDefinitie();
    const state = gestarteTimer(definitie);
    const totaal = totaleDuur(definitie, state);

    const terug = restMs(definitie, state, 500);
    expect(terug).toBeGreaterThanOrEqual(0);
    expect(terug).toBeLessThanOrEqual(totaal);

    const ver = restMs(definitie, state, -86_400_000);
    expect(ver).toBeGreaterThanOrEqual(0);
    expect(ver).toBeLessThanOrEqual(totaal);
  });

  test("een klok die vooruit springt eindigt op nul", () => {
    const definitie = timerDefinitie();
    const state = gestarteTimer(definitie);
    expect(restMs(definitie, state, 1_000 + 20 * 60_000)).toBe(0);
    expect(tikTimer(definitie, state, 1_000 + 20 * 60_000).status).toBe(
      "afgelopen",
    );
  });

  test("een slapende tab en een sprong vooruit geven hetzelfde einde", () => {
    const definitie = timerDefinitie();
    const state = gestarteTimer(definitie);
    const slaap = tikTimer(definitie, state, 1_000 + 25 * 60_000);
    const sprong = tikTimer(definitie, state, 1_000 + 60 * 60_000);
    expect(slaap.status).toBe("afgelopen");
    expect(sprong.status).toBe("afgelopen");
    expect(slaap.alarmOp).toBe(1_000 + 25 * 60_000);
    expect(sprong.alarmOp).toBe(1_000 + 60 * 60_000);
  });
});

describe("chaos: twee hosts", () => {
  test("een tweede avond starten pauzeert de eerste", () => {
    const eerste = sessie({ id: "eerste" });
    const tweede = sessie({ id: "tweede" });
    const derde = sessie({ id: "derde" });

    const uitkomst = pauzeerAndereActieve(
      [eerste, tweede, derde],
      "tweede",
      "2026-12-08T20:00:00.000Z",
    );

    expect(uitkomst.find((item) => item.id === "eerste")?.status).toBe(
      "gepauzeerd",
    );
    expect(uitkomst.find((item) => item.id === "tweede")?.status).toBe("actief");
    expect(uitkomst.find((item) => item.id === "derde")?.status).toBe(
      "gepauzeerd",
    );
  });

  test("een afgeronde avond blijft afgerond", () => {
    const afgerond = { ...sessie({ id: "klaar" }), status: "afgerond" as const };
    const uitkomst = pauzeerAndereActieve(
      [afgerond, sessie({ id: "nieuw" })],
      "nieuw",
      "2026-12-08T20:00:00.000Z",
    );
    expect(uitkomst.find((item) => item.id === "klaar")?.status).toBe(
      "afgerond",
    );
  });
});

describe("chaos: veel deelnemers en kapotte berichten", () => {
  test("twintig spelers kunnen tegelijk in de wachtrij staan", () => {
    const namen = Array.from({ length: 20 }, (_, index) => `Speler ${index + 1}`);
    const avond = sessie({ spelers: namen });
    const bestaand: LobbyDeelnemer[] = [];

    for (const [index, naam] of namen.entries()) {
      const besluit = beoordeelJoin(
        {
          apparaat: `apparaat-${index}`,
          peerId: `peer-${index}`,
          rol: "speler",
          naam,
          transport: "trystero",
          tijd: index,
        },
        avond,
        bestaand,
      );
      expect(besluit.status).toBe("wacht");
      bestaand.push({
        apparaat: `apparaat-${index}`,
        peerId: `peer-${index}`,
        rol: "speler",
        naam,
        transport: "trystero",
        tijd: index,
        status: "wacht",
      });
    }

    expect(bestaand).toHaveLength(20);
  });

  test("een onbekend bericht wordt genegeerd", () => {
    expect(leesBericht({ soort: "onbekend" })).toBeNull();
    expect(leesBericht("kapot")).toBeNull();
    expect(leesBericht(null)).toBeNull();
  });

  test("een te groot bericht wordt niet verstuurd en niet gelezen", () => {
    const teGroot = maakBericht({
      kamer: "4F7K2M",
      van: "host",
      soort: "stand",
      data: "x".repeat(MAX_BERICHT_BYTES),
    });
    expect(teGroot).toBeNull();

    expect(
      leesBericht({
        v: 1,
        kamer: "4F7K2M",
        van: "host",
        soort: "stand",
        id: "b-1",
        tijd: 1,
        data: "x".repeat(MAX_BERICHT_BYTES),
      }),
    ).toBeNull();
  });

  test("een te snelle reeks berichten wordt afgeremd", () => {
    const limiet = new BerichtLimiet(5, 1_000, () => 0);
    for (let index = 0; index < 5; index += 1) {
      expect(limiet.mag()).toBe(true);
    }
    expect(limiet.mag()).toBe(false);
    expect(limiet.mag(1_001)).toBe(true);
  });

  test("een lege zender wordt bij ontvangst geweigerd", () => {
    expect(
      maakBericht({
        kamer: "4F7K2M",
        van: "",
        soort: "stand",
        data: {},
      }),
    ).not.toBeNull();
    // De envelop wordt pas bij ontvangst volledig gecontroleerd.
    expect(
      leesBericht({
        v: 1,
        kamer: "4F7K2M",
        van: "",
        soort: "stand",
        id: "b-1",
        tijd: 1,
      }),
    ).toBeNull();
  });
});
