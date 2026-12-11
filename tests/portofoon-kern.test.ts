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

describe("portofoondefinitie", () => {
  test("de standaardwaarden volgen de specificatie", () => {
    const def = definitie();
    expect(def.naam).toBe("Veld");
    expect(def.anoniem).toBe(false);
    expect(def.maximaleBerichten).toBe(0);
    expect(def.geschiedenis).toBe(10);
    expect(def.moderatie).toBe(true);
    expect(def.snelheid).toBe(10);
    expect(def.problemen).toEqual([]);
  });

  test("de sleutels uit het formaat worden gelezen", () => {
    const def = definitie({
      naam: "Kanaal Noord",
      kanaal: "pq-widm-trol-2026-noord",
      anoniem: true,
      maximaleberichten: 20,
      geschiedenis: 4,
      afbeeldingen: false,
      video: false,
      audio: false,
      moderatie: false,
      snelheid: 6,
    });
    expect(def.naam).toBe("Kanaal Noord");
    expect(def.kanaal).toBe("pq-widm-trol-2026-noord");
    expect(def.anoniem).toBe(true);
    expect(def.maximaleBerichten).toBe(20);
    expect(def.geschiedenis).toBe(4);
    expect(def.moderatie).toBe(false);
    expect(def.snelheid).toBe(6);
  });

  test("een korte kanaalnaam levert een waarschuwing", () => {
    const def = definitie({ kanaal: "test" });
    expect(def.problemen.length).toBe(1);
    expect(def.problemen[0]).toContain("Kanaal");
  });

  test("de portofoon komt uit een geparset pakket", () => {
    const { pakket } = parseWidm(`# Pakket
Naam => Avond

# Spelers
## Tiamo
## Noor

# Opdrachten
## De avond
### Portofoon
Naam => Kanaal Noord
Anoniem => Ja
MaximaleBerichten => 20
Geschiedenis => 5
Moderatie => Ja
Snelheid => 8
`);
    const lijst = portofoonsUitPakket(pakket);
    expect(lijst.length).toBe(1);
    expect(lijst[0]?.naam).toBe("Kanaal Noord");
    expect(lijst[0]?.anoniem).toBe(true);
  });
});
