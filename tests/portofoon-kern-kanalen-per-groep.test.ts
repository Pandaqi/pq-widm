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

describe("kanalen per groep", () => {
  function kanaalStaat() {
    const def = definitie({ anoniem: false, geschiedenis: 10, snelheid: 100 });
    const state = maakPortofoonState(
      def,
      ["Tiamo", "Noor", "Bram"],
      0,
      {
        Tiamo: "groep-1",
        Noor: "groep-1",
        Bram: "groep-2",
      },
    );
    return { def, state };
  }

  test("een bericht blijft in het kanaal van de afzender", () => {
    const { def, state } = kanaalStaat();
    const na = stuurPortofoonBericht(def, state, "Tiamo", "Hallo", 1000);
    expect(na.state.berichten[0]?.kanaal).toBe("groep-1");
  });

  test("een speler ziet alleen berichten uit zijn eigen kanaal", () => {
    const { def, state } = kanaalStaat();
    let na = stuurPortofoonBericht(def, state, "Tiamo", "een", 1000).state;
    na = stuurPortofoonBericht(def, na, "Bram", "twee", 2000).state;
    expect(
      portofoonProjectie(def, na, "Noor").berichten.map(
        (bericht) => bericht.tekst,
      ),
    ).toEqual(["een"]);
    expect(
      portofoonProjectie(def, na, "Bram").berichten.map(
        (bericht) => bericht.tekst,
      ),
    ).toEqual(["twee"]);
    expect(portofoonProjectie(def, na, "Noor").kanaal).toBe("groep-1");
    expect(portofoonProjectie(def, na, "Bram").kanaal).toBe("groep-2");
  });

  test("de host ziet alles en kan één kanaal kiezen", () => {
    const { def, state } = kanaalStaat();
    let na = stuurPortofoonBericht(def, state, "Tiamo", "een", 1000).state;
    na = stuurPortofoonBericht(def, na, "Bram", "twee", 2000).state;
    expect(
      portofoonProjectie(def, na, "Tiamo", { host: true }).berichten.map(
        (bericht) => bericht.tekst,
      ),
    ).toEqual(["een", "twee"]);
    expect(
      portofoonProjectie(def, na, "Tiamo", {
        host: true,
        kanaal: "groep-1",
      }).berichten.map((bericht) => bericht.tekst),
    ).toEqual(["een"]);
  });

  test("de afleverstatus telt alleen leden van hetzelfde kanaal", () => {
    const { def, state } = kanaalStaat();
    let na = stuurPortofoonBericht(def, state, "Tiamo", "een", 1000).state;
    const bericht = na.berichten[0]!;
    let beeld = portofoonProjectie(def, na, "Tiamo");
    expect(beeld.berichten[0]?.ontvangers).toBe(1);
    expect(beeld.berichten[0]?.afgeleverd).toBe(0);
    na = markeerPortofoonGezien(def, na, "Noor", bericht.id, 1100);
    na = markeerPortofoonGezien(def, na, "Bram", bericht.id, 1200);
    beeld = portofoonProjectie(def, na, "Tiamo");
    expect(beeld.berichten[0]?.afgeleverd).toBe(1);
  });

  test("een late joiner ziet de geschiedenis van zijn kanaal", () => {
    const { def, state } = kanaalStaat();
    let na = stuurPortofoonBericht(def, state, "Tiamo", "groep een", 1000).state;
    na = stuurPortofoonBericht(def, na, "Bram", "groep twee", 1500).state;
    na = voegPortofoonLidToe(na, "Jada", 2000, "groep-1");
    const beeld = portofoonProjectie(def, na, "Jada");
    expect(beeld.berichten.map((bericht) => bericht.tekst)).toEqual([
      "groep een",
    ]);
    expect(beeld.kanaal).toBe("groep-1");
  });

  test("een kanaalwissel zet de teller en de geschiedenis terug", () => {
    const { def, state } = kanaalStaat();
    const na = stuurPortofoonBericht(def, state, "Tiamo", "een", 1000).state;
    const nieuw = zetPortofoonKanalen(
      na,
      { Tiamo: "groep-2", Noor: "groep-1", Bram: "groep-2" },
      5000,
    );
    expect(nieuw.leden.Tiamo?.kanaal).toBe("groep-2");
    expect(nieuw.leden.Tiamo?.aantal).toBe(0);
    expect(nieuw.leden.Tiamo?.sinds).toBe(5000);
    expect(nieuw.leden.Tiamo?.gezienTot).toBeUndefined();
  });

  test("wissen kan één kanaal leegmaken", () => {
    const { def, state } = kanaalStaat();
    let na = stuurPortofoonBericht(def, state, "Tiamo", "een", 1000).state;
    na = stuurPortofoonBericht(def, na, "Bram", "twee", 2000).state;
    const gewist = wisPortofoon(def, na, 3000, "groep-1");
    expect(gewist.berichten.map((bericht) => bericht.tekst)).toEqual(["twee"]);
  });
});
