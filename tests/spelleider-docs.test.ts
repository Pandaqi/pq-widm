import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { FORMAAT_SCHEMAS, parseWidm } from "../src/core/widm";
import { spelleidersUitPakket } from "../src/core/spelleider";

const pagina = readFileSync(
  join(import.meta.dir, "../docs/tools/spelleider.md"),
  "utf8",
);
const schema = FORMAAT_SCHEMAS.spelleider;

describe("spelleiderdocumentatie", () => {
  test("elke sleutel van het Spelleider-blok staat op de pagina", () => {
    for (const sleutel of Object.keys(schema.sleutels)) {
      expect(pagina.toLowerCase()).toContain(sleutel.toLowerCase());
    }
  });

  test("de pagina legt draaiboek, pot, stand, geluid, noodknop, preflight en log uit", () => {
    for (const woord of [
      "draaiboek",
      "pot",
      "stand",
      "geluid",
      "noodknop",
      "preflight",
      "log",
      "notitie",
      "corrigeer",
      "ongedaan",
      "projector",
      "sneltoets",
    ]) {
      expect(pagina.toLowerCase()).toContain(woord);
    }
  });

  test("de sneltoetsen staan op de pagina", () => {
    expect(pagina).toContain("Ctrl + .");
    expect(pagina).toContain("Cmd + .");
    expect(pagina).toContain("`1`");
    expect(pagina).toContain("`7`");
  });

  test("het voorbeeld parseert en levert een draaiboek zonder problemen", () => {
    const blok = pagina.match(/```text\n(### Spelleider[\s\S]*?)```/)?.[1] ?? "";
    expect(blok).toContain("### Spelleider");
    const { pakket, diagnoses } = parseWidm(`# Pakket
Naam => Docs

# Spelers
## Noor

# Mol
## Noor

# Opdrachten
## Opening
### Timer
Duur => 5m

## Het gemeentehuis
### Timer
Duur => 20m

## De test
### Test
Naam => De test
Modus => Live

${blok}`);
    expect(diagnoses.filter((item) => item.ernst === "fout")).toEqual([]);
    const lijst = spelleidersUitPakket(pakket);
    expect(lijst.length).toBe(1);
    expect(lijst[0]?.problemen).toEqual([]);
    expect(lijst[0]?.draaiboek.map((item) => item.naam)).toEqual([
      "Opening",
      "Het gemeentehuis",
      "De test",
    ]);
  });
});
