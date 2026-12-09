import { expect, test } from "@playwright/test";
import { seedSessie } from "./helpers";

/**
 * De printcontrole uit M17. De app gebruikt op papier altijd het papierpalet,
 * verbergt de sitechrome en houdt blokken heel. De echte print op papier en
 * de QR-scan met twee telefoons blijven handmatige releasecontroles.
 */

test("de printstand is A4, zonder chrome en zonder donkere vlakken", async ({
  page,
}) => {
  await seedSessie(page);
  await page.goto("/");
  await page.emulateMedia({ media: "print" });

  await expect(page.locator(".site-header")).toBeHidden();
  await expect(page.locator(".site-footer")).toBeHidden();
  await expect(page.locator(".skip-link")).toBeHidden();

  const heeftA4 = await page.evaluate(() =>
    [...document.styleSheets].some((stijlblad) => {
      try {
        return [...stijlblad.cssRules].some(
          (regel) =>
            regel.cssText.startsWith("@page") &&
            regel.cssText.toLowerCase().includes("a4"),
        );
      } catch {
        return false;
      }
    }),
  );
  expect(heeftA4, "de printstand noemt A4").toBe(true);

  const achtergrond = await page
    .locator("body")
    .evaluate((element) => getComputedStyle(element).backgroundColor);
  const isLicht = (kleur: string): boolean => {
    const waarden = kleur.match(/\d+(\.\d+)?/g)?.map(Number) ?? [];
    const [rood = 255, groen = 255, blauw = 255] = waarden;
    return (rood + groen + blauw) / 3 > 200;
  };
  expect(isLicht(achtergrond), `papierkleur ${achtergrond}`).toBe(true);

  const knopAchtergrond = await page
    .locator(".knop")
    .first()
    .evaluate((element) => getComputedStyle(element).backgroundColor);
  expect(
    knopAchtergrond === "rgba(0, 0, 0, 0)" || isLicht(knopAchtergrond),
    `knopkleur ${knopAchtergrond}`,
  ).toBe(true);

  await page.setViewportSize({ width: 320, height: 800 });
  const overloop = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overloop).toBeLessThanOrEqual(1);
});
