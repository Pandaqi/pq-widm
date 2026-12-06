import { beforeEach, describe, expect, test } from "bun:test";
import {
  GeladenPakket,
  PakketCodeError,
  PakketRegistratieError,
  PakketStartError,
  PakketTrustError,
  VERTROUWENSVRAAG,
  hashPackageCode,
  isGeldigId,
  laadPakket,
  laadPakketMetVraag,
  vraagVertrouwen,
} from "../src/core/package-runtime";
import { ToolRegistry } from "../src/core/tool-registry";
import type { PakketApp } from "../src/core/types";
import { timerModule } from "../src/tools/timer";
import { maakContext, maakOpslag, maakSessie, maakUi } from "./helpers";

interface TestGlobals {
  __pakketRegistratieSessie?: unknown;
  __pakketStart?: { sessie: string | null; appSessie: string | null; tekst: unknown };
  __pakketGeladen?: unknown;
  __pakketCommando?: unknown;
  __pakketStartEvent?: number;
  __failedStartStop?: boolean;
  __pakketGestopt?: boolean;
  __pakketStopEvent?: boolean;
  __pakketUitgevoerd?: boolean;
  __overrideStart?: { samenvatting: string; duur: unknown };
  __overrideGestopt?: number;
  __screenStart?: { sessie: string | null; appSessie: string | null };
  __screenGestopt?: number;
  __app?: PakketApp;
}

const globals = globalThis as TestGlobals;

function leesCode(code: string, trusted = true): GeladenPakket {
  return laadPakket({
    packageId: "test-installatie",
    packageName: "Testpakket",
    bestand: "test.widmpakket",
    code,
    trusted,
    root: {} as HTMLElement,
    sessie: maakSessie(),
    opslag: maakOpslag(),
    ui: maakUi(),
  });
}

beforeEach(() => {
  delete globals.__pakketRegistratieSessie;
  delete globals.__pakketStart;
  delete globals.__pakketGeladen;
  delete globals.__pakketCommando;
  delete globals.__pakketStartEvent;
  delete globals.__failedStartStop;
  delete globals.__pakketGestopt;
  delete globals.__pakketStopEvent;
  delete globals.__pakketUitgevoerd;
  delete globals.__overrideStart;
  delete globals.__overrideGestopt;
  delete globals.__screenStart;
  delete globals.__screenGestopt;
  delete globals.__app;
});

describe("vertrouwensgrens", () => {
  test("de vraag heeft exact de afgesproken tekst", async () => {
    const ui = maakUi(true);
    expect(await vraagVertrouwen(ui)).toBe(true);
    expect(ui.vragen).toEqual([VERTROUWENSVRAAG]);
  });

  test("zonder bevestiging wordt geen code uitgevoerd", () => {
    expect(() =>
      leesCode(`globalThis.__pakketUitgevoerd = true;`, false),
    ).toThrow(PakketTrustError);
    expect(globals.__pakketUitgevoerd).toBeUndefined();
  });

  test("een lege code is geen codepakket", () => {
    expect(() => leesCode("   ")).toThrow(PakketRegistratieError);
  });

  test("de loader vraagt eerst en start daarna pas", async () => {
    const ui = maakUi(false);
    const basis = {
      packageId: "vraag-pakket",
      packageName: "Vraagpakket",
      code: `app.addTool({ id: "vraag", naam: "Vraag", start() {} });`,
      root: {} as HTMLElement,
      opslag: maakOpslag(),
      ui,
    };

    await expect(laadPakketMetVraag(basis)).rejects.toBeInstanceOf(
      PakketTrustError,
    );
    expect(ui.vragen).toEqual([VERTROUWENSVRAAG]);

    ui.antwoord = true;
    const pakket = await laadPakketMetVraag(basis);
    expect(pakket.toolIds).toEqual(["vraag"]);
    expect(ui.vragen).toEqual([VERTROUWENSVRAAG, VERTROUWENSVRAAG]);
  });
});

describe("registratie en start", () => {
  test("registreert een tool, schema en lifecycle zonder app tijdens de parse", () => {
    const code = `
      globalThis.__pakketRegistratieSessie = app.sessie;
      app.css("body { color: red; }");
      app.load("code/extra.js");
      app.on("stop", () => { globalThis.__pakketStopEvent = true; });
      app.addTool({
        id: "mijn-tool",
        naam: "Mijn tool",
        schema: {
          sleutels: { Tekst: { type: "tekst", label: "Tekst" } },
          records: {}
        },
        start(ctx) {
          globalThis.__pakketStart = {
            sessie: ctx.sessie ? ctx.sessie.id : null,
            appSessie: app.sessie ? app.sessie.id : null,
            tekst: ctx.waarden.Tekst
          };
        },
        state() { return { klaar: true }; },
        load(state) { globalThis.__pakketGeladen = state; },
        summary() { return "Samenvatting"; },
        commands: { doe(arg) { globalThis.__pakketCommando = arg; } },
        stop() { globalThis.__pakketGestopt = true; }
      });
    `;

    const pakket = leesCode(code);
    expect(globals.__pakketRegistratieSessie).toBeNull();
    expect(pakket.css).toEqual(["body { color: red; }"]);
    expect(pakket.loads).toEqual(["code/extra.js"]);
    expect(pakket.toolIds).toEqual(["mijn-tool"]);
    expect(pakket.schemaFor("mijn-tool").sleutels.Tekst?.type).toBe("tekst");

    const registry = new ToolRegistry();
    registry.addPackage(pakket);
    const sessie = maakSessie();
    const tool = registry.startPackageTool("test-installatie", "mijn-tool", sessie, {
      Tekst: "Hallo",
    });

    expect(globals.__pakketStart).toEqual({
      sessie: "sessie-1",
      appSessie: "sessie-1",
      tekst: "Hallo",
    });
    expect(tool.state()).toEqual({ klaar: true });
    expect(tool.summary()).toBe("Samenvatting");
    tool.load({ opgeslagen: true });
    expect(globals.__pakketGeladen).toEqual({ opgeslagen: true });
    tool.commands?.doe?.("start");
    expect(globals.__pakketCommando).toBe("start");

    tool.stop();
    expect(globals.__pakketGestopt).toBe(true);
    pakket.stop();
    expect(globals.__pakketStopEvent).toBe(true);
  });

  test("een tool zonder schema krijgt een leeg schema", () => {
    const pakket = leesCode(`
      app.addTool({
        id: "zonder-schema",
        naam: "Zonder schema",
        start() {}
      });
    `);
    expect(pakket.schemaFor("zonder-schema")).toEqual({
      sleutels: {},
      records: {},
    });
  });

  test("na de registratie is de app gesloten", () => {
    const pakket = leesCode(`
      globalThis.__app = app;
      app.addTool({ id: "vast", naam: "Vast", start() {} });
    `);
    expect(() =>
      globals.__app?.addTool({ id: "laat", naam: "Laat", start() {} }),
    ).toThrow(PakketRegistratieError);
    expect(pakket.toolIds).toEqual(["vast"]);
  });
});

describe("fouten en rollback", () => {
  test("een fout in de code laat geen half pakket achter", () => {
    const registry = new ToolRegistry();
    expect(() =>
      leesCode(`
        app.addTool({ id: "half", naam: "Half", start() {} });
        throw new Error("boem");
      `),
    ).toThrow(PakketCodeError);

    expect(registry.getSchema("half")).toBeUndefined();
  });

  test("een startfout wordt als PakketStartError gemeld en ruimt op", () => {
    const pakket = leesCode(`
      app.addTool({
        id: "kapot",
        naam: "Kapot",
        start() { throw new Error("start mislukt"); },
        stop() { globalThis.__failedStartStop = true; }
      });
    `);
    const registry = new ToolRegistry();
    registry.addPackage(pakket);

    expect(() =>
      registry.startPackageTool("test-installatie", "kapot", maakSessie()),
    ).toThrow(PakketStartError);
    expect(globals.__failedStartStop).toBe(true);
  });

  test("het start-event vuurt één keer bij de eerste start", () => {
    const pakket = leesCode(`
      app.on("start", () => {
        globalThis.__pakketStartEvent = (globalThis.__pakketStartEvent ?? 0) + 1;
      });
      app.addTool({ id: "een", naam: "Een", start() {} });
      app.addTool({ id: "twee", naam: "Twee", start() {} });
    `);
    const registry = new ToolRegistry();
    registry.addPackage(pakket);

    registry.startPackageTool("test-installatie", "een", maakSessie());
    expect(globals.__pakketStartEvent).toBe(1);
    registry.startPackageTool("test-installatie", "twee", maakSessie());
    expect(globals.__pakketStartEvent).toBe(1);
  });

  test("state(), load() en summary() mogen niet de app laten crashen", () => {
    const pakket = leesCode(`
      app.addTool({
        id: "rommel",
        naam: "Rommel",
        start() {},
        state() { throw new Error("state"); },
        load() { throw new Error("load"); },
        summary() { throw new Error("summary"); }
      });
    `);
    const registry = new ToolRegistry();
    registry.addPackage(pakket);
    const tool = registry.startPackageTool("test-installatie", "rommel", maakSessie());

    expect(tool.state()).toEqual({});
    expect(() => tool.load({})).not.toThrow();
    expect(tool.summary()).toBe("Rommel");
  });
});

describe("override en opruimen", () => {
  test("een view-wrapper leest de core-state en stopt met het pakket", () => {
    const registry = new ToolRegistry();
    registry.registerBuiltin(timerModule);
    const timer = registry.createBuiltin("timer", maakContext(), { duur: "1m" });

    const pakket = leesCode(`
      app.override("timer", {
        start(ctx) {
          globalThis.__overrideStart = {
            samenvatting: ctx.tool.summary(),
            duur: ctx.waarden.duur
          };
          ctx.tool.command("start");
        },
        stop() { globalThis.__overrideGestopt = (globalThis.__overrideGestopt ?? 0) + 1; }
      });
    `);
    registry.addPackage(pakket);

    registry.startPackageOverride(
      "test-installatie",
      "timer",
      registry.maakBridge(timer),
      maakSessie(),
      { duur: "1m" },
    );
    expect(globals.__overrideStart).toEqual({
      samenvatting: "stil · 01:00",
      duur: "1m",
    });
    expect(timer.summary()).toContain("loopt");

    registry.stopPackageOverride("test-installatie", "timer");
    expect(globals.__overrideGestopt).toBe(1);
    registry.removePackage("test-installatie");
    expect(globals.__overrideGestopt).toBe(1);
  });

  test("de codehash is stabiel en verandert met de code", () => {
    const eerste = hashPackageCode("app.addTool({ id: 'a' });");
    expect(hashPackageCode("app.addTool({ id: 'a' });")).toBe(eerste);
    expect(hashPackageCode("app.addTool({ id: 'b' });")).not.toBe(eerste);
  });

  test("id-validatie is type-veilig", () => {
    expect(isGeldigId("mijn-tool")).toBe(true);
    expect(isGeldigId("Mijn Tool")).toBe(false);
    expect(isGeldigId(undefined)).toBe(false);
    expect(isGeldigId(null)).toBe(false);
    expect(isGeldigId(123)).toBe(false);
    expect(isGeldigId("")).toBe(false);
  });

  test("kapotte metadata kan de hub-lijst niet laten crashen", () => {
    const pakket = leesCode(`
      app.addTool({
        id: "rommel-meta",
        naam: "Rommel",
        meta: { blurb: 42, familie: false, rollen: "x", tags: [1, "ok"] },
        start() {}
      });
    `);
    const registry = new ToolRegistry();
    registry.addPackage(pakket);

    expect(() => registry.allMeta()).not.toThrow();
    const meta = registry.allMeta().find((item) => item.id === "rommel-meta");
    expect(meta?.blurb).toBe("Rommel");
    expect(meta?.familie).toBe("pakket");
    expect(meta?.rollen).toEqual(["spelleider", "speler", "scherm"]);
    expect(meta?.tags).toEqual(["ok"]);
  });

  test("een scherm krijgt de sessie bij start en stopt met het pakket", () => {
    const pakket = laadPakket({
      packageId: "scherm-pakket",
      packageName: "Schermpakket",
      code: `
        app.addScreen({
          id: "projectie",
          naam: "Projectie",
          toon(ctx) {
            globalThis.__screenStart = {
              sessie: ctx.sessie ? ctx.sessie.id : null,
              appSessie: app.sessie ? app.sessie.id : null
            };
          },
          stop() { globalThis.__screenGestopt = (globalThis.__screenGestopt ?? 0) + 1; }
        });
      `,
      trusted: true,
      root: {} as HTMLElement,
      opslag: maakOpslag(),
      ui: maakUi(),
    });
    const registry = new ToolRegistry();
    registry.addPackage(pakket);

    expect(pakket.screenIds).toEqual(["projectie"]);
    expect(registry.listPackages()[0]?.screens).toEqual([
      { id: "projectie", naam: "Projectie" },
    ]);

    registry.startPackageScreen("scherm-pakket", "projectie", maakSessie());
    expect(globals.__screenStart).toEqual({
      sessie: "sessie-1",
      appSessie: "sessie-1",
    });

    registry.stopPackageScreen("scherm-pakket", "projectie");
    expect(globals.__screenGestopt).toBe(1);
    pakket.stop();
    expect(globals.__screenGestopt).toBe(1);
    expect(() =>
      registry.startPackageScreen("scherm-pakket", "projectie", maakSessie()),
    ).toThrow(PakketStartError);
  });
});
