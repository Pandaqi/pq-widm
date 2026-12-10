import { describe, expect, test } from "bun:test";
import {
  STANDAARD_INSTELLINGEN,
  leesSnelkoppelingen,
} from "../src/app/instellingen";

describe("standaardtaal", () => {
  test("een nieuwe installatie start in het Nederlands", () => {
    expect(STANDAARD_INSTELLINGEN.taal).toBe("nl");
  });
});

describe("uitleg", () => {
  test("uitleg opent niet automatisch", () => {
    expect(STANDAARD_INSTELLINGEN.uitlegOpen).toBe(false);
  });
});

describe("snelkoppelingen", () => {
  test("leest een lijst met geldige ids", () => {
    expect(leesSnelkoppelingen(["timer", "code"])).toEqual(["timer", "code"]);
  });

  test("laat onbekende waarden en dubbelen weg", () => {
    expect(
      leesSnelkoppelingen(["timer", "timer", 3, "", "Code!", "code"]),
    ).toEqual(["timer", "code"]);
  });

  test("bewaart hoogstens acht koppelingen", () => {
    const veel = Array.from({ length: 12 }, (_, index) => `tool-${index}`);
    expect(leesSnelkoppelingen(veel)).toHaveLength(8);
  });

  test("een kapotte waarde geeft een lege lijst", () => {
    expect(leesSnelkoppelingen("timer")).toEqual([]);
    expect(leesSnelkoppelingen(null)).toEqual([]);
  });
});
