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

test("de home gebruikt de nieuwe banner en tooliconen", async ({ page }) => {
  await openDocs(page, ".");
  const banner = page.getByAltText(
    "PQ WIDM. Bereid je avond voor, met een vingerafdruk.",
  );
  await expect(banner).toBeVisible();
  const gegevens = await banner.evaluate((beeld: HTMLImageElement) => ({
    src: beeld.getAttribute("src"),
    breedte: beeld.naturalWidth,
    verhouding: beeld.naturalHeight / beeld.naturalWidth,
  }));
  expect(gegevens.src, "banner is een eigen bestand").toContain(
    "banner-widm.svg",
  );
  expect(gegevens.breedte, "banner is geladen").toBeGreaterThan(0);
  expect(gegevens.verhouding, "banner heeft de nieuwe maat").toBeCloseTo(
    0.4,
    2,
  );
  await expect(page.locator(".pq-tool-iconen li")).toHaveCount(12);
  await expect(page.locator(".pq-tool-iconen svg")).toHaveCount(12);
});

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
