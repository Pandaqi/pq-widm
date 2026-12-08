import { describe, expect, test } from "bun:test";
import {
  beantwoordBiecht,
  biechtDefinitieVanWaarden,
  geenAntwoordBiecht,
  isBiechtState,
  leesBiechtState,
  maakBiechtState,
  stelBiechtVraag,
  type BiechtDefinitie,
} from "../src/core/biecht";
import type { WidmRecord } from "../src/core/widm";

const records: WidmRecord[] = [
  {
    soort: "vraag",
    naam: "de sleutel",
    waarden: { vraag: "Ligt de sleutel in de kast?", van: "Noor" },
    extra: {},
  },
  {
    soort: "vraag",
    naam: "de gang",
    waarden: { vraag: "Ben je door de gang gelopen?", onderwerp: "de gang" },
    extra: {},
  },
];

function definitie(wijziging: Partial<BiechtDefinitie> = {}): BiechtDefinitie {
  return {
    ...biechtDefinitieVanWaarden(
      {
        naam: "Biecht",
        modus: "WaarOnwaar",
        liegen: "Wissel",
        kosten: 0,
        betaal: "Gratis",
        maxvragen: 2,
      },
      records,
      { toolId: "biecht", naam: "Biecht", mol: "Noor" },
    ),
    ...wijziging,
  };
}

function vraagGesteld() {
  return stelBiechtVraag(
    maakBiechtState(definitie(), 1000),
    definitie(),
    "de-sleutel",
    undefined,
    2000,
  );
}

describe("de biechtdefinitie", () => {
  test("leest de modus, de liegenstand en de vragen", () => {
    const basis = definitie();
    expect(basis.modus).toBe("WaarOnwaar");
    expect(basis.liegen).toBe("Wissel");
    expect(basis.maxVragen).toBe(2);
    expect(basis.vragen.map((vraag) => vraag.id)).toEqual([
      "de-sleutel",
      "de-gang",
    ]);
  });
});

describe("een vraag stellen en antwoorden", () => {
  test("een waar/onwaar-antwoord wordt vastgelegd zonder de mol te verraden", () => {
    const gesteld = vraagGesteld();
    expect(gesteld.ok).toBe(true);
    expect(gesteld.state.actief?.vraagId).toBe("de-sleutel");
    const antwoord = beantwoordBiecht(gesteld.state, "Waar", 3000);
    expect(antwoord.ok).toBe(true);
    expect(antwoord.state.antwoorden).toHaveLength(1);
    expect(antwoord.state.antwoorden[0]!.antwoord).toBe("Waar");
    const log = antwoord.state.log.map((regel) => regel.tekst).join(" ");
    expect(log.toLowerCase()).not.toContain("waar");
    expect(log.toLowerCase()).not.toContain("onwaar");
    expect(log).not.toContain("Noor");
  });

  test("een ongeldig waar/onwaar-antwoord wordt geweigerd", () => {
    const gesteld = vraagGesteld();
    expect(beantwoordBiecht(gesteld.state, "Misschien", 3000).ok).toBe(false);
    expect(beantwoordBiecht(gesteld.state, "  ", 3000).ok).toBe(false);
  });

  test("zonder antwoord telt als geen antwoord en kost niets", () => {
    const gesteld = vraagGesteld();
    const geen = geenAntwoordBiecht(gesteld.state, 3000);
    expect(geen.ok).toBe(true);
    expect(geen.state.antwoorden[0]!.antwoord).toBeNull();
    expect(geen.state.actief).toBeNull();
  });

  test("een tekstmodus accepteert een kort tekstantwoord", () => {
    const tekst = definitie({ modus: "Tekst" });
    const gesteld = stelBiechtVraag(
      maakBiechtState(tekst, 1000),
      tekst,
      undefined,
      "Wat zag je in de gang?",
      2000,
    );
    expect(gesteld.ok).toBe(true);
    expect(gesteld.state.actief?.vraag).toBe("Wat zag je in de gang?");
    const antwoord = beantwoordBiecht(gesteld.state, "Een schaduw.", 3000);
    expect(antwoord.ok).toBe(true);
    expect(antwoord.state.antwoorden[0]!.vraag).toBe("Wat zag je in de gang?");
  });

  test("een nieuwe vraag sluit de vorige zonder automatische straf", () => {
    const eerste = beantwoordBiecht(vraagGesteld().state, "Onwaar", 3000);
    const tweede = stelBiechtVraag(
      eerste.state,
      definitie(),
      "de-gang",
      undefined,
      4000,
    );
    expect(tweede.ok).toBe(true);
    expect(tweede.state.antwoorden).toHaveLength(1);
    expect(tweede.state.actief?.vraagId).toBe("de-gang");
  });

  test("de grens van het aantal vragen telt", () => {
    const eerste = beantwoordBiecht(vraagGesteld().state, "Waar", 3000);
    const tweede = stelBiechtVraag(
      eerste.state,
      definitie(),
      "de-gang",
      undefined,
      4000,
    );
    const derde = stelBiechtVraag(
      beantwoordBiecht(tweede.state, "Waar", 5000).state,
      definitie(),
      undefined,
      "Nog een vraag?",
      6000,
    );
    expect(derde.ok).toBe(false);
  });

  test("leest een kapotte stand veilig in", () => {
    const gelezen = leesBiechtState(maakBiechtState(definitie(), 1000), {
      antwoorden: "geen",
      actief: 42,
      log: [],
    });
    expect(isBiechtState(gelezen)).toBe(true);
    expect(gelezen.antwoorden).toEqual([]);
    expect(gelezen.actief).toBeNull();
  });
});
