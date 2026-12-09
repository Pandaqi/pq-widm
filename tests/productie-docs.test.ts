import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { TOOL_PAGINAS, controleerDocs } from "../scripts/controleer-docs";
import { ONDERDELEN } from "../src/core/onderdelen";
import { FORMAAT_SCHEMAS } from "../src/core/widm";
import { FORMAAT_TOOLS } from "../src/core/widm/schemas";
import {
  leesRoute,
  routePad,
  routeVereist,
  statischePad,
} from "../src/app/routes";

const wortel = resolve(import.meta.dir, "..");
const docs = join(wortel, "docs");

function lees(pad: string): string {
  return readFileSync(join(docs, pad), "utf8");
}

describe("de productietool in het formaat", () => {
  test("heeft een schema met alle sleutels uit de specificatie", () => {
    const schema = FORMAAT_SCHEMAS.productie;
    expect(schema).toBeDefined();
    expect(Object.keys(schema.sleutels).sort()).toEqual([
      "bereikbaarheid",
      "binnen",
      "budget",
      "checklist",
      "ehbo",
      "groep",
      "leeftijd",
      "locatie",
      "naam",
      "noodplan",
      "presentatoren",
      "print",
      "privacy",
      "reserve",
      "teams",
      "vergunning",
      "verzekering",
      "weer",
    ]);
    expect(Object.keys(schema.records).sort()).toEqual([
      "budgetpost",
      "checklist",
      "crew",
      "locatie",
      "materiaal",
      "taak",
    ]);
    const tool = FORMAAT_TOOLS.find((item) => item.id === "productie");
    expect(tool?.naam).toBe("Productie");
  });

  test("de opdracht kent de voorbereidingssleutels", () => {
    const schema = FORMAAT_SCHEMAS.productie;
    expect(schema.records.taak!.velden.status).toBeDefined();
    expect(schema.records.taak!.velden.wie).toBeDefined();
    expect(schema.records.crew!.velden.telefoon).toBeDefined();
    expect(schema.records.budgetpost!.velden.bedrag).toBeDefined();
  });

  test("staat als onderdeel en route in de app", () => {
    expect(ONDERDELEN).toContain("productie");
    expect(leesRoute("#/tool/productie")).toEqual({
      naam: "tool",
      id: "productie",
    });
    expect(routePad({ naam: "tool", id: "productie" })).toBe("/tool/productie");
    expect(statischePad({ naam: "tool", id: "productie" })).toBe(
      "/tool/productie",
    );
    expect(routeVereist("/tool/productie")).toBe("productie");
  });
});

describe("de productiepagina", () => {
  test("heeft een manualpagina met alle sleutels en een voorbeeld", () => {
    expect(TOOL_PAGINAS.productie).toBe("docs/tools/productie.md");
    const pad = join(docs, "tools", "productie.md");
    expect(existsSync(pad)).toBe(true);
    const tekst = readFileSync(pad, "utf8");
    const lower = tekst.toLowerCase();
    for (const sleutel of Object.keys(FORMAAT_SCHEMAS.productie.sleutels)) {
      expect(lower, `productie noemt ${sleutel}`).toContain(
        sleutel.toLowerCase(),
      );
    }
    for (const record of Object.values(FORMAAT_SCHEMAS.productie.records)) {
      for (const sleutel of Object.keys(record.velden)) {
        expect(lower, `productie noemt ${sleutel}`).toContain(
          sleutel.toLowerCase(),
        );
      }
    }
    expect(tekst).toContain("### Productie");
  });

  test("de handleiding beschrijft de hele voorbereiding", () => {
    const pad = join(docs, "handleiding", "productie.md");
    expect(existsSync(pad)).toBe(true);
    const tekst = readFileSync(pad, "utf8");
    const lower = tekst.toLowerCase();
    for (const woord of [
      "draaiboek",
      "print",
      "materiaal",
      "crew",
      "locatie",
      "budget",
      "checklist",
      "proefdraaien",
      "terugblik",
      "logboek",
      "leeftijd",
      "40",
      "binnenalternatief",
      "export",
    ]) {
      expect(lower, `handleiding noemt ${woord}`).toContain(woord);
    }
    expect(tekst).toContain("## Technische details");
  });

  test("de documentatiecontrole meldt geen productieprobleem", () => {
    const problemen = controleerDocs().problemen.filter(
      (probleem) =>
        probleem.bestand.includes("productie") ||
        probleem.melding.includes("productie"),
    );
    expect(problemen).toEqual([]);
  });


  test("de startpagina en de handleiding verwijzen naar productie", () => {
    expect(lees("handleiding/index.md")).toContain("/handleiding/productie");
    expect(lees("index.md")).toContain("/handleiding/productie");
  });

});
