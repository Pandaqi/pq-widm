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

describe("anonimiteit", () => {
  test("andere spelers zien geen naam, maar wel kleur en symbool", () => {
    const def = definitie({ anoniem: true });
    let state = staat({}, ["Tiamo", "Noor"]);
    state = stuurPortofoonBericht(def, state, "Tiamo", "Hallo", 1000).state;
    const voorNoor = portofoonProjectie(def, state, "Noor");
    expect(voorNoor.anoniem).toBe(true);
    expect(voorNoor.berichten[0]?.van).toBeNull();
    expect(voorNoor.berichten[0]?.eigen).toBe(false);
    expect(voorNoor.berichten[0]?.kleur).toBe(PORTOFOON_KLEUREN[0]!);
    expect(voorNoor.berichten[0]?.symbool).toBe(PORTOFOON_SYMBOLEN[0]!);
    expect(voorNoor.berichten[0]?.tekst).toBe("Hallo");
  });

  test("de afzender ziet zijn eigen naam, de host ziet alles", () => {
    const def = definitie({ anoniem: true });
    let state = staat({}, ["Tiamo", "Noor"]);
    state = stuurPortofoonBericht(def, state, "Tiamo", "Hallo", 1000).state;
    const eigen = portofoonProjectie(def, state, "Tiamo");
    expect(eigen.berichten[0]?.eigen).toBe(true);
    expect(eigen.berichten[0]?.van).toBe("Tiamo");

    const host = portofoonProjectie(def, state, "Tiamo", { host: true });
    expect(host.berichten[0]?.van).toBe("Tiamo");
    expect(host.jij).toBeNull();
  });

  test("een systeembericht verklapt geen naam in anonieme modus", () => {
    const def = definitie({ anoniem: true });
    let state = staat({}, ["Tiamo", "Noor"]);
    state = zetPortofoonDemping(def, state, "Tiamo", true, 1000);
    const systeem = state.berichten.find((bericht) => bericht.soort === "systeem");
    expect(systeem?.tekst).not.toContain("Tiamo");
    expect(portofoonProjectie(def, state, "Noor").berichten.at(-1)?.van).toBeNull();
  });
});
