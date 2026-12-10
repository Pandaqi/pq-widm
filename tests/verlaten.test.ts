import { describe, expect, test } from "bun:test";
import { moetWaarschuwen } from "../src/app/verlaten";

describe("waarschuwen voor verlaten", () => {
  test("waarschuwt tijdens een lopende sessie", () => {
    expect(
      moetWaarschuwen({ sessieStatus: "actief", conceptOpen: false }),
    ).toBe(true);
  });

  test("waarschuwt tijdens een pauze", () => {
    expect(
      moetWaarschuwen({ sessieStatus: "gepauzeerd", conceptOpen: false }),
    ).toBe(true);
  });

  test("waarschuwt bij een open concept", () => {
    expect(
      moetWaarschuwen({ sessieStatus: null, conceptOpen: true }),
    ).toBe(true);
  });

  test("waarschuwt niet zonder sessie of concept", () => {
    expect(
      moetWaarschuwen({ sessieStatus: null, conceptOpen: false }),
    ).toBe(false);
    expect(
      moetWaarschuwen({ sessieStatus: "afgerond", conceptOpen: false }),
    ).toBe(false);
    expect(
      moetWaarschuwen({ sessieStatus: "gearchiveerd", conceptOpen: false }),
    ).toBe(false);
  });
});
