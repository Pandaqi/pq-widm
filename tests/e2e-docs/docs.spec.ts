import { expect, test, type Page } from "@playwright/test";
import { readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";

function docsPaginas() {
  const gevonden: string[] = [];
  const loop = (map: string) => {
    for (const item of readdirSync(map, { withFileTypes: true })) {
      if (item.name.startsWith(".") || item.name === "public") continue;
      const pad = join(map, item.name);
      if (item.isDirectory()) {
        loop(pad);
      } else if (item.name.endsWith(".md")) {
        const url = relative("docs", pad)
          .split(sep)
          .join("/")
          .replace(/\.md$/, "")
          .replace(/(^|\/)index$/, "$1");
        gevonden.push(url === "" ? "." : url);
      }
    }
  };
  loop("docs");
  return gevonden.sort();
}

const paginas = docsPaginas();

async function openDocs(page: Page, pad: string) {
  const antwoord = await page.goto(pad);
  expect(antwoord?.status(), `status van ${pad}`).toBe(200);
  await page.waitForSelector(
    pad === "." ? ".VPHome" : ".vp-doc h1",
    { timeout: 20_000 },
  );
}

for (const pad of paginas) {
  test(`geen overloop op 320 pixels: ${pad}`, async ({ page }) => {
    await openDocs(page, pad);
    const overloop = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overloop, `overloop op ${pad}`).toBeLessThanOrEqual(1);
  });
}

test("de pagina is met het toetsenbord te bereiken", async ({ page }) => {
  await openDocs(page, "handleiding/snelstart");
  await page.keyboard.press("Tab");
  const eerste = await page.evaluate(() => {
    const actief = document.activeElement;
    return {
      tag: actief?.tagName ?? "",
      tekst: actief?.textContent?.trim() ?? "",
      href: actief?.getAttribute("href") ?? "",
    };
  });
  expect(eerste.tag).toBe("A");
  expect(eerste.href.startsWith("#")).toBe(true);
  expect(eerste.tekst.toLowerCase()).toContain("inhoud");
});

test("de cheatsheet past op één A4", async ({ page }) => {
  await openDocs(page, "handleiding/cheatsheet");
  await page.emulateMedia({ media: "print" });
  const print = await page.evaluate(() => ({
    pagina: document.querySelector(".cheatsheet-pagina") !== null,
    qr:
      document.querySelector(
        '.cheatsheet-pagina img[alt="QR-code naar de online handleiding"]',
      ) !== null,
  }));
  expect(print.pagina, "cheatsheet-pagina in print").toBe(true);
  expect(print.qr, "QR-code in print").toBe(true);

  const pdf = await page.pdf({ format: "A4" });
  const aantal = (pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) ?? [])
    .length;
  expect(aantal, "pagina's op A4").toBe(1);
});
