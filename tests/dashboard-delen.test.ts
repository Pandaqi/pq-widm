import { describe, expect, test } from "bun:test";
import {
  DASHBOARD_DELEN,
  STANDAARD_DASHBOARD_DELEN,
  leesDashboardDelen,
  wisselDashboardDeel,
} from "../src/app/dashboard-delen";

describe("dashboardonderdelen", () => {
  test("zonder bewaarde keuze staat alleen het belangrijkste aan", () => {
    const delen = leesDashboardDelen(null);
    expect([...delen].sort()).toEqual([...STANDAARD_DASHBOARD_DELEN].sort());
    expect(delen.has("timer")).toBe(false);
    expect(delen.has("penningmeester")).toBe(false);
    expect(delen.has("afvallers")).toBe(false);
    expect(delen.has("nu")).toBe(true);
    expect(delen.has("opdrachten")).toBe(true);
    expect(delen.has("acties")).toBe(true);
  });

  test("leest een bewaarde keuze en slaat onbekende namen over", () => {
    const delen = leesDashboardDelen(
      JSON.stringify(["timer", "pot", "onbekend", 42]),
    );
    expect([...delen]).toEqual(["timer", "pot"]);
    expect(leesDashboardDelen("geen json").has("nu")).toBe(true);
  });

  test("een lege keuze blijft leeg in plaats van terug naar de standaard", () => {
    expect(leesDashboardDelen("[]").size).toBe(0);
  });

  test("zet een onderdeel aan en weer uit", () => {
    const aan = wisselDashboardDeel(new Set(["pot"]), "timer", true);
    expect(aan.has("timer")).toBe(true);
    expect(aan.has("pot")).toBe(true);
    const uit = wisselDashboardDeel(aan, "pot", false);
    expect(uit.has("pot")).toBe(false);
    expect(uit.has("timer")).toBe(true);
    expect(aan.has("pot")).toBe(true);
  });

  test("elk onderdeel heeft een eigen naam", () => {
    expect(new Set(DASHBOARD_DELEN).size).toBe(DASHBOARD_DELEN.length);
  });
});
