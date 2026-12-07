import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { codesUitPakket } from "../src/core/code";
import { FORMAAT_SCHEMAS, parseWidm } from "../src/core/widm";

const pagina = readFileSync(
  join(import.meta.dir, "../docs/tools/code.md"),
  "utf8",
);
const schema = FORMAAT_SCHEMAS.code;
const slotSchema = schema.records.slot!;

describe("codedocumentatie", () => {
  test("elke sleutel van het Code-blok staat op de pagina", () => {
    for (const sleutel of Object.keys(schema.sleutels)) {
      expect(pagina.toLowerCase()).toContain(sleutel.toLowerCase());
    }
  });

  test("elke sleutel van een Slot staat op de pagina", () => {
    for (const sleutel of Object.keys(slotSchema.velden)) {
      expect(pagina.toLowerCase()).toContain(sleutel.toLowerCase());
    }
  });

  test("elke keuze uit het schema staat op de pagina", () => {
    const velden = [
      ...Object.values(schema.sleutels),
      ...Object.values(slotSchema.velden),
    ];
    for (const veld of velden) {
      for (const waarde of veld.waarden ?? []) {
        expect(pagina.toLowerCase()).toContain(waarde.toLowerCase());
      }
    }
  });

  test("de pagina heeft een werkend voorbeeld", () => {
    expect(pagina).toContain("### Code");
    const blok = pagina.match(/```text\n(### Code[\s\S]*?)```/)?.[1] ?? "";
    expect(blok).toContain("#### Slot:");
    const { pakket, diagnoses } = parseWidm(
      `# Pakket\nNaam => Docs\n\n# Opdrachten\n## De avond\n${blok}`,
    );
    expect(diagnoses.filter((diagnose) => diagnose.ernst === "fout")).toEqual(
      [],
    );
    const codes = codesUitPakket(pakket);
    expect(codes.length).toBe(1);
    expect(codes[0]!.slots.length).toBeGreaterThan(0);
    expect(codes[0]!.problemen).toEqual([]);
  });

  test("de pagina legt de mastercode, normalisatie en reeksen uit", () => {
    expect(pagina.toLowerCase()).toContain("mastercode");
    expect(pagina.toLowerCase()).toContain("normalisatie");
    expect(pagina.toLowerCase()).toContain("samenvoegen");
    expect(pagina.toLowerCase()).toContain("reeks");
    expect(pagina.toLowerCase()).toContain("320");
  });

  test("de pagina legt de scène en de eigen pakketweergave uit", () => {
    expect(pagina.toLowerCase()).toContain("scène");
    expect(pagina.toLowerCase()).toContain("app.override");
  });
});
