import { expect, test, type Page } from "@playwright/test";
import * as h from "./helpers";

/** Elk scherm met een titel begint hetzelfde en blijft rustig. */
const SCHERMEN: [string, string, ((page: Page) => Promise<unknown>)?][] = [
  ["spellen", "/tool/spellen", (p) => h.seedSpellenSessie(p)],
  ["productie", "/tool/productie", h.seedProductieSessie],
  ["media", "/tool/media", (p) => h.seedMediaSessie(p)],
  ["molboekje", "/tool/molboekje", h.seedMolSessie],
  ["timer", "/tool/timer/?als=spelleider", (p) => h.seedTimerSessie(p)],
  ["code", "/tool/code/?als=spelleider", (p) => h.seedCodeSessie(p)],
  ["portofoon", "/tool/portofoon", h.seedPortofoonSessie],
  ["hoofdkwartier", "/tool/hoofdkwartier", h.seedHoofdkwartierSessie],
  ["mol", "/tool/mol", h.seedMolSessie],
  ["biecht", "/tool/biecht"],
  ["hints", "/tool/hints"],
  ["knop", "/tool/knop"],
  ["speurtocht", "/tool/speurtocht"],
  ["foto", "/tool/foto"],
  ["video", "/tool/video"],
  ["opdrachten", "/tool/opdrachten"],
  ["mijn rol", "/#/rol"],
  ["onbekende pagina", "/#/bestaat-niet"],
];

for (const [naam, pad, seed] of SCHERMEN) {
  test(`${naam}: toneelkop, rustige afstanden en past op 320 pixels`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 850 });
    await h.seedAllePanelen(page);
    await seed?.(page);
    await page.goto(pad);
    await expect(page.locator("main .pagina-toneel h1")).toBeVisible();

    // De lege ruimte direct onder de kop, tot wat er als eerste onder staat.
    const onderKop = await page.locator("main .pagina-toneel").first().evaluate((kop) => {
      const onder = kop.getBoundingClientRect().bottom;
      for (let buur = kop.nextElementSibling; buur; buur = buur.nextElementSibling) {
        const vak = buur.getBoundingClientRect();
        if (vak.height > 0) return Math.round(vak.top - onder);
      }
      return 0;
    });
    expect(onderKop).toBeLessThanOrEqual(44);
    // Eén kader om een taak: de kop zit niet in een eigen wit vlak.
    const omlijst = await page.locator("main .pagina-toneel").first().evaluate((kop) => {
      for (let ouder = kop.parentElement; ouder && ouder.tagName !== "MAIN"; ouder = ouder.parentElement) {
        if (parseFloat(getComputedStyle(ouder).borderTopWidth) > 0) return ouder.className;
      }
      return "";
    });
    expect(omlijst).toBe("");

    await page.setViewportSize({ width: 320, height: 850 });
    const overloop = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overloop).toBeLessThanOrEqual(0);
  });
}

test("panelen op een toolpagina staan niet dubbel ver uit elkaar", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 850 });
  await h.seedAllePanelen(page);
  for (const [pad, seed] of [
    ["/tool/spellen", (p: Page) => h.seedSpellenSessie(p)],
    ["/tool/media", (p: Page) => h.seedMediaSessie(p)],
  ] as const) {
    await seed(page);
    await page.goto(pad);
    await expect(page.locator("main .pagina-toneel h1")).toBeVisible();
    const grootste = await page.evaluate(() => {
      const vakken = [...document.querySelectorAll("main section:has(> .paneel-kop)")]
        .filter((vlak) => !vlak.parentElement?.closest("section:has(> .paneel-kop)"))
        .map((vlak) => vlak.getBoundingClientRect());
      const ruimtes = vakken
        .slice(1)
        .map((vak, index) => vak.top - vakken[index]!.bottom)
        .filter((ruimte) => ruimte >= 0);
      return Math.max(0, ...ruimtes);
    });
    expect(grootste, pad).toBeLessThanOrEqual(44);
  }
});
