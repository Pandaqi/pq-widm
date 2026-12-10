import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { FORMAAT_SCHEMAS } from "../src/core/widm";
import {
  docsVoorKop,
  docsVoorPakketVeld,
  docsVoorRoute,
  docsVoorTool,
  docsVoorVeld,
  type PakketVeldSoort,
} from "../src/app/docs-links";

const BASIS = "https://pandaqi.github.io/pq-widm";

function ankers(pad: string): Set<string> {
  const tekst = readFileSync(join(import.meta.dir, "../docs", pad), "utf8");
  return new Set(
    [...tekst.matchAll(/^#{2,4}\s+(.+)$/gm)].map((match) =>
      match[1]!
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/`/g, "")
        .replace(/[^a-z0-9\s-]/g, "")
        .trim()
        .replace(/\s+/g, "-"),
    ),
  );
}

function docsPad(url: string): string {
  const pad = url.replace(`${BASIS}/`, "").replace(/#.*$/, "");
  return `${pad}.md`;
}

function controleerAnker(url: string): void {
  const anker = url.split("#")[1];
  expect(anker, `${url} heeft een anker`).toBeTruthy();
  expect(ankers(docsPad(url)).has(anker!), `${url} bestaat als kop`).toBe(true);
}

describe("documentatielinks", () => {
  test("een hulpmiddel linkt naar zijn eigen pagina", () => {
    expect(docsVoorTool("code")).toBe(`${BASIS}/tools/code`);
    expect(docsVoorTool("timer")).toBe(`${BASIS}/tools/timer`);
  });

  test("de editor en instellingen linken naar hun handleiding", () => {
    expect(docsVoorRoute("/editor/")).toBe(`${BASIS}/handleiding/editor`);
    expect(docsVoorRoute("/instellingen")).toBe(
      `${BASIS}/handleiding/snelstart`,
    );
  });

  test("een paneelkop vindt de juiste pagina", () => {
    expect(docsVoorKop("timer-kop")).toBe(`${BASIS}/tools/timer`);
    expect(docsVoorKop("spelleider-paneel-kop")).toBe(
      `${BASIS}/tools/spelleider`,
    );
    expect(docsVoorKop(undefined)).toBeUndefined();
  });

  test("een onbekende route valt terug op de documentatie", () => {
    expect(docsVoorRoute("/bestaat-niet")).toBe(`${BASIS}/`);
  });

  test("een veld linkt naar de precieze sectie van zijn tool", () => {
    expect(docsVoorVeld("code", "volgorde")).toBe(
      `${BASIS}/tools/code#een-reeks`,
    );
    expect(docsVoorVeld("code", "mastercode")).toBe(
      `${BASIS}/tools/code#de-mastercode`,
    );
    expect(docsVoorVeld("code", "code", "record")).toBe(
      `${BASIS}/tools/code#een-slot`,
    );
    expect(docsVoorVeld("code", "velden", "record")).toBe(
      `${BASIS}/tools/code#meerdere-velden`,
    );
    expect(docsVoorVeld("code", "samenvoegen", "record")).toBe(
      `${BASIS}/tools/code#een-veld-voor-alle-delen`,
    );
    expect(docsVoorVeld("code", "pogingen", "record")).toBe(
      `${BASIS}/tools/code#pogingen-en-feedback`,
    );
    expect(docsVoorVeld("timer", "fases")).toBe(
      `${BASIS}/tools/timer#fasen`,
    );
    expect(docsVoorVeld("timer", "interactief")).toBe(
      `${BASIS}/tools/timer#wie-mag-wat`,
    );
    expect(docsVoorVeld("timer", "modus")).toBe(
      `${BASIS}/tools/timer#spelvormen`,
    );
    expect(docsVoorVeld("timer", "perspeler")).toBe(
      `${BASIS}/tools/timer#beurten`,
    );
    expect(docsVoorVeld("timer", "naam")).toBe(
      `${BASIS}/tools/timer#alle-sleutels`,
    );
  });

  test("een onbekend veld of hulpmiddel valt veilig terug", () => {
    expect(docsVoorVeld("code", "bestaat-niet")).toBe(
      `${BASIS}/tools/code#alle-sleutels-van-het-code-blok`,
    );
    expect(docsVoorVeld("bestaat-niet", "volgorde")).toBe(`${BASIS}/`);
  });

  test("elk veldanker bestaat als kop in de documentatie", () => {
    for (const [toolId, schema] of Object.entries(FORMAAT_SCHEMAS)) {
      for (const sleutel of Object.keys(schema.sleutels)) {
        controleerAnker(docsVoorVeld(toolId, sleutel, "tool"));
      }
      for (const record of Object.values(schema.records)) {
        for (const sleutel of Object.keys(record.velden)) {
          controleerAnker(docsVoorVeld(toolId, sleutel, "record"));
        }
      }
    }
  });

  test("de ankers voor pakketvelden bestaan als kop", () => {
    const soorten: PakketVeldSoort[] = [
      "pakket",
      "speler",
      "opdracht",
      "tool",
      "eigenschap",
    ];
    for (const soort of soorten) {
      controleerAnker(docsVoorPakketVeld(soort));
    }
  });

});
