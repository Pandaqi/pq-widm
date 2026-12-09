import { describe, expect, test } from "bun:test";
import type { WidmSessieBestand } from "../src/core/formaten/sessie";
import {
  parseSessieBestand,
  serialiseerSessieBestand,
} from "../src/core/formaten/sessie";
import {
  bewaarGroepenState,
  groepenSessieVanSessie,
  startGroepenSessie,
} from "../src/app/groepen-sessie";
import {
  hernoemGroep,
  maakGroepenState,
  telGroepOp,
  voegGroepToe,
  zetGroepStand,
} from "../src/core/groepen";

const WIDM = `# Pakket
Naam => Groepenavond
Thema => basis

# Spelers
## Tiamo
## Noor
## Bram
## Raf

# Mol
## Noor

# Opdrachten
## De avond
### Productie
Naam => De voorbereiding
Teams => 2
`;

function proefSessie(): WidmSessieBestand {
  const nu = "2026-12-09T19:00:00.000Z";
  return {
    formaat: "widm-sessie",
    versie: 1,
    id: "groepen-sessie",
    naam: "Groepenavond",
    status: "actief",
    aangemaakt: nu,
    bijgewerkt: nu,
    appVersie: "0.1.0",
    pakket: { naam: "Groepenavond", tekst: WIDM, thema: "basis" },
    spelers: [
      { naam: "Tiamo" },
      { naam: "Noor" },
      { naam: "Bram" },
      { naam: "Raf" },
    ],
    mol: "Noor",
    thema: "basis",
    pot: 0,
    kamer: "4F7K2M",
    resultaten: [],
    log: [],
    extra: {},
  };
}

describe("groepen in de sessie", () => {
  test("start groepen met een eigen kanaal en een eigen stand", () => {
    const gestart = startGroepenSessie(proefSessie(), 2, 1000);
    const sessie = groepenSessieVanSessie(gestart);
    expect(sessie).toBeDefined();
    expect(sessie!.state.groepen).toHaveLength(2);
    expect(sessie!.state.groepen[0]!.kanaal).toBe("4f7k2m-groep-1");
    expect(sessie!.state.groepen[1]!.kanaal).toBe("4f7k2m-groep-2");
    expect(gestart.log.at(-1)?.regel).toContain("2 groepen");
  });

  test("een tweede start gooit de standen niet weg", () => {
    let sessie = startGroepenSessie(proefSessie(), 2, 1000);
    const eerste = groepenSessieVanSessie(sessie)!.state.groepen[0]!;
    sessie = bewaarGroepenState(
      sessie,
      zetGroepStand(groepenSessieVanSessie(sessie)!.state, eerste.id, 12),
    );
    const opnieuw = startGroepenSessie(sessie, 5, 2000);
    expect(opnieuw).toBe(sessie);
    expect(groepenSessieVanSessie(opnieuw)!.state.standen[eerste.id]).toBe(12);
  });

  test("de host voegt een groep toe en ziet dat in het logboek", () => {
    let sessie = startGroepenSessie(proefSessie(), 1, 1000);
    const state = groepenSessieVanSessie(sessie)!.state;
    const uitkomst = voegGroepToe(state, { naam: "Team rood" }, "4f7k2m");
    sessie = bewaarGroepenState(
      sessie,
      uitkomst.state,
      `Groep "${uitkomst.groep!.naam}" toegevoegd.`,
    );
    expect(groepenSessieVanSessie(sessie)!.state.groepen).toHaveLength(2);
    expect(sessie.log.at(-1)?.regel).toBe('Groep "Team rood" toegevoegd.');
    expect(sessie.bijgewerkt).not.toBe("2026-12-09T19:00:00.000Z");
  });

  test("hernoemen en punten blijven na opslaan en herladen staan", () => {
    let sessie = startGroepenSessie(proefSessie(), 2, 1000);
    const eerste = groepenSessieVanSessie(sessie)!.state.groepen[0]!;
    const tweede = groepenSessieVanSessie(sessie)!.state.groepen[1]!;
    let state = groepenSessieVanSessie(sessie)!.state;
    state = hernoemGroep(state, eerste.id, "De Vossen").state;
    state = zetGroepStand(state, eerste.id, 10);
    state = telGroepOp(state, tweede.id, 4);
    sessie = bewaarGroepenState(sessie, state);

    const gelezen = parseSessieBestand(serialiseerSessieBestand(sessie)).sessie;
    const opnieuw = groepenSessieVanSessie(gelezen);
    expect(opnieuw).toBeDefined();
    expect(opnieuw!.state.groepen[0]!.naam).toBe("De Vossen");
    expect(opnieuw!.state.groepen[0]!.kanaal).toBe("4f7k2m-groep-1");
    expect(opnieuw!.state.standen[eerste.id]).toBe(10);
    expect(opnieuw!.state.standen[tweede.id]).toBe(4);
  });

  test("een sessie zonder groepen geeft geen stand terug", () => {
    expect(groepenSessieVanSessie(proefSessie())).toBeUndefined();
    expect(groepenSessieVanSessie(null)).toBeUndefined();
  });

  test("bewaren zonder start doet niets", () => {
    const sessie = proefSessie();
    const state = maakGroepenState(2, "4f7k2m");
    expect(bewaarGroepenState(sessie, state)).toBe(sessie);
  });
});
