import { describe, expect, test } from "bun:test";
import { leesKlokInvoer } from "../src/tools/timer/logic";

describe("tijd zelf typen", () => {
  test("een los getal is minuten", () => {
    expect(leesKlokInvoer("20")).toBe(1200);
    expect(leesKlokInvoer("0")).toBe(0);
  });

  test("minuten en seconden", () => {
    expect(leesKlokInvoer("1:30")).toBe(90);
    expect(leesKlokInvoer("20:05")).toBe(1205);
  });

  test("uren, minuten en seconden", () => {
    expect(leesKlokInvoer("1:05:00")).toBe(3900);
    expect(leesKlokInvoer("2:00:30")).toBe(7230);
  });

  test("een onleesbare waarde geeft null", () => {
    expect(leesKlokInvoer("")).toBe(null);
    expect(leesKlokInvoer("abc")).toBe(null);
    expect(leesKlokInvoer("1:70")).toBe(null);
    expect(leesKlokInvoer("1:2:3:4")).toBe(null);
  });
});
