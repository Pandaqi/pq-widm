import { describe, expect, test } from "bun:test";
import { isRolhoudToets } from "../src/app/rolhoud";

describe("rolhoudtoetsen", () => {
  test("Enter en spatie tonen de rol zolang je ze vasthoudt", () => {
    expect(isRolhoudToets({ key: "Enter" })).toBe(true);
    expect(isRolhoudToets({ key: " " })).toBe(true);
  });

  test("andere toetsen veranderen niets", () => {
    expect(isRolhoudToets({ key: "Escape" })).toBe(false);
    expect(isRolhoudToets({ key: "a" })).toBe(false);
    expect(isRolhoudToets({ key: "Tab" })).toBe(false);
  });
});
