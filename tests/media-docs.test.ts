import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { TOOL_PAGINAS, controleerDocs } from "../scripts/controleer-docs";
import { ONDERDELEN } from "../src/core/onderdelen";
import { FORMAAT_SCHEMAS, TOOLNAMEN } from "../src/core/widm";
import { leesRoute, routePad, routeVereist, statischePad } from "../src/app/routes";

const wortel = resolve(import.meta.dir, "..");

describe("de media-tool in het formaat", () => {
  test("heeft een schema met alle sleutels uit de specificatie", () => {
    const schema = FORMAAT_SCHEMAS.media;
    expect(schema).toBeDefined();
    expect(Object.keys(schema.sleutels).sort()).toEqual([
      "automatisch",
      "doel",
      "duur",
      "geluid",
      "leader",
      "loop",
      "muziek",
      "naam",
      "ondertitels",
      "sfeer",
      "volume",
    ]);
    expect(schema.records.moment).toBeDefined();
    expect(Object.keys(schema.records.moment!.velden).sort()).toEqual([
      "alt",
      "beeld",
      "duur",
      "op",
      "soort",
      "tekst",
      "video",
    ]);
    expect(TOOLNAMEN.media).toBe("media");
  });

  test("staat als onderdeel en route in de app", () => {
    expect(ONDERDELEN).toContain("media");
    expect(leesRoute("#/tool/media")).toEqual({ naam: "tool", id: "media" });
    expect(routePad({ naam: "tool", id: "media" })).toBe("/tool/media");
    expect(statischePad({ naam: "tool", id: "media" })).toBe("/tool/media");
    expect(routeVereist("/tool/media")).toBe("media");
  });
});

describe("de mediapagina", () => {
  test("heeft een manualpagina met alle sleutels en een voorbeeld", () => {
    expect(TOOL_PAGINAS.media).toBe("docs/tools/media.md");
    const tekst = readFileSync(resolve(wortel, "docs/tools/media.md"), "utf8");
    const lower = tekst.toLowerCase();
    for (const sleutel of Object.keys(FORMAAT_SCHEMAS.media.sleutels)) {
      expect(lower).toContain(sleutel.toLowerCase());
    }
    for (const sleutel of Object.keys(
      FORMAAT_SCHEMAS.media.records.moment!.velden,
    )) {
      expect(lower).toContain(sleutel.toLowerCase());
    }
    expect(tekst).toContain("### Media");
    expect(lower).toContain("mp4");
    expect(lower).toContain("webvtt");
    expect(lower).toContain("leesmij");
  });

  test("de documentatiecontrole meldt geen mediaprobleem", () => {
    const problemen = controleerDocs().problemen.filter(
      (probleem) =>
        probleem.bestand.includes("media") ||
        probleem.melding.includes("media"),
    );
    expect(problemen).toEqual([]);
  });

  test("de roadmap noemt M22 klaar", () => {
    const tekst = readFileSync(
      resolve(wortel, "docs/roadmap/22-presentatie-en-media.md"),
      "utf8",
    );
    expect(tekst).toContain("**Status:** Klaar");
    expect(tekst).not.toContain("- [ ]");
  });
});
