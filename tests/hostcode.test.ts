import { describe, expect, test } from "bun:test";
import { M21_TOOL_IDS } from "../src/core/m21";
import { geldigeHostcode } from "../src/app/hostcode";

describe("de hostcode", () => {
  test("accepteert precies vier cijfers", () => {
    expect(geldigeHostcode("1234")).toBe(true);
    expect(geldigeHostcode("0000")).toBe(true);
    expect(geldigeHostcode("123")).toBe(false);
    expect(geldigeHostcode("12345")).toBe(false);
    expect(geldigeHostcode("12a4")).toBe(false);
    expect(geldigeHostcode("")).toBe(false);
  });

  test("de M21-lijst heeft zeven unieke tools", () => {
    expect(M21_TOOL_IDS).toHaveLength(7);
    expect(new Set(M21_TOOL_IDS).size).toBe(7);
    expect(M21_TOOL_IDS).toContain("molboekje");
    expect(M21_TOOL_IDS).toContain("knop");
  });
});
