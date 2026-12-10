import { describe, expect, test } from "bun:test";
import { FORMAAT_TOOLS } from "../src/core/widm";
import { toolIcoon } from "../src/app/tool-iconen";

describe("tooliconen", () => {
  test("elk hulpmiddel heeft een eigen icoon met vormen", () => {
    for (const tool of FORMAAT_TOOLS) {
      const vormen = toolIcoon(tool.id);
      expect(vormen.length, tool.id).toBeGreaterThan(0);
    }
  });

  test("de vormen zijn geldige svg-vormen", () => {
    for (const tool of FORMAAT_TOOLS) {
      for (const vorm of toolIcoon(tool.id)) {
        if (vorm.soort === "pad") {
          expect(vorm.d.trim(), tool.id).not.toBe("");
          continue;
        }
        if (vorm.soort === "cirkel") {
          expect(Number.isFinite(vorm.cx), tool.id).toBe(true);
          expect(Number.isFinite(vorm.cy), tool.id).toBe(true);
          expect(vorm.r, tool.id).toBeGreaterThan(0);
          continue;
        }
        expect(Number.isFinite(vorm.breedte), tool.id).toBe(true);
        expect(Number.isFinite(vorm.hoogte), tool.id).toBe(true);
        expect(vorm.breedte, tool.id).toBeGreaterThan(0);
        expect(vorm.hoogte, tool.id).toBeGreaterThan(0);
      }
    }
  });

  test("een onbekend hulpmiddel krijgt het algemene icoon", () => {
    expect(toolIcoon("bestaat-niet")).toEqual(toolIcoon(""));
  });
});
