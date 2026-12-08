import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

const docs = readFileSync(
  new URL("../docs/pakketten.md", import.meta.url),
  "utf8",
).toLowerCase();

describe("documentatie over pakketten", () => {
  test("legt het zipformaat uit", () => {
    expect(docs).toContain(".widm-pakket");
    expect(docs).toContain("pakket.widm");
    expect(docs).toContain("code/main.js");
    expect(docs).toContain("thema/");
    expect(docs).toContain("beelden/");
    expect(docs).toContain("leesmij");
  });

  test("legt de code-API uit en linkt naar de architectuur", () => {
    expect(docs).toContain("app.addtool");
    expect(docs).toContain("app.override");
    expect(docs).toContain("app.css");
    expect(docs).toContain("01-architectuur");
    expect(docs).toContain("pakketcode");
  });

  test("legt de vertrouwensvraag en de grenzen uit", () => {
    expect(docs).toContain("vertrouw");
    expect(docs).toContain("10 mb");
    expect(docs).toContain("40 mb");
    expect(docs).toContain("offline");
  });

  test("begint met wat de lezer wil doen", () => {
    const eerste = docs.split("\n").slice(0, 12).join(" ");
    expect(eerste).toContain("pakket");
    expect(eerste).not.toContain("npm");
    expect(eerste).not.toContain("bun run");
  });
});
