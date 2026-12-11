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

describe("moderatie", () => {
  test("dempen stopt de speler en meldt het", () => {
    const def = definitie();
    let state = staat();
    state = dempPortofoonLid(def, state, "Tiamo", true, 1000);
    expect(state.leden.Tiamo?.gedempt).toBe(true);
    expect(portofoonProjectie(def, state, "Tiamo").jij?.gedempt).toBe(true);
    const na = stuurPortofoonBericht(def, state, "Tiamo", "hoi", 2000);
    expect(na.uitslag).toBe("gedempt");
    expect(na.state).toBe(state);
    expect(
      state.berichten.some((bericht) => bericht.tekst.includes("gedempt")),
    ).toBe(true);
  });

  test("dempen is omkeerbaar", () => {
    const def = definitie();
    let state = dempPortofoonLid(definitie(), staat(), "Tiamo", true, 1000);
    state = dempPortofoonLid(def, state, "Tiamo", false, 2000);
    expect(state.leden.Tiamo?.gedempt).toBe(false);
    expect(stuurPortofoonBericht(def, state, "Tiamo", "hoi", 3000).uitslag).toBe(
      "ok",
    );
  });

  test("een speler verwijderen haalt hem uit de leden", () => {
    const def = definitie();
    let state = staat();
    state = verwijderPortofoonLid(def, state, "Noor", 1000);
    expect(state.leden.Noor).toBeUndefined();
    expect(stuurPortofoonBericht(def, state, "Noor", "hoi", 2000).uitslag).toBe(
      "onbekend",
    );
  });

  test("een terugkerende speler houdt kleur en symbool", () => {
    const def = definitie();
    let state = staat({}, ["Tiamo", "Noor"]);
    const voor = portofoonProjectie(def, state, "Noor").jij;
    state = verwijderPortofoonLid(def, state, "Noor", 1000);
    state = voegPortofoonLidToe(state, "Noor", 2000);
    const na = portofoonProjectie(def, state, "Noor").jij;
    expect(na?.kleur).toBe(voor?.kleur);
    expect(na?.symbool).toBe(voor?.symbool);
  });

  test("wissen leegt het kanaal en sluiten stopt nieuwe berichten", () => {
    const def = definitie();
    let state = staat();
    state = stuurPortofoonBericht(def, state, "Tiamo", "hoi", 1000).state;
    const gewist = wisPortofoon(def, state, 2000);
    expect(gewist.berichten).toEqual([]);
    expect(gewist.gewistOp).toBe(2000);

    const dicht = sluitPortofoon(def, gewist, 3000);
    expect(dicht.status).toBe("gesloten");
    expect(portofoonProjectie(def, dicht, "Tiamo").status).toBe("gesloten");
    const na = stuurPortofoonBericht(def, dicht, "Tiamo", "hoi", 4000);
    expect(na.uitslag).toBe("gesloten");
  });
});
