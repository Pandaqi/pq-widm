import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { GEBUNDELDE_PAKKETTEN } from "../src/core/pakketten/pakketten.generated";
import { kiesPakketBeelden } from "../src/core/pakketten/beelden";
import { leesWidmpakket } from "../src/core/widmpakket";
import { schrijfWidmpakket } from "../src/core/widmpakket-schrijven";
import { parseWidm } from "../src/core/widm";
import { codeDefinitieVanTool } from "../src/core/code";
import { laadPakket } from "../src/core/package-runtime";
import { bouwPakketOpties } from "../src/app/pakket-import";
import { maakOpslag, maakUi } from "./helpers";

function bytesVanBase64(waarde: string): Uint8Array {
  return new Uint8Array(Buffer.from(waarde, "base64"));
}

describe("gebundelde pakketten als bestand", () => {
  test("de demo heeft code, een thema en een beeld", () => {
    const demo = GEBUNDELDE_PAKKETTEN.find((pakket) => pakket.id === "demo");
    expect(demo).toBeDefined();
    expect(demo?.code).toContain("app.addTool");
    expect(Object.keys(demo?.bestanden ?? {})).toEqual(
      expect.arrayContaining([
        "thema/thema.txt",
        "beelden/plattegrond.svg",
        "LEESMIJ.txt",
      ]),
    );
  });

  test("de demo-zip leest terug met pakket, code en beelden", async () => {
    const demo = GEBUNDELDE_PAKKETTEN.find((pakket) => pakket.id === "demo")!;
    const bestanden = Object.fromEntries(
      Object.entries(demo.bestanden).map(([naam, data]) => [
        naam,
        bytesVanBase64(data),
      ]),
    );
    const zip = schrijfWidmpakket({
      tekst: demo.tekst,
      ...(demo.code ? { code: demo.code } : {}),
      bestanden,
    });
    const inhoud = await leesWidmpakket(zip);
    expect(inhoud.tekst).toContain("Naam => De Verdwenen Burgemeester");
    expect(inhoud.code).toContain("hallo-tool");
    const beelden = kiesPakketBeelden(inhoud.bestanden);
    expect(Object.keys(beelden.beelden)).toEqual(["beelden/plattegrond.svg"]);
  });

  test("elke scène met een beeld wijst naar een bestand in het pakket", async () => {
    for (const pakket of GEBUNDELDE_PAKKETTEN) {
      const inhoud = await leesWidmpakket(
        schrijfWidmpakket({
          tekst: pakket.tekst,
          ...(pakket.code ? { code: pakket.code } : {}),
          bestanden: Object.fromEntries(
            Object.entries(pakket.bestanden).map(([naam, data]) => [
              naam,
              bytesVanBase64(data),
            ]),
          ),
        }),
      );
      const resultaat = parseWidm(inhoud.tekst);
      for (const opdracht of resultaat.pakket.opdrachten) {
        for (const tool of opdracht.tools) {
          for (const record of tool.records) {
            const pad = record.waarden.beeld;
            if (typeof pad !== "string" || !pad) continue;
            expect({
              pakket: pakket.id,
              pad,
              bestaat: Boolean(inhoud.bestanden[pad]),
            }).toEqual({ pakket: pakket.id, pad, bestaat: true });
          }
        }
      }
    }
  });

  test("elk gebundeld pakket parseert zonder meldingen", () => {
    for (const pakket of GEBUNDELDE_PAKKETTEN) {
      let opties;
      if (pakket.code) {
        const geladen = laadPakket({
          packageId: `bundel-${pakket.id}`,
          packageName: pakket.naam,
          code: pakket.code,
          trusted: true,
          root: {} as HTMLElement,
          opslag: maakOpslag(),
          ui: maakUi(true),
        });
        opties = bouwPakketOpties(geladen);
        geladen.stop();
      }
      const resultaat = parseWidm(pakket.tekst, opties);
      expect({
        id: pakket.id,
        diagnoses: resultaat.diagnoses,
      }).toEqual({ id: pakket.id, diagnoses: [] });
    }
  });

  test("de demo-code registreert de eigen tool zonder fouten", () => {
    const demo = GEBUNDELDE_PAKKETTEN.find((pakket) => pakket.id === "demo")!;
    const geladen = laadPakket({
      packageId: "bundel-demo",
      packageName: "De Verdwenen Burgemeester",
      code: demo.code ?? "",
      trusted: true,
      root: {} as HTMLElement,
      opslag: maakOpslag(),
      ui: maakUi(true),
    });
    expect(geladen.toolIds).toEqual(["hallo-tool"]);
    expect(geladen.metaFor("hallo-tool").naam).toBe("Hallo-hulpmiddel");
    geladen.stop();
  });

  test("de demo-fixture op schijf is dezelfde als de gegenereerde zip", async () => {
    const demo = GEBUNDELDE_PAKKETTEN.find((pakket) => pakket.id === "demo")!;
    const opSchijf = await leesWidmpakket(
      readFileSync(
        new URL(
          "../examples/pakketten/de-verdwenen-burgemeester/demo.widm-pakket",
          import.meta.url,
        ),
      ),
    );
    expect(opSchijf.tekst).toBe(demo.tekst);
    expect(opSchijf.code).toBe(demo.code);
    expect(Object.keys(opSchijf.bestanden).sort()).toEqual(
      ["LEESMIJ.txt", "beelden/plattegrond.svg", "code/main.js", "pakket.widm", "thema/thema.txt"].sort(),
    );
  });

  test("de demo heeft twee geldige code-sloten", () => {
    const demo = GEBUNDELDE_PAKKETTEN.find((pakket) => pakket.id === "demo")!;
    const pakket = parseWidm(demo.tekst).pakket;
    const code = pakket.opdrachten
      .flatMap((opdracht) => opdracht.tools)
      .find((tool) => tool.type === "code");
    expect(code).toBeDefined();
    const definitie = codeDefinitieVanTool(code!);
    expect(definitie.slots.map((slot) => slot.naam)).toEqual(["hek", "kluis"]);
    expect(definitie.problemen).toEqual([]);
  });

  test("het startpakket heeft precies één opdracht", () => {
    const leeg = GEBUNDELDE_PAKKETTEN.find((pakket) => pakket.id === "leeg")!;
    const pakket = parseWidm(leeg.tekst).pakket;
    expect(pakket.opdrachten).toHaveLength(1);
    expect(pakket.opdrachten[0]?.naam).toBe("Opdracht 1");
  });

  test("de klassieke avond bevat geen officieel WIDM-materiaal", () => {
    const klassiek = GEBUNDELDE_PAKKETTEN.find(
      (pakket) => pakket.id === "klassiek",
    )!;
    const tekst = klassiek.tekst.toLowerCase();
    for (const merk of [
      "wie is de mol",
      "avrotros",
      "bnnvara",
      "npo",
      "de mol",
    ]) {
      expect(tekst).not.toContain(merk);
    }
  });

  test("de leesmij legt uit wat het pakket doet", () => {
    const demo = GEBUNDELDE_PAKKETTEN.find((pakket) => pakket.id === "demo")!;
    const leesmij = Buffer.from(
      demo.bestanden["LEESMIJ.txt"] ?? "",
      "base64",
    ).toString("utf8");
    expect(leesmij).toContain("code");
    expect(leesmij).toContain("vertrouw");
  });
});
