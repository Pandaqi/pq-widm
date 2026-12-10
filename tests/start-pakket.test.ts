import { describe, expect, test } from "bun:test";
import { parseWidm } from "../src/core/widm";
import { startTekst, voegToolToe } from "../src/core/pakketten/start";

describe("conceptpakket vanuit een hulpmiddel", () => {
  test("de tekst is geldig en bevat het gekozen hulpmiddel", () => {
    const { pakket, diagnoses } = parseWidm(startTekst("timer", "Timer"));
    expect(diagnoses.filter((item) => item.ernst === "fout")).toEqual([]);
    expect(pakket.opdrachten[0]?.tools[0]?.type).toBe("timer");
  });

  test("de tekst bevat vier spelers en een mol", () => {
    const { pakket } = parseWidm(startTekst("timer", "Timer"));
    expect(pakket.spelers).toHaveLength(4);
    expect(pakket.mol).toBe("Speler 1");
  });

  test("een tweede hulpmiddel komt in dezelfde opdracht", () => {
    const metTimer = startTekst("timer", "Timer");
    const metCode = voegToolToe(metTimer, "code", "Code");
    const { pakket, diagnoses } = parseWidm(metCode);
    expect(diagnoses.filter((item) => item.ernst === "fout")).toEqual([]);
    expect(pakket.opdrachten[0]?.tools.map((tool) => tool.type)).toEqual([
      "timer",
      "code",
    ]);
  });

  test("hetzelfde hulpmiddel komt niet twee keer in het concept", () => {
    const metTimer = startTekst("timer", "Timer");
    expect(voegToolToe(metTimer, "timer", "Timer")).toBe(metTimer);
  });
});
