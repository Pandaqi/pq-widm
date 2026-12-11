import { describe, expect, test } from "bun:test";
import type { WidmSessieBestand } from "../src/core/formaten/sessie";
import {
  isSpeelVoortgang,
  leesSpeelVoortgang,
  maakSpeelVoortgang,
  metSpeelVoortgang,
  startVoortgang,
  stopVoortgang,
} from "../src/core/voortgang";

function sessie(extra: Record<string, unknown> = {}): WidmSessieBestand {
  return {
    formaat: "widm-sessie",
    versie: 1,
    id: "sessie-1",
    naam: "Testavond",
    status: "actief",
    aangemaakt: "2026-12-11T20:00:00.000Z",
    bijgewerkt: "2026-12-11T20:00:00.000Z",
    appVersie: "0.1.0",
    pakket: { naam: "Test", tekst: "", thema: "basis" },
    spelers: [{ naam: "Tiamo" }],
    thema: "basis",
    pot: 0,
    resultaten: [],
    log: [],
    extra,
  };
}

describe("speelvoortgang", () => {
  test("begint leeg", () => {
    const voortgang = maakSpeelVoortgang();

    expect(voortgang).toEqual({
      versie: 1,
      actief: null,
      statussen: {},
    });
  });

  test("start een opdracht en houdt de tijd bij", () => {
    const gestart = startVoortgang(maakSpeelVoortgang(), "opening", 1000);

    expect(gestart.actief).toBe("opening");
    expect(gestart.statussen.opening).toEqual({
      status: "bezig",
      gestartOp: 1000,
      gestoptOp: null,
    });
  });

  test("start van een tweede opdracht sluit de eerste af", () => {
    const eerste = startVoortgang(maakSpeelVoortgang(), "opening", 1000);
    const tweede = startVoortgang(eerste, "test", 2000);

    expect(tweede.actief).toBe("test");
    expect(tweede.statussen.opening).toEqual({
      status: "klaar",
      gestartOp: 1000,
      gestoptOp: 2000,
    });
    expect(tweede.statussen.test).toEqual({
      status: "bezig",
      gestartOp: 2000,
      gestoptOp: null,
    });
    // De oude stand blijft onaangeroerd.
    expect(eerste.statussen.opening?.status).toBe("bezig");
    expect(eerste.actief).toBe("opening");
  });

  test("stoppen zet de opdracht klaar en maakt niemand actief", () => {
    const gestart = startVoortgang(maakSpeelVoortgang(), "opening", 1000);
    const gestopt = stopVoortgang(gestart, "opening", 1500);

    expect(gestopt.actief).toBeNull();
    expect(gestopt.statussen.opening).toEqual({
      status: "klaar",
      gestartOp: 1000,
      gestoptOp: 1500,
    });
  });

  test("tweemaal stoppen verandert niets", () => {
    const gestart = startVoortgang(maakSpeelVoortgang(), "opening", 1000);
    const gestopt = stopVoortgang(gestart, "opening", 1500);
    const nogmaals = stopVoortgang(gestopt, "opening", 2000);

    expect(nogmaals).toBe(gestopt);
  });

  test("dezelfde opdracht opnieuw starten verandert niets", () => {
    const gestart = startVoortgang(maakSpeelVoortgang(), "opening", 1000);

    expect(startVoortgang(gestart, "opening", 2000)).toBe(gestart);
  });

  test("herkent alleen een geldige stand", () => {
    expect(isSpeelVoortgang(maakSpeelVoortgang())).toBe(true);
    expect(isSpeelVoortgang(null)).toBe(false);
    expect(isSpeelVoortgang({ versie: 1, actief: 2, statussen: {} })).toBe(
      false,
    );
    expect(
      isSpeelVoortgang({
        versie: 1,
        actief: null,
        statussen: { opening: { status: "bezig" } },
      }),
    ).toBe(false);
  });

  test("leest de stand uit de sessie en niets anders", () => {
    const voortgang = startVoortgang(maakSpeelVoortgang(), "opening", 1000);

    expect(leesSpeelVoortgang(sessie({ voortgang }))).toEqual(voortgang);
    expect(leesSpeelVoortgang(sessie())).toBeNull();
    expect(leesSpeelVoortgang(null)).toBeNull();
    expect(leesSpeelVoortgang(sessie({ voortgang: { versie: 9 } }))).toBeNull();
  });

  test("schrijft de voortgang in de sessie met een nieuwe tijd", () => {
    const basis = sessie();
    const voortgang = startVoortgang(maakSpeelVoortgang(), "opening", 1000);
    const bijgewerkt = metSpeelVoortgang(
      basis,
      voortgang,
      "2026-12-11T21:00:00.000Z",
    );

    expect(leesSpeelVoortgang(bijgewerkt)).toEqual(voortgang);
    expect(bijgewerkt.bijgewerkt).toBe("2026-12-11T21:00:00.000Z");
    expect(basis.extra.voortgang).toBeUndefined();
  });
});
