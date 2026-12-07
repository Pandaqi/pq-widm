import { describe, expect, test } from "bun:test";
import {
  BerichtLimiet,
  KAMER_ALFABET,
  MAX_BERICHT_BYTES,
  bytesVan,
  isKamerId,
  leesBericht,
  maakBericht,
  maakKamerId,
  normaliseerKamerId,
} from "../src/core/verbinding";

describe("kamercodes", () => {
  test("maakt zes tekens uit het veilige alfabet", () => {
    const id = maakKamerId(new Uint8Array([0, 1, 2, 3, 4, 5]));
    expect(id).toHaveLength(6);
    expect([...id].every((teken) => KAMER_ALFABET.includes(teken))).toBe(true);
    expect(id).toBe("234567");
    expect(maakKamerId()).toMatch(/^[2-9A-HJ-NP-Z]{6}$/);
  });

  test("normaliseert invoer maar accepteert geen verkeerde code", () => {
    expect(normaliseerKamerId(" ab-c 12 ")).toBe("ABC12");
    expect(isKamerId("4F7K2M")).toBe(true);
    expect(isKamerId("4f7k2m")).toBe(false);
    expect(isKamerId("0O1I23")).toBe(false);
    expect(isKamerId("ABC12")).toBe(false);
  });
});

describe("berichten", () => {
  test("bouwt en leest een geldige envelop", () => {
    const bericht = maakBericht({
      kamer: "4F7K2M",
      van: "peer-1",
      soort: "hallo",
      data: { naam: "Tiamo" },
      tijd: 1000,
      id: "bericht-1",
    });
    expect(bericht).not.toBeNull();
    expect(leesBericht(bericht)).toEqual(bericht);
    expect(bericht?.v).toBe(1);
  });

  test("weigert onbekende soorten, versies en kapotte velden", () => {
    const basis = {
      v: 1,
      kamer: "4F7K2M",
      van: "peer-1",
      soort: "hallo",
      id: "bericht-1",
      tijd: 1000,
      data: {},
    };
    expect(leesBericht({ ...basis, soort: "iets" })).toBeNull();
    expect(leesBericht({ ...basis, v: 2 })).toBeNull();
    expect(leesBericht({ ...basis, kamer: "FOUT" })).toBeNull();
    expect(leesBericht({ ...basis, van: "" })).toBeNull();
    expect(leesBericht({ ...basis, tijd: "nu" })).toBeNull();
    expect(leesBericht(null)).toBeNull();
    expect(leesBericht([])).toBeNull();
  });

  test("weigert berichten boven 64 kB", () => {
    const groot = "x".repeat(MAX_BERICHT_BYTES);
    expect(bytesVan({ data: groot })).toBeGreaterThan(MAX_BERICHT_BYTES);
    expect(
      maakBericht({
        kamer: "4F7K2M",
        van: "peer-1",
        soort: "stand",
        data: { groot },
      }),
    ).toBeNull();
    expect(
      leesBericht({
        v: 1,
        kamer: "4F7K2M",
        van: "peer-1",
        soort: "stand",
        id: "te-groot",
        tijd: 1000,
        data: { groot },
      }),
    ).toBeNull();
  });
});

describe("berichtlimiet", () => {
  test("laat tien berichten per seconde door en weigert de elfde", () => {
    let nu = 0;
    const limiet = new BerichtLimiet(10, 1000, () => nu);
    for (let index = 0; index < 10; index += 1) {
      expect(limiet.mag()).toBe(true);
    }
    expect(limiet.mag()).toBe(false);
    nu = 1000;
    expect(limiet.mag()).toBe(true);
  });
});
