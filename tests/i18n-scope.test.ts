import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

function lees(pad: string): string {
  return readFileSync(join(import.meta.dir, "..", pad), "utf8");
}

function alleBestanden(map: string, filter: (pad: string) => boolean): string[] {
  const wortel = join(import.meta.dir, "..", map);
  const resultaat: string[] = [];
  const loop = (huidig: string): void => {
    for (const naam of readdirSync(huidig)) {
      const pad = join(huidig, naam);
      if (statSync(pad).isDirectory()) loop(pad);
      else if (filter(pad)) resultaat.push(relative(wortel, pad).replace(/\\/g, "/"));
    }
  };
  loop(wortel);
  return resultaat;
}

describe("taaldata volgt het onderdeel", () => {
  test("de startcatalogus bevat alleen de kern", () => {
    for (const bestand of [
      "src/core/i18n/talen/nl-runtime.ts",
      "src/core/i18n/talen/en-runtime.ts",
    ]) {
      const bron = lees(bestand);
      expect(bron).toContain("./teksten/kern");
      expect(bron).not.toContain("tools/");
      expect(bron).not.toContain("app/teksten/");
    }
  });

  test("de app laadt de startcatalogus, niet de volledige catalogus", () => {
    const bron = lees("src/core/i18n/index.ts");
    expect(bron).toContain("./talen/nl-runtime");
    expect(bron).toContain("./talen/en-runtime");
    expect(bron).not.toContain('import("./talen/nl")');
    expect(bron).not.toContain('import("./talen/en")');
  });

  test("elk scherm laadt de Engelse teksten van zijn eigen onderdeel", () => {
    const schermen = alleBestanden("src/app", (pad) => pad.endsWith(".svelte"));
    const fouten: string[] = [];
    const patroon = /import\s+"([^"]*teksten\/[^"]+)";/g;
    for (const scherm of schermen) {
      const bron = readFileSync(
        join(import.meta.dir, "..", "src/app", scherm),
        "utf8",
      );
      for (const match of bron.matchAll(patroon)) {
        const pad = match[1]!;
        if (pad.endsWith(".en") || pad.endsWith("-lader")) continue;
        const lader = `${pad}-en-lader`;
        if (!bron.includes(`"${lader}"`)) {
          fouten.push(`${scherm}: ${pad} mist ${lader}`);
          continue;
        }
        const laderBron = readFileSync(
          join(import.meta.dir, "..", "src/app", lader + ".ts"),
          "utf8",
        );
        const bestand = pad.split("/").at(-1);
        const verwacht = 'await import("./' + bestand + '.en")';
        if (!laderBron.includes(verwacht) || !laderBron.includes("__PQ_HEEFT_EN__")) {
          fouten.push(`${scherm}: ${lader} laadt Engels niet voorwaardelijk`);
        }
      }
    }
    expect(fouten).toEqual([]);
  });

  test("elke Engelse lader wacht op de vlag en laadt pas daarna", () => {
    const laders = alleBestanden("src", (pad) => pad.endsWith("-en-lader.ts"));
    const fouten = laders.filter((lader) => {
      const bron = readFileSync(
        join(import.meta.dir, "..", "src", lader),
        "utf8",
      );
      return (
        !bron.includes("__PQ_HEEFT_EN__") || !bron.includes("await import(")
      );
    });
    expect(fouten).toEqual([]);
    for (const lader of [
      "src/app/teksten/spel-ui-lader.ts",
      "src/app/teksten/media-ui-lader.ts",
    ]) {
      const bron = lees(lader);
      expect(bron).toContain("__PQ_HEEFT_EN__");
      expect(bron).toContain("await import(");
    }
  });

  test("elke Engelse tekstmodule registreert zichzelf", () => {
    const modules = alleBestanden(
      "src",
      (pad) => pad.endsWith(".en.ts") && !pad.endsWith("sleutels.ts"),
    );
    const fouten = modules.filter((module) => {
      const bron = readFileSync(
        join(import.meta.dir, "..", "src", module),
        "utf8",
      );
      return !bron.includes('registreerTeksten(') || !bron.includes('"en"');
    });
    expect(fouten).toEqual([]);
  });
});
