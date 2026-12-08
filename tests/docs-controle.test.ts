import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { FORMAAT_TOOLS } from "../src/core/widm";
import { controleerDocs, slugify } from "../scripts/controleer-docs";
import { QR_DOEL, genereerCheatsheetQr } from "../scripts/maak-cheatsheet-qr";

const wortel = resolve(import.meta.dir, "..");
const docs = join(wortel, "docs");

function lees(pad: string): string {
  return readFileSync(join(docs, pad), "utf8");
}

function vindMarkdownBestanden(map: string): string[] {
  const uit: string[] = [];
  for (const naam of readdirSync(map, { withFileTypes: true })) {
    if (naam.name === ".vitepress" || naam.name === "public") continue;
    const pad = join(map, naam.name);
    if (naam.isDirectory()) uit.push(...vindMarkdownBestanden(pad));
    else if (naam.name.endsWith(".md")) uit.push(pad);
  }
  return uit;
}

describe("docs-controle", () => {
  test("geen dode relatieve links en geen ontbrekende ankers", () => {
    const uitkomst = controleerDocs(wortel);
    const regels = uitkomst.problemen.map(
      (probleem) =>
        `${probleem.bestand}${probleem.regel ? `:${probleem.regel}` : ""} ${probleem.melding}`,
    );
    expect(regels).toEqual([]);
  });

  test("de controle dekt alle tools, voorbeelden en links", () => {
    const uitkomst = controleerDocs(wortel);
    expect(uitkomst.tools.map((tool) => tool.id).sort()).toEqual(
      FORMAAT_TOOLS.map((tool) => tool.id).sort(),
    );
    expect(uitkomst.voorbeelden).toBeGreaterThanOrEqual(FORMAAT_TOOLS.length);
    expect(uitkomst.links).toBeGreaterThan(50);
  });

  test("elke tool met een schema heeft een manualpagina met alle sleutels", () => {
    for (const tool of FORMAAT_TOOLS) {
      const pagina = join(wortel, "docs", "tools", `${tool.id}.md`);
      const handleiding = join(wortel, "docs", "handleiding", `${tool.id}.md`);
      const bestand = existsSync(pagina) ? pagina : handleiding;
      expect(existsSync(bestand), `manualpagina voor ${tool.id}`).toBe(true);
      const tekst = readFileSync(bestand, "utf8").toLowerCase();
      for (const sleutel of Object.keys(tool.schema.sleutels)) {
        expect(tekst, `${tool.id} noemt ${sleutel}`).toContain(
          sleutel.toLowerCase(),
        );
      }
    }
  });

  test("een anker met hoofdletters, backticks en een pijl klopt", () => {
    expect(slugify("### `# Pakket`")).toBe("pakket");
    expect(slugify("M01 · Architectuur en skelet")).toBe(
      "m01-·-architectuur-en-skelet",
    );
    expect(slugify("Het `.widm`-formaat")).toBe("het-widm-formaat");
    expect(slugify("Record: Vraag")).toBe("record-vraag");
  });
});

describe("cheatsheet", () => {
  const cheatsheet = lees("handleiding/cheatsheet.md");

  test("bevat de blokken, de basisregel, lijsten en tekstblokken", () => {
    for (const woord of [
      "# Pakket",
      "# Spelers",
      "# Mol",
      "# Opdrachten",
      "### ",
      "#### ",
      "Sleutel => Waarde",
      "|",
      ">",
    ]) {
      expect(cheatsheet).toContain(woord);
    }
  });

  test("bevat de belangrijkste sneltoetsen", () => {
    for (const toets of ["Spatie", "Ctrl", "B", "P", "1", "7"]) {
      expect(cheatsheet).toContain(toets);
    }
  });

  test("verwijst naar een werkende QR-code", () => {
    expect(cheatsheet).toMatch(/!\[[^\]]+\]\(\/cheatsheet-qr\.svg\)/);
    const qr = readFileSync(join(docs, "public", "cheatsheet-qr.svg"), "utf8");
    expect(qr).toContain("<svg");
    expect(qr).toContain("viewBox");
  });

  test("de QR-code is gemaakt van de docs-url", async () => {
    expect(QR_DOEL).toMatch(/^https:\/\//);
    const qr = readFileSync(join(docs, "public", "cheatsheet-qr.svg"), "utf8");
    expect(qr).toBe(await genereerCheatsheetQr());
  });

  test("heeft een A4-printstijl in zwart-wit", () => {
    const css = readFileSync(
      join(docs, ".vitepress", "theme", "cheatsheet.css"),
      "utf8",
    );
    expect(css).toContain("@media print");
    expect(css).toContain("size: A4");
    expect(css).toContain("cheatsheet-pagina");
    expect(css.toLowerCase()).not.toContain("rgb(");
  });
});

describe("noodoplossingen", () => {
  const pagina = lees("handleiding/noodoplossingen.md");
  const rijen = pagina
    .split(/\r?\n/)
    .filter(
      (regel) =>
        regel.startsWith("|") &&
        !/^\|\s*-+/.test(regel) &&
        !regel.includes("Symptoom"),
    );

  test("de symptoomtabel dekt minstens tien problemen", () => {
    expect(rijen.length).toBeGreaterThanOrEqual(10);
  });

  test("elke rij noemt een oorzaak en een oplossing", () => {
    for (const rij of rijen) {
      const cellen = rij.split("|").filter((cel) => cel.trim().length > 0);
      expect(cellen.length, rij).toBeGreaterThanOrEqual(3);
    }
  });

  test("de pagina linkt naar de handleiding", () => {
    expect(pagina).toContain("/handleiding/snelstart");
    expect(pagina).toContain("/handleiding/veelgestelde-vragen");
  });
});

describe("docs.md is opgesplitst", () => {
  const stub = readFileSync(join(wortel, "docs.md"), "utf8");

  test("de stub is kort en verwijst naar de nieuwe startpagina", () => {
    expect(stub.length).toBeLessThan(1200);
    expect(stub).toContain("docs/index.md");
    expect(stub).toContain("docs/visie.md");
    expect(stub).not.toContain("@TODO");
  });

  test("de visie staat in een eigen pagina", () => {
    const visie = lees("visie.md");
    expect(visie.length).toBeGreaterThan(800);
    expect(visie.toLowerCase()).toContain("waarom");
    expect(visie.toLowerCase()).toContain("trystero");
    expect(visie).not.toContain("@TODO");
  });
});

describe("versie en changelog", () => {
  const changelog = lees("changelog.md");
  const pakket = JSON.parse(
    readFileSync(join(wortel, "package.json"), "utf8"),
  ) as { version: string };

  test("de changelog noemt de app-versie en de formaatversie", () => {
    expect(changelog).toContain(pakket.version);
    expect(changelog).toContain("Formaatversie 1");
  });

  test("de changelog is gebruikersgericht", () => {
    expect(changelog.toLowerCase()).toContain("wat er nieuw is");
    expect(changelog).not.toContain("@TODO");
  });
});

describe("screenshots", () => {
  const map = join(docs, "public", "screenshots");

  test("er zijn screenshots uit de echte app", () => {
    expect(existsSync(map)).toBe(true);
    const beelden = readdirSync(map).filter((naam) => naam.endsWith(".png"));
    expect(beelden.length).toBeGreaterThanOrEqual(3);
  });

  test("elke screenshot heeft alt-tekst en een bestaand bestand", () => {
    let verwijzingen = 0;
    for (const bestand of vindMarkdownBestanden(docs)) {
      const tekst = readFileSync(bestand, "utf8");
      const regex = /!\[([^\]]*)\]\((\/screenshots\/[^)]+)\)/g;
      let match: RegExpExecArray | null;
      while ((match = regex.exec(tekst))) {
        verwijzingen += 1;
        expect(match[1]?.trim().length ?? 0, bestand).toBeGreaterThan(3);
        const naam = match[2]!.replace("/screenshots/", "");
        expect(existsSync(join(map, naam)), match[2]!).toBe(true);
      }
    }
    expect(verwijzingen).toBeGreaterThanOrEqual(3);
  });
});

describe("pakketcode en thema's", () => {
  const pagina = lees("handleiding/eigen-code.md");

  test("legt de API uit met een eigen tool en een eigen scherm", () => {
    for (const woord of [
      "app.addTool",
      "app.addScreen",
      "app.override",
      "app.css",
      "app.load",
      "ctx.waarden",
    ]) {
      expect(pagina).toContain(woord);
    }
  });

  test("waarschuwt dat eigen CSS het contrast kan breken", () => {
    expect(pagina.toLowerCase()).toContain("contrast");
    expect(pagina).toContain("thema.css");
  });
});

describe("vitepress-navigatie", () => {
  const config = lees(".vitepress/config.ts");

  test("de nieuwe pagina's staan in de navigatie", () => {
    for (const link of [
      "/handleiding/cheatsheet",
      "/handleiding/noodoplossingen",
      "/handleiding/eigen-code",
      "/changelog",
      "/visie",
    ]) {
      expect(config).toContain(link);
    }
  });
});
