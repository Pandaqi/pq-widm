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

describe("transcript", () => {
  test("het transcript is een schoon verslag met de berichten", () => {
    const def = definitie({ anoniem: true, kanaal: "Kanaal Noord" });
    let state = staat({}, ["Tiamo", "Noor"]);
    state = stuurPortofoonBericht(def, state, "Tiamo", "Hallo allemaal", 1000).state;
    const tekst = portofoonTranscript(def, state);
    expect(tekst.toLowerCase()).not.toContain("let op");
    expect(tekst).toContain("Tiamo");
    expect(tekst).toContain("Hallo allemaal");
    expect(tekst).toContain("Kanaal Noord");
  });
});
