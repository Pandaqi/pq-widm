import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { FORMAAT_SCHEMAS } from "../src/core/widm";
import { parseWidm } from "../src/core/widm";
import { timersUitPakket } from "../src/core/timer";

const pagina = readFileSync(
  join(import.meta.dir, "../docs/tools/timer.md"),
  "utf8",
);
const schema = FORMAAT_SCHEMAS.timer;

describe("timerdocumentatie", () => {
  test("elke sleutel van het Timer-blok staat op de pagina", () => {
    for (const sleutel of Object.keys(schema.sleutels)) {
      expect(pagina.toLowerCase()).toContain(sleutel.toLowerCase());
    }
  });

  test("elke keuze uit het schema staat op de pagina", () => {
    for (const veld of Object.values(schema.sleutels)) {
      for (const waarde of veld.waarden ?? []) {
        expect(pagina.toLowerCase()).toContain(waarde.toLowerCase());
      }
    }
  });

  test("de pagina heeft een werkend voorbeeld", () => {
    expect(pagina).toContain("### Timer");
    expect(pagina).toContain("Duur => 20m");
    expect(pagina).toContain("Fases => 5m | 10m | 5m");
    const blok = pagina.match(/```text\n(### Timer[\s\S]*?)```/)?.[1] ?? "";
    const { pakket } = parseWidm(`# Pakket\nNaam => Docs\n\n# Opdrachten\n## De avond\n${blok}`);
    const timers = timersUitPakket(pakket);
    expect(timers.length).toBe(1);
    expect(timers[0]?.naam).toBe("hoofdklok");
    expect(timers[0]?.problemen).toEqual([]);
  });

  test("de pagina legt de tijdstempels en de verborgen tijd uit", () => {
    expect(pagina.toLowerCase()).toContain("tijdstempel");
    expect(pagina.toLowerCase()).toContain("verborgen");
    expect(pagina.toLowerCase()).toContain("bommin");
  });
});
