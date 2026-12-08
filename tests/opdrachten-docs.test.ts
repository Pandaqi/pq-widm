import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { FORMAAT_TOOLS } from "../src/core/widm";

const wortel = resolve(import.meta.dir, "..");
const docs = join(wortel, "docs");

function lees(pad: string): string {
  return readFileSync(join(docs, pad), "utf8");
}

const NIEUW = [
  "speurtocht",
  "foto",
  "video",
  "knop",
  "biecht",
  "molboekje",
  "hints",
] as const;

describe("de M21-documentatie", () => {
  test("elke nieuwe tool heeft een manualpagina met alle sleutels", () => {
    for (const id of NIEUW) {
      const pagina = join(docs, "tools", `${id}.md`);
      expect(existsSync(pagina), `docs/tools/${id}.md`).toBe(true);
      const tekst = readFileSync(pagina, "utf8").toLowerCase();
      const tool = FORMAAT_TOOLS.find((item) => item.id === id)!;
      for (const sleutel of Object.keys(tool.schema.sleutels)) {
        expect(tekst, `${id} noemt ${sleutel}`).toContain(sleutel);
      }
      for (const record of Object.values(tool.schema.records)) {
        for (const sleutel of Object.keys(record.velden)) {
          expect(tekst, `${id} noemt ${sleutel}`).toContain(sleutel);
        }
      }
    }
  });

  test("de centrale opdrachtenpagina noemt alle vormen en de bibliotheek", () => {
    const pagina = lees("tools/opdrachten.md");
    for (const naam of [
      "Speurtocht",
      "Foto",
      "Video",
      "Knop",
      "Biecht",
      "Molboekje",
      "Hints",
    ]) {
      expect(pagina).toContain(naam);
    }
    for (const link of NIEUW) {
      expect(pagina).toContain(`/tools/${link}`);
    }
    expect(pagina.toLowerCase()).toContain("bibliotheek");
    expect(pagina).toContain("30");
  });

  test("de startpagina en de pakkethandleiding verwijzen naar de opdrachten", () => {
    expect(lees("index.md")).toContain("/tools/opdrachten");
    expect(lees("handleiding/pakket-maken.md")).toContain("/tools/opdrachten");
  });

  test("de roadmap staat op Klaar en alle criteria zijn afgevinkt", () => {
    const roadmap = lees("roadmap/21-opdrachtvormen.md");
    expect(roadmap).toContain("**Status:** Klaar");
    const criteria = roadmap
      .split("## Acceptatiecriteria")[1]!
      .split("##")[0]!;
    const open = criteria
      .split(/\r?\n/)
      .filter((regel) => regel.trim().startsWith("- [ ]"));
    expect(open).toEqual([]);
    expect(criteria).toContain("- [x]");
  });

  test("de docs noemen de hostcode en de Voor-regel", () => {
    const molboekje = lees("tools/molboekje.md").toLowerCase();
    expect(molboekje).toContain("hostcode");
    expect(molboekje).toContain("wijzig hostcode");
    const knop = lees("tools/knop.md").toLowerCase();
    expect(knop).toContain("hostcode");
    expect(knop).toContain("verberg");
    const foto = lees("tools/foto.md").toLowerCase();
    expect(foto).toContain("alleen die speler");
    const video = lees("tools/video.md").toLowerCase();
    expect(video).toContain("alleen die speler");
    expect(lees("handleiding/pakket-maken.md").toLowerCase()).toContain(
      "hostcode",
    );
  });

  test("de changelog noemt M21 en de hostcode", () => {
    const changelog = lees("changelog.md");
    expect(changelog).toContain("M21");
    expect(changelog.toLowerCase()).toContain("hostcode");
  });
});
