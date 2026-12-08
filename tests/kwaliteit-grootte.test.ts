import { describe, expect, test } from "bun:test";
import {
  BUDGETTEN,
  PLAFONDS,
  beoordeelGrootte,
  formatteerGrootte,
  isToolChunk,
  ontbrekendeArtefacten,
} from "../src/core/kwaliteit/grootte";

describe("de groottebudgetten", () => {
  test("een build binnen de budgetten levert geen fouten", () => {
    const fouten = beoordeelGrootte({
      shellGzipBytes: 80 * 1024,
      toolChunks: [{ naam: "timer", gzipBytes: 20 * 1024 }],
      singleBytes: 2 * 1024 * 1024,
    });
    expect(fouten).toEqual([]);
  });

  test("exact op het budget is nog goed", () => {
    const fouten = beoordeelGrootte({
      shellGzipBytes: BUDGETTEN.shellGzip,
      toolChunks: [{ naam: "timer", gzipBytes: BUDGETTEN.toolChunkGzip }],
      singleBytes: BUDGETTEN.single,
    });
    expect(fouten).toEqual([]);
  });

  test("een te grote shell noemt het budget en de meting", () => {
    const fouten = beoordeelGrootte({
      shellGzipBytes: 120 * 1024,
      toolChunks: [],
      singleBytes: 1024,
    });
    expect(fouten).toHaveLength(1);
    expect(fouten[0]).toContain("100");
    expect(fouten[0]).toContain("120");
    expect(fouten[0]).toContain("shell");
  });

  test("een te grote toolchunk wordt per chunk gemeld", () => {
    const fouten = beoordeelGrootte({
      shellGzipBytes: 1024,
      toolChunks: [
        { naam: "timer", gzipBytes: 31 * 1024 },
        { naam: "code", gzipBytes: 10 * 1024 },
      ],
      singleBytes: 1024,
    });
    expect(fouten).toHaveLength(1);
    expect(fouten[0]).toContain("timer");
  });

  test("te veel toolchunks boven het budget worden allemaal gemeld", () => {
    const fouten = beoordeelGrootte({
      shellGzipBytes: 1024,
      toolChunks: [
        { naam: "timer", gzipBytes: 31 * 1024 },
        { naam: "code", gzipBytes: 32 * 1024 },
      ],
      singleBytes: 1024,
    });
    expect(fouten).toHaveLength(2);
  });

  test("een te groot los bestand noemt de bovengrens", () => {
    const fouten = beoordeelGrootte({
      shellGzipBytes: 1024,
      toolChunks: [],
      singleBytes: 3 * 1024 * 1024,
    });
    expect(fouten).toHaveLength(1);
    expect(fouten[0]).toContain("2,5");
  });

  test("het plafond laat een gegroeide maar begrensde shell door", () => {
    const meting = {
      shellGzipBytes: 182 * 1024,
      toolChunks: [],
      singleBytes: 2 * 1024 * 1024,
    };
    expect(beoordeelGrootte(meting, BUDGETTEN)).not.toEqual([]);
    expect(beoordeelGrootte(meting, PLAFONDS)).toEqual([]);
  });

  test("herkent toolchunks en niet de gedeelde brokken", () => {
    expect(isToolChunk("TimerView-abc123")).toBe(true);
    expect(isToolChunk("ToolRoute-abc123")).toBe(true);
    expect(isToolChunk("main-abc123")).toBe(false);
    expect(isToolChunk("index-abc123")).toBe(false);
    expect(isToolChunk("browser-abc123")).toBe(false);
    expect(isToolChunk("Editor-abc123")).toBe(false);
    expect(isToolChunk("Thema-abc123")).toBe(false);
    expect(isToolChunk("FooView-abc123")).toBe(true);
  });

  test("eist alle artefacten voordat de gate meet", () => {
    expect(
      ontbrekendeArtefacten({
        shell: true,
        chunks: true,
        toolChunks: 7,
        single: true,
      }),
    ).toEqual([]);

    const fouten = ontbrekendeArtefacten({
      shell: false,
      chunks: false,
      toolChunks: 0,
      single: false,
    });
    expect(fouten).toHaveLength(3);
    expect(fouten.join(" ")).toContain("dist/app.js");
    expect(fouten.join(" ")).toContain("dist/chunks");
    expect(fouten.join(" ")).toContain("dist/pq-widm.html");
  });

  test("een lege chunkmap is geen groene gate", () => {
    const fouten = ontbrekendeArtefacten({
      shell: true,
      chunks: true,
      toolChunks: 0,
      single: true,
    });
    expect(fouten).toHaveLength(1);
    expect(fouten[0]).toContain("geen toolchunks");
  });

  test("formatteert bytes leesbaar", () => {
    expect(formatteerGrootte(0)).toBe("0,0 kB");
    expect(formatteerGrootte(1024)).toBe("1,0 kB");
    expect(formatteerGrootte(1024 * 1024)).toBe("1,0 MB");
  });
});
