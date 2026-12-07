import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { FORMAAT_SCHEMAS } from "../src/core/widm";

const pagina = readFileSync(
  join(import.meta.dir, "../docs/tools/executie.md"),
  "utf8",
).toLowerCase();

const executie = FORMAAT_SCHEMAS.executie;

describe("executiedocumentatie", () => {
  test("elke sleutel van het Executie-blok staat op de pagina", () => {
    for (const sleutel of Object.keys(executie.sleutels)) {
      expect(pagina).toContain(sleutel.toLowerCase());
    }
  });

  test("elke keuze uit het schema staat op de pagina", () => {
    for (const veld of Object.values(executie.sleutels)) {
      for (const waarde of veld.waarden ?? []) {
        expect(pagina).toContain(waarde.toLowerCase());
      }
    }
  });

  test("de pagina heeft een werkend voorbeeld", () => {
    expect(pagina).toContain("### executie");
    expect(pagina).toContain("weergave =>");
    expect(pagina).toContain("afvallers =>");
  });

  test("de pagina legt de twee losse keuzes en de molregel uit", () => {
    expect(pagina).toContain("projector");
    expect(pagina).toContain("eigenscherm");
    expect(pagina).toContain("handmatig");
    expect(pagina).toContain("automatisch");
    expect(pagina).toContain("mol valt nooit af");
  });
});
