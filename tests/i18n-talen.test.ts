import { afterEach, describe, expect, test } from "bun:test";
import {
  beschikbareTalen,
  formatteerGetal,
  huidigeTaal,
  kiesStartTaal,
  laadTaal,
  standaardTaal,
  t,
} from "../src/core/i18n";
import { basisVanBestandsnaam, taalVanBestandsnaam } from "../src/core/bestandsnamen";
import en from "../src/core/i18n/talen/en";
import nl from "../src/core/i18n/talen/nl";
import { parseWidm } from "../src/core/widm";

afterEach(async () => {
  await laadTaal("nl");
});

function zonderPlaceholders(waarde: string): string {
  return waarde.replace(/\{[a-z]+\}/gi, "");
}

describe("talen", () => {
  test("Nederlands en Engels hebben precies dezelfde sleutels", () => {
    const nederlands = Object.keys(nl).sort();
    const engels = Object.keys(en).sort();
    expect(engels).toEqual(nederlands);
  });

  test("elke Engelse tekst bestaat en gebruikt dezelfde plaatsaanduidingen", () => {
    for (const [sleutel, bericht] of Object.entries(nl)) {
      const engels = en[sleutel];
      expect(engels).toBeDefined();
      if (typeof bericht === "string" && typeof engels === "string") {
        const nlPlaceholders = [...bericht.matchAll(/\{(\w+)\}/g)].map(
          (match) => match[1],
        );
        const enPlaceholders = [...engels.matchAll(/\{(\w+)\}/g)].map(
          (match) => match[1],
        );
        expect(new Set(enPlaceholders)).toEqual(new Set(nlPlaceholders));
      }
    }
  });

  test("geen Engelse waarde valt terug op Nederlandse functiewoorden", () => {
    const stopwoorden =
      /\b(de|het|een|van|niet|je|jij|dat|die|voor|met|naar|nog|geen|wel|kan|moet|wordt|worden|zijn|heeft|hebben|opnieuw|alleen|altijd|nooit|hier|daar|deze|dit|ons|onze|mijn|jouw)\b/i;
    const verdacht = Object.entries(en).filter(([, bericht]) => {
      const waarde =
        typeof bericht === "string"
          ? bericht
          : Object.values(bericht).join(" ");
      return stopwoorden.test(zonderPlaceholders(waarde));
    });
    expect(verdacht).toEqual([]);
  });

  test("de app schakelt tussen Nederlands en Engels", async () => {
    expect(await laadTaal("en")).toBe(true);
    expect(huidigeTaal()).toBe("en");
    expect(t("app.nav.settings")).toBe("Settings");
    expect(t("eenheid.speler", { aantal: 2 })).toBe("2 players");
    expect(formatteerGetal(1234.5)).toBe("1,234.5");

    expect(await laadTaal("nl")).toBe(true);
    expect(huidigeTaal()).toBe("nl");
    expect(t("app.nav.settings")).toBe("Instellingen");
    expect(t("eenheid.speler", { aantal: 2 })).toBe("2 spelers");
    expect(formatteerGetal(1234.5)).toBe("1.234,5");
  });

  test("de taallijst bevat Nederlands en Engels", () => {
    const codes = beschikbareTalen().map((taal) => taal.code);
    expect(codes).toContain("nl");
    expect(codes).toContain("en");
    expect(standaardTaal()).toBe("nl");
  });

  test("een opgeslagen keuze gaat voor de apparaattaal", () => {
    expect(kiesStartTaal("en")).toBe("en");
    expect(kiesStartTaal("nl")).toBe("nl");
    expect(kiesStartTaal("bestaat-niet")).toBe("nl");
  });
});

describe("pakketten in meerdere talen", () => {
  test("leest de taal en de groep uit een bestandsnaam", () => {
    expect(taalVanBestandsnaam("avond.en.widm")).toBe("en");
    expect(taalVanBestandsnaam("avond.nl.widm")).toBe("nl");
    expect(taalVanBestandsnaam("avond.en-GB.widm")).toBe("en");
    expect(taalVanBestandsnaam("avond.widm")).toBeUndefined();
    expect(basisVanBestandsnaam("avond.en.widm")).toBe("avond");
    expect(basisVanBestandsnaam("avond.widm")).toBe("avond");
    expect(basisVanBestandsnaam("mijn-avond.nl.widm-pakket")).toBe("mijn-avond");
  });

  test("de parser leest Taal en Groep uit het pakket", () => {
    const { pakket } = parseWidm(
      "# Pakket\nNaam => Avond\nTaal => en\nGroep => avond-1\n",
    );
    expect(pakket.taal).toBe("en");
    expect(pakket.groep).toBe("avond-1");
  });
});
