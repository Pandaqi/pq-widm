import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { FORMAAT_SCHEMAS, parseWidm } from "../src/core/widm";
import { hoofdkwartierenUitPakket } from "../src/core/hoofdkwartier";

const pagina = readFileSync(
  join(import.meta.dir, "../docs/tools/hoofdkwartier.md"),
  "utf8",
);
const schema = FORMAAT_SCHEMAS.hoofdkwartier;

describe("hoofdkwartierdocumentatie", () => {
  test("elke sleutel van het Hoofdkwartier-blok staat op de pagina", () => {
    for (const sleutel of Object.keys(schema.sleutels)) {
      expect(pagina.toLowerCase()).toContain(sleutel.toLowerCase());
    }
  });

  test("elke kanaalsleutel staat op de pagina", () => {
    for (const sleutel of Object.keys(schema.records.kanaal?.velden ?? {})) {
      expect(pagina.toLowerCase()).toContain(sleutel.toLowerCase());
    }
  });

  test("de pagina legt kanalen, chat, status en opnames uit", () => {
    for (const woord of ["kanaal", "chat", "status", "notitie", "opname"]) {
      expect(pagina.toLowerCase()).toContain(woord);
    }
  });

  test("de pagina gebruikt geen toestemmings- of ethiektaal", () => {
    const laag = pagina.toLowerCase();
    for (const woord of ["toestemming", "ethiek", "minderjarig", "privacy"]) {
      expect(laag).not.toContain(woord);
    }
  });

  test("het voorbeeld op de pagina parseert en levert kanalen", () => {
    expect(pagina).toContain("### Hoofdkwartier");
    const blok = pagina.match(/```text\n(### Hoofdkwartier[\s\S]*?)```/)?.[1] ?? "";
    const { pakket } = parseWidm(
      `# Pakket\nNaam => Docs\n\n# Opdrachten\n## De avond\n${blok}`,
    );
    const lijst = hoofdkwartierenUitPakket(pakket);
    expect(lijst.length).toBe(1);
    expect(lijst[0]?.problemen).toEqual([]);
    expect(lijst[0]?.kanalen.length).toBeGreaterThan(0);
  });
});
