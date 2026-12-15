import { describe, expect, test } from "bun:test";
import {
  PANEEL_DELEN,
  STANDAARD_PANEEL_DELEN,
  leesPaneelDelen,
  wisselPaneelDeel,
  type PaneelDeel,
} from "../src/app/paneel-delen";

describe("paneelkeuze", () => {
  test("standaard staan alleen de lobby en de deelnemers aan", () => {
    expect([...STANDAARD_PANEEL_DELEN].sort()).toEqual([
      "deelnemers",
      "lobby",
    ]);
    expect(STANDAARD_PANEEL_DELEN).not.toContain("timer");
    expect(STANDAARD_PANEEL_DELEN).not.toContain("fallback");
  });

  test("leest een bewaarde keuze en gooit onbekende namen weg", () => {
    const gelezen = leesPaneelDelen(
      JSON.stringify(["timer", "code", "onbekend", 42]),
    );
    expect([...gelezen]).toEqual(["timer", "code"] as PaneelDeel[]);
  });

  test("kapotte of ontbrekende data geeft de standaard", () => {
    expect([...leesPaneelDelen(null)]).toEqual([...STANDAARD_PANEEL_DELEN]);
    expect([...leesPaneelDelen("{kapot")]).toEqual([
      ...STANDAARD_PANEEL_DELEN,
    ]);
    expect([...leesPaneelDelen(JSON.stringify({ timer: true }))]).toEqual([
      ...STANDAARD_PANEEL_DELEN,
    ]);
  });

  test("zet één paneel aan of uit zonder de rest te raken", () => {
    const begin = new Set<PaneelDeel>(["timer", "code"]);
    expect([...wisselPaneelDeel(begin, "code", false)]).toEqual(["timer"]);
    expect([...wisselPaneelDeel(begin, "mol", true)].sort()).toEqual([
      "code",
      "mol",
      "timer",
    ]);
    expect([...begin].sort()).toEqual(["code", "timer"]);
  });
});
