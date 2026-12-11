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

describe("portofoonstaat", () => {
  test("elke speler krijgt een eigen kleur en symbool", () => {
    const state = staat({}, ["Tiamo", "Noor", "Bram"]);
    const stijlen = ["Tiamo", "Noor", "Bram"].map((naam) => {
      const projectie = portofoonProjectie(definitie(), state, naam);
      return projectie.jij;
    });
    expect(stijlen.every(Boolean)).toBe(true);
    expect(new Set(stijlen.map((stijl) => stijl?.kleur)).size).toBe(3);
    expect(new Set(stijlen.map((stijl) => stijl?.symbool)).size).toBe(3);
    expect(PORTOFOON_KLEUREN.length).toBe(PORTOFOON_SYMBOLEN.length);
  });

  test("dezelfde speler houdt dezelfde stijl na een herlaad", () => {
    const eerste = staat({}, ["Tiamo", "Noor"]);
    const tweede = staat({}, ["Tiamo", "Noor"]);
    const a = portofoonProjectie(definitie(), eerste, "Noor").jij;
    const b = portofoonProjectie(definitie(), tweede, "Noor").jij;
    expect(a?.kleur).toBe(b?.kleur);
    expect(a?.symbool).toBe(b?.symbool);
  });

  test("een bericht telt mee en houdt de volgorde", () => {
    let state = staat();
    state = stuurPortofoonBericht(definitie(), state, "Tiamo", "Hallo", 1000).state;
    state = stuurPortofoonBericht(definitie(), state, "Noor", "Hoi", 2000).state;
    expect(state.berichten.map((bericht) => bericht.tekst)).toEqual([
      "Hallo",
      "Hoi",
    ]);
    expect(state.leden.Tiamo?.aantal).toBe(1);
    expect(state.leden.Noor?.aantal).toBe(1);
  });

  test("de naam van de speler wordt canoniek", () => {
    const state = staat();
    const na = stuurPortofoonBericht(definitie(), state, "tiamo", "Hallo", 1000);
    expect(na.uitslag).toBe("ok");
    expect(na.state.berichten[0]?.van).toBe("Tiamo");
  });

  test("een leeg of te lang bericht wordt geweigerd", () => {
    const def = definitie();
    let state = staat();
    const leeg = stuurPortofoonBericht(def, state, "Tiamo", "   ", 1000);
    expect(leeg.uitslag).toBe("leeg");
    expect(leeg.state).toBe(state);

    const teLang = stuurPortofoonBericht(def, state, "Tiamo", "x".repeat(501), 1000);
    expect(teLang.uitslag).toBe("teLang");
    expect(teLang.state).toBe(state);

    const precies = stuurPortofoonBericht(def, state, "Tiamo", "x".repeat(500), 1000);
    expect(precies.uitslag).toBe("ok");
  });

  test("een onbekende speler kan niet sturen", () => {
    const state = staat();
    const na = stuurPortofoonBericht(definitie(), state, "Bram", "Hallo", 1000);
    expect(na.uitslag).toBe("onbekend");
    expect(na.state).toBe(state);
  });

  test("MaximaleBerichten stopt de speler en de teller blijft kloppen", () => {
    const def = definitie({ maximaleberichten: 2, snelheid: 100 });
    let state = staat({}, ["Tiamo", "Noor"]);
    state = stuurPortofoonBericht(def, state, "Tiamo", "een", 1000).state;
    state = stuurPortofoonBericht(def, state, "Tiamo", "twee", 2000).state;
    const derde = stuurPortofoonBericht(def, state, "Tiamo", "drie", 3000);
    expect(derde.uitslag).toBe("maximum");
    expect(derde.state.berichten.length).toBe(2);
    expect(portofoonProjectie(def, state, "Tiamo").jij?.magNog).toBe(0);
    expect(portofoonProjectie(def, state, "Noor").jij?.magNog).toBe(2);
  });

  test("Snelheid weigert te snelle berichten met een wachttijd", () => {
    const def = definitie({ snelheid: 3 });
    let state = staat({}, ["Tiamo", "Noor"]);
    for (const tijd of [1000, 2000, 3000]) {
      const na = stuurPortofoonBericht(def, state, "Tiamo", "hoi", tijd);
      expect(na.uitslag).toBe("ok");
      state = na.state;
    }
    const teSnel = stuurPortofoonBericht(def, state, "Tiamo", "weer", 4000);
    expect(teSnel.uitslag).toBe("snelheid");
    expect(teSnel.wachtMs).toBeGreaterThan(0);

    const later = stuurPortofoonBericht(def, teSnel.state, "Tiamo", "rustig", 62000);
    expect(later.uitslag).toBe("ok");
  });

  test("een ander apparaat heeft zijn eigen snelheidslimiet", () => {
    const def = definitie({ snelheid: 2 });
    let state = staat({}, ["Tiamo", "Noor"]);
    state = stuurPortofoonBericht(def, state, "Tiamo", "een", 1000).state;
    state = stuurPortofoonBericht(def, state, "Tiamo", "twee", 2000).state;
    const noor = stuurPortofoonBericht(def, state, "Noor", "hoi", 2500);
    expect(noor.uitslag).toBe("ok");
  });

  test("de staat is een geldige portofoonstaat", () => {
    const state = staat();
    expect(isPortofoonState(state)).toBe(true);
    expect(isPortofoonState({ versie: 1 })).toBe(false);
  });
});
