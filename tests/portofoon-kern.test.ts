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
