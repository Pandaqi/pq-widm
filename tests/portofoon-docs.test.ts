import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { FORMAAT_SCHEMAS } from "../src/core/widm";
import { parseWidm } from "../src/core/widm";
import { portofoonsUitPakket } from "../src/core/portofoon";

const pagina = readFileSync(
  join(import.meta.dir, "../docs/tools/portofoon.md"),
  "utf8",
);
const schema = FORMAAT_SCHEMAS.portofoon;

describe("portofoondocumentatie", () => {
  test("elke sleutel van het Portofoon-blok staat op de pagina", () => {
    for (const sleutel of Object.keys(schema.sleutels)) {
      expect(pagina.toLowerCase()).toContain(sleutel.toLowerCase());
    }
  });

  test("de pagina legt anonimiteit, geschiedenis, moderatie en snelheid uit", () => {
    for (const woord of ["anoniem", "geschiedenis", "moderatie", "snelheid"]) {
      expect(pagina.toLowerCase()).toContain(woord);
    }
  });

  test("de pagina heeft een werkend voorbeeld", () => {
    expect(pagina).toContain("### Portofoon");
    const blok = pagina.match(/```text\n(### Portofoon[\s\S]*?)```/)?.[1] ?? "";
    const { pakket } = parseWidm(
      `# Pakket\nNaam => Docs\n\n# Opdrachten\n## De avond\n${blok}`,
    );
    const lijst = portofoonsUitPakket(pakket);
    expect(lijst.length).toBe(1);
    expect(lijst[0]?.problemen).toEqual([]);
  });
});
