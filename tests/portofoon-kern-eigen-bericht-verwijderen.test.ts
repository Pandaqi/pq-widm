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

describe("eigen bericht verwijderen", () => {
  test("het laatste eigen bericht mag binnen een minuut weg", () => {
    const def = definitie();
    let state = staat();
    state = stuurPortofoonBericht(def, state, "Tiamo", "foutje", 1000).state;
    const na = verwijderEigenBericht(def, state, "Tiamo", state.berichten[0]!.id, 2000);
    expect(na.uitslag).toBe("ok");
    expect(na.state.berichten.length).toBe(0);
  });

  test("ouder dan een minuut of niet van jou wordt geweigerd", () => {
    const def = definitie();
    let state = staat();
    state = stuurPortofoonBericht(def, state, "Tiamo", "foutje", 1000).state;
    const id = state.berichten[0]!.id;
    expect(verwijderEigenBericht(def, state, "Noor", id, 2000).uitslag).toBe(
      "nietJouw",
    );
    expect(verwijderEigenBericht(def, state, "Tiamo", id, 62001).uitslag).toBe(
      "teLaat",
    );
  });

  test("alleen het laatste eigen bericht mag weg", () => {
    const def = definitie();
    let state = staat();
    state = stuurPortofoonBericht(def, state, "Tiamo", "een", 1000).state;
    const eerste = state.berichten[0]!.id;
    state = stuurPortofoonBericht(def, state, "Tiamo", "twee", 2000).state;
    expect(verwijderEigenBericht(def, state, "Tiamo", eerste, 3000).uitslag).toBe(
      "nietLaatste",
    );
  });
});
