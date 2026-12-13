import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { FORMAAT_SCHEMAS, parseWidm } from "../src/core/widm";
import { mollenUitPakket } from "../src/core/mol";

const pagina = readFileSync(
  join(import.meta.dir, "../docs/tools/mol.md"),
  "utf8",
);
const schema = FORMAAT_SCHEMAS.mol;

describe("moldocumentatie", () => {
  test("elke sleutel van het Mol-blok staat op de pagina", () => {
    for (const sleutel of Object.keys(schema.sleutels)) {
      expect(pagina.toLowerCase()).toContain(sleutel.toLowerCase());
    }
  });

  test("de Hint- en Geheimvelden staan op de pagina", () => {
    for (const record of Object.values(schema.records ?? {})) {
      expect(pagina).toContain(`### ${record.starter}`);
      for (const sleutel of Object.keys(record.velden)) {
        expect(pagina.toLowerCase()).toContain(sleutel.toLowerCase());
      }
    }
  });

  test("de pagina legt de code, molpost, hints, geheimen en jokers uit", () => {
    for (const woord of [
      "rolcheck",
      "molpost",
      "hint",
      "geheim",
      "joker",
      "vrijstelling",
      "privacy",
      "printen",
    ]) {
      expect(pagina.toLowerCase()).toContain(woord);
    }
  });

  test("de pagina heeft een werkend voorbeeld zonder problemen", () => {
    expect(pagina).toContain("### Rollen");
    const blok = pagina.match(/```text\n(### Rollen[\s\S]*?)```/)?.[1] ?? "";
    const { pakket, diagnoses } = parseWidm(
      `# Pakket\nNaam => Docs\n\n# Spelers\n## Noor\n\n# Mol\n## Noor\n\n# Opdrachten\n## De avond\n${blok}`,
    );
    expect(diagnoses.filter((item) => item.ernst === "fout")).toEqual([]);
    const lijst = mollenUitPakket(pakket);
    expect(lijst.length).toBe(1);
    expect(lijst[0]?.problemen).toEqual([]);
  });
});
