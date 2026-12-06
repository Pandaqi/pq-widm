import { describe, expect, test } from "bun:test";
import { timerModule } from "../src/tools/timer";
import { duurNaarSeconden, secondenNaarKlok } from "../src/tools/timer/logic";
import { maakContext } from "./helpers";

describe("timer-logica", () => {
  test("leest seconden, minuten en uren", () => {
    expect(duurNaarSeconden("90s")).toBe(90);
    expect(duurNaarSeconden("5m")).toBe(300);
    expect(duurNaarSeconden("2u")).toBe(7200);
    expect(duurNaarSeconden("3")).toBe(180);
  });

  test("valt terug op vijf minuten bij ongeldige invoer", () => {
    expect(duurNaarSeconden("morgen")).toBe(300);
    expect(duurNaarSeconden(-1)).toBe(300);
    expect(duurNaarSeconden(null)).toBe(300);
  });

  test("maakt een leesbare klok", () => {
    expect(secondenNaarKlok(0)).toBe("00:00");
    expect(secondenNaarKlok(65)).toBe("01:05");
    expect(secondenNaarKlok(3665)).toBe("1:01:05");
    expect(secondenNaarKlok(-10)).toBe("00:00");
  });
});

describe("timer als ingebouwde tool", () => {
  test("volgt het ToolInstance-contract", () => {
    const timer = timerModule.create(maakContext(), { duur: "2m" });

    expect(timer.state()).toEqual({
      loopt: false,
      resterend: 120,
      duur: "2m",
    });
    expect(timer.summary()).toContain("02:00");

    timer.commands?.start?.();
    expect(timer.summary()).toContain("loopt");

    timer.commands?.stop?.();
    timer.commands?.reset?.();
    expect(timer.state()).toMatchObject({ loopt: false, resterend: 120 });
  });

  test("load() crasht niet op onvolledige state", () => {
    const timer = timerModule.create(maakContext(), {});
    timer.load({ resterend: "kapot", loopt: "ja" });
    expect(timer.state()).toMatchObject({
      loopt: false,
      resterend: 300,
    });
    timer.load(null);
    expect(timer.summary()).toContain("05:00");
  });
});
