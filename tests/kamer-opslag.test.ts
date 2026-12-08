import { describe, expect, test } from "bun:test";
import { apparaatId } from "../src/app/kamer-opslag";

describe("het apparaat-id", () => {
  test("blijft gelijk als de tabbladopslag geblokkeerd is", () => {
    const eerste = apparaatId();
    const tweede = apparaatId();
    expect(eerste).toBe(tweede);
    expect(eerste.startsWith("tijdelijk-")).toBe(true);
  });
});
