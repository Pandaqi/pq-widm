import { describe, expect, test } from "bun:test";
import {
  bepaalModus,
  isModus,
  modusVanSessie,
  verlaatModus,
  MODI,
} from "../src/core/modus";

describe("bepaalModus", () => {
  test("zonder pakket en zonder sessie ben je in start", () => {
    expect(bepaalModus()).toBe("start");
    expect(bepaalModus({ heeftPakket: false })).toBe("start");
  });

  test("een geladen pakket zonder sessie is editen", () => {
    expect(bepaalModus({ heeftPakket: true })).toBe("editen");
  });

  test("elke speelstatus hoort bij spelen", () => {
    for (const status of ["nieuw", "lobby", "actief", "gepauzeerd"] as const) {
      expect(bepaalModus({ sessieStatus: status })).toBe("spelen");
    }
  });

  test("een afgeronde sessie is afterparty", () => {
    expect(bepaalModus({ sessieStatus: "afgerond" })).toBe("afterparty");
  });

  test("een gearchiveerde sessie telt niet meer als actief", () => {
    expect(bepaalModus({ sessieStatus: "gearchiveerd" })).toBe("start");
    expect(
      bepaalModus({ sessieStatus: "gearchiveerd", heeftPakket: true }),
    ).toBe("editen");
  });

  test("de sessie gaat voor het pakket", () => {
    expect(
      bepaalModus({ sessieStatus: "actief", heeftPakket: true }),
    ).toBe("spelen");
  });
});

describe("modusVanSessie", () => {
  test("geeft null zonder sessie", () => {
    expect(modusVanSessie(null)).toBeNull();
    expect(modusVanSessie(undefined)).toBeNull();
  });

  test("deelt de statussen bij de juiste modus", () => {
    expect(modusVanSessie("actief")).toBe("spelen");
    expect(modusVanSessie("gepauzeerd")).toBe("spelen");
    expect(modusVanSessie("afgerond")).toBe("afterparty");
  });
});

describe("verlaatModus", () => {
  test("weet per modus wat er moet gebeuren", () => {
    expect(verlaatModus("start")).toBe("niets");
    expect(verlaatModus("editen")).toBe("stop-editen");
    expect(verlaatModus("spelen")).toBe("pauzeer");
    expect(verlaatModus("afterparty")).toBe("archiveer");
  });
});

describe("moduslijst", () => {
  test("bevat alle vier de modi en herkent alleen die", () => {
    expect(MODI).toEqual(["start", "editen", "spelen", "afterparty"]);
    expect(isModus("spelen")).toBe(true);
    expect(isModus("pauze")).toBe(false);
    expect(isModus(null)).toBe(false);
  });
});
