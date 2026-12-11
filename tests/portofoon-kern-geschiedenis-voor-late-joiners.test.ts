import { describe, expect, test } from "bun:test";
import { parseWidm } from "../src/core/widm";
import {
  PORTOFOON_KLEUREN,
  PORTOFOON_SYMBOLEN,
  dempPortofoonLid,
  markeerPortofoonGezien,
  isPortofoonState,
  maakPortofoonState,
  portofoonDefinitieVanWaarden,
  portofoonProjectie,
  portofoonTranscript,
  portofoonsUitPakket,
  sluitPortofoon,
  stuurPortofoonBericht,
  verwijderEigenBericht,
  verwijderPortofoonLid,
  voegPortofoonLidToe,
  wisPortofoon,
  zetPortofoonDemping,
  zetPortofoonKanalen,
  type PortofoonDefinitie,
} from "../src/core/portofoon";

function definitie(
  waarden: Record<string, unknown> = {},
): PortofoonDefinitie {
  return portofoonDefinitieVanWaarden(waarden, {
    toolId: "portofoon",
    toolNaam: "Portofoon",
    naam: "Veld",
  });
}

function staat(
  waarden: Record<string, unknown> = {},
  leden = ["Tiamo", "Noor"],
  nu = 0,
) {
  return maakPortofoonState(definitie(waarden), leden, nu);
}

describe("geschiedenis voor late joiners", () => {
  test("een late joiner krijgt maximaal Geschiedenis oudere berichten", () => {
    const def = definitie({ geschiedenis: 2 });
    let state = staat({}, ["Tiamo", "Noor"], 0);
    for (const [index, tijd] of [100, 200, 300, 400].entries()) {
      state = stuurPortofoonBericht(
        def,
        state,
        index % 2 === 0 ? "Tiamo" : "Noor",
        `bericht ${index}`,
        tijd,
      ).state;
    }
    state = voegPortofoonLidToe(state, "Bram", 350);
    const beeld = portofoonProjectie(def, state, "Bram");
    const ouder = beeld.berichten.filter((bericht) => bericht.eerder);
    expect(ouder.length).toBe(2);
    expect(ouder.map((bericht) => bericht.tekst)).toEqual([
      "bericht 1",
      "bericht 2",
    ]);
    expect(beeld.berichten.some((bericht) => bericht.tekst === "bericht 3")).toBe(true);
    expect(beeld.berichten.at(-1)?.eerder).toBe(false);
  });

  test("Geschiedenis 0 geeft een late joiner alleen nieuwe berichten", () => {
    const def = definitie({ geschiedenis: 0 });
    let state = staat({}, ["Tiamo", "Noor"], 0);
    state = stuurPortofoonBericht(def, state, "Tiamo", "oud", 100).state;
    state = voegPortofoonLidToe(state, "Bram", 200);
    expect(portofoonProjectie(def, state, "Bram").berichten.length).toBe(0);
    state = stuurPortofoonBericht(def, state, "Tiamo", "nieuw", 300).state;
    expect(portofoonProjectie(def, state, "Bram").berichten.length).toBe(1);
  });

  test("de projectie naar een speler is begrensd", () => {
    const def = definitie({ snelheid: 1000 });
    let state = staat({}, ["Tiamo", "Noor"]);
    for (let index = 0; index < 60; index += 1) {
      state = stuurPortofoonBericht(
        def,
        state,
        "Tiamo",
        `bericht ${index}`,
        index + 1,
      ).state;
    }
    const beeld = portofoonProjectie(def, state, "Noor");
    expect(beeld.berichten.length).toBe(40);
    expect(beeld.berichten.at(-1)?.tekst).toBe("bericht 59");
    expect(portofoonProjectie(def, state, "Tiamo", { host: true }).berichten.length).toBe(60);
  });

  test("het geheugen bewaart maximaal 200 berichten", () => {
    const def = definitie({ snelheid: 1000 });
    let state = staat({}, ["Tiamo", "Noor"]);
    for (let index = 0; index < 210; index += 1) {
      state = stuurPortofoonBericht(
        def,
        state,
        "Tiamo",
        `m${index}`,
        index + 1,
      ).state;
    }
    expect(state.berichten.length).toBe(200);
    expect(state.berichten[0]?.tekst).toBe("m10");
  });
});
