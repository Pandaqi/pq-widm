import { describe, expect, test } from "bun:test";
import {
  MAX_DEEL_BYTES,
  codeerDeel,
  decodeerDeel,
} from "../src/core/widm/delen";

describe("deellink", () => {
  test("codeert en decodeert UTF-8 zonder URL-tekens", () => {
    const tekst = "# Pakket\nNaam => Café 🎭\n";
    const deel = codeerDeel(tekst);

    expect(deel).toBeTruthy();
    expect(deel).not.toContain("+");
    expect(deel).not.toContain("/");
    expect(deel).not.toContain("=");
    expect(decodeerDeel(deel ?? "")).toBe(tekst);
  });

  test("te grote tekst geeft null", () => {
    expect(codeerDeel("a".repeat(MAX_DEEL_BYTES + 1))).toBeNull();
  });

  test("een ongeldige link geeft null", () => {
    expect(decodeerDeel("!!!")).toBeNull();
    expect(decodeerDeel("")).toBeNull();
  });
});