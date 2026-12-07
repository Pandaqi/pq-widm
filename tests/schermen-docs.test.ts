import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { FORMAAT_SCHEMAS } from "../src/core/widm";

const pagina = readFileSync(
  join(import.meta.dir, "../docs/tools/schermen.md"),
  "utf8",
).toLowerCase();

const roadmap = readFileSync(
  join(import.meta.dir, "../docs/roadmap/07-schermen.md"),
  "utf8",
).toLowerCase();

const schermen = FORMAAT_SCHEMAS.schermen;
const schermrecord = schermen.records.scherm;
if (!schermrecord) throw new Error("Het schermrecord hoort te bestaan");
const velden = schermrecord.velden;

describe("schermendocumentatie", () => {
  test("elke sleutel van het Schermen-blok staat op de pagina", () => {
    for (const sleutel of Object.keys(schermen.sleutels)) {
      expect(pagina).toContain(sleutel.toLowerCase());
    }
  });

  test("elk veld van een scène staat op de pagina", () => {
    for (const sleutel of Object.keys(velden)) {
      expect(pagina).toContain(sleutel.toLowerCase());
    }
  });

  test("elke soort en elk geluid staat op de pagina", () => {
    const soort = velden.soort?.waarden;
    if (!soort) throw new Error("Soort hoort keuzes te hebben");
    for (const waarde of soort) {
      expect(pagina).toContain(waarde.toLowerCase());
    }
    const geluid = velden.geluid?.waarden;
    if (!geluid) throw new Error("Geluid hoort keuzes te hebben");
    for (const waarde of geluid) {
      expect(pagina).toContain(waarde.toLowerCase());
    }
  });

  test("de pagina heeft een werkend voorbeeld", () => {
    expect(pagina).toContain("### schermen");
    expect(pagina).toContain("#### ");
    expect(pagina).toContain("soort =>");
  });

  test("de toolpagina noemt de presentatortimer bij M09", () => {
    const regel = pagina
      .split("\n")
      .find((tekst) => tekst.includes("presentatortimer"));
    expect(regel).toBeDefined();
    expect(regel).toContain("m09");
  });
});

describe("M07 belooft niets buiten de milestone", () => {
  test("de presentatortimer uit de specificatie staat bij M09", () => {
    const regels = roadmap
      .split("\n")
      .filter((tekst) => tekst.includes("presentatortimer"));
    expect(regels.length).toBeGreaterThan(0);
    expect(regels.some((tekst) => tekst.includes("m09"))).toBe(true);
  });
});
