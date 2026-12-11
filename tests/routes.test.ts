import { describe, expect, test } from "bun:test";
import {
  hashVoor,
  leesRoute,
  routePad,
  routeVanPad,
  routeVereist,
  statischePad,
} from "../src/app/routes";

describe("hash-routes", () => {
  test("leest de hub en de ingebouwde timer", () => {
    expect(leesRoute("")).toEqual({ naam: "hub" });
    expect(leesRoute("#/")).toEqual({ naam: "hub" });
    expect(leesRoute("#/tool/timer")).toEqual({ naam: "tool", id: "timer" });
  });

  test("leest pakketten en statische pagina's", () => {
    expect(leesRoute("#/pakket/demo-1")).toEqual({
      naam: "pakket",
      id: "demo-1",
    });
    expect(leesRoute("#/help")).toEqual({ naam: "help" });
    expect(leesRoute("#/speler/")).toEqual({ naam: "speler" });
  });

  test("leest de editor met en zonder deel-link", () => {
    expect(leesRoute("#/editor")).toEqual({ naam: "editor" });
    expect(leesRoute("#/editor/abc-123")).toEqual({
      naam: "editor",
      deel: "abc-123",
    });
    expect(routePad({ naam: "editor" })).toBe("/editor");
    expect(routePad({ naam: "editor", deel: "abc" })).toBe("/editor/abc");
    expect(routeVanPad("/editor/")).toEqual({ naam: "editor" });
  });

  test("leest de wizard als eigen route", () => {
    expect(leesRoute("#/nieuw")).toEqual({ naam: "nieuw" });
    expect(routePad({ naam: "nieuw" })).toBe("/nieuw");
    expect(routeVanPad("/nieuw/")).toEqual({ naam: "nieuw" });
  });

  test("de oude spelleiderspagina opent het dashboard", () => {
    expect(leesRoute("#/spelleider")).toEqual({ naam: "hub" });
    expect(routeVanPad("/spelleider/")).toEqual({ naam: "hub" });
  });

  test("maakt van een onbekende route geen crash", () => {
    expect(leesRoute("#/bestaat-niet")).toEqual({
      naam: "onbekend",
      pad: "/bestaat-niet",
    });
  });

  test("schrijft routes terug naar hash-paden", () => {
    expect(routePad({ naam: "tool", id: "timer" })).toBe("/tool/timer");
    expect(hashVoor({ naam: "pakket", id: "demo-1" })).toBe("#/pakket/demo-1");
  });
});

describe("sitepaden", () => {
  test("normaliseert een echte route met trailing slash", () => {
    expect(routeVanPad("/tool/timer/")).toEqual({ naam: "tool", id: "timer" });
    expect(routeVanPad("/help/")).toEqual({ naam: "help" });
  });

  test("accepteert index.html als statische pagina", () => {
    expect(routeVanPad("/tool/timer/index.html")).toEqual({
      naam: "tool",
      id: "timer",
    });
    expect(routeVanPad("/index.html")).toEqual({ naam: "hub" });
    expect(routeVanPad("/pq-widm.html")).toEqual({ naam: "hub" });
    expect(routeVanPad("/demo.widmpakket")).toEqual({ naam: "hub" });
  });

  test("werkt ook als de site in een submap staat", () => {
    expect(routeVanPad("/pq-widm/tool/timer/")).toEqual({
      naam: "tool",
      id: "timer",
    });
    expect(routeVanPad("/mijn-avond/help/")).toEqual({ naam: "help" });
  });

  test("geeft alleen echte pagina's een pad", () => {
    expect(statischePad({ naam: "help" })).toBe("/help");
    expect(statischePad({ naam: "hub" })).toBe("/");
    expect(statischePad({ naam: "pakket", id: "demo" })).toBeNull();
    expect(statischePad({ naam: "editor", deel: "abc" })).toBeNull();
    expect(statischePad({ naam: "editor" })).toBe("/editor");
  });

  test("koppelt elke optionele pagina aan zijn onderdeel", () => {
    expect(routeVereist("/help")).toBe("help");
    expect(routeVereist("/thema")).toBe("thema");
    expect(routeVereist("/tool/timer")).toBe("timer");
    expect(routeVereist("/instellingen")).toBeNull();
  });

  test("laat een onbekend pad eerlijk onbekend", () => {
    expect(routeVanPad("/geen-pagina/")).toEqual({
      naam: "onbekend",
      pad: "/geen-pagina",
    });
    expect(routeVanPad("/geen/pagina/")).toEqual({
      naam: "onbekend",
      pad: "/geen/pagina",
    });
  });
});
