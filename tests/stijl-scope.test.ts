import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { regels, wortels } from "./helpers/css";

const APP = join(import.meta.dir, "..", "src", "app");
const STIJLEN = join(APP, "styles");
/** Deze bestanden zijn met opzet voor de hele app. */
const GLOBAAL = /^(app-|ontwerp)/;

const bestanden = readdirSync(STIJLEN).filter((naam) => !GLOBAAL.test(naam));
const componenten = readdirSync(APP)
  .filter((naam) => naam.endsWith(".svelte"))
  .map((naam) => readFileSync(join(APP, naam), "utf8"));

describe("stijlen van één scherm lekken niet naar de rest van de app", () => {
  for (const naam of bestanden) {
    test(`${naam} blijft binnen zijn eigen scherm`, () => {
      const eigen = wortels(naam);
      expect(eigen.length).toBeGreaterThan(0);
      const lek = regels(readFileSync(join(STIJLEN, naam), "utf8"))
        .flatMap((regel) => regel.selectors)
        .filter(
          (selector) =>
            !eigen.some((wortel) =>
              new RegExp(`${wortel.replace(".", "\\.")}(?![\\w-])`).test(selector),
            ),
        );
      expect(lek).toEqual([]);
    });

    test(`${naam} wordt ook echt geladen`, () => {
      expect(componenten.some((bron) => bron.includes(`styles/${naam}`))).toBe(true);
    });
  }
});

describe("er is maar één soort knop", () => {
  test("alleen de globale stijlen bepalen de kleur van een knop", () => {
    const overtreders: string[] = [];
    const bronnen: [string, string][] = [
      ...bestanden.map((naam): [string, string] => [
        naam,
        readFileSync(join(STIJLEN, naam), "utf8"),
      ]),
      ...readdirSync(APP)
        .filter((naam) => naam.endsWith(".svelte"))
        .map((naam): [string, string] => [
          naam,
          readFileSync(join(APP, naam), "utf8").match(/<style>([\s\S]*)<\/style>/)?.[1] ?? "",
        ]),
    ];
    for (const [naam, css] of bronnen) {
      for (const regel of regels(css)) {
        // Alleen de kale knopklassen. Een toestand als `.knop.is-aan` mag.
        const kaal = regel.selectors.filter((selector) =>
          /\.knop(--primair|--gevaar)?(:where\([^)]*\))?(:hover)?$/.test(selector),
        );
        if (kaal.length === 0 || /presentatie|zwart/.test(kaal.join())) continue;
        if (/(^|[;{\s])(background|color|border-color|border)\s*:/.test(regel.inhoud)) {
          overtreders.push(`${naam}: ${kaal.join(", ")}`);
        }
      }
    }
    expect(overtreders).toEqual([]);
  });
});
