import { expect, test, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import {
  seedMolSessie,
  seedSessie,
  seedSpelleiderSessie,
  seedTimerSessie,
} from "./helpers";

const map = join(process.cwd(), "docs", "public", "screenshots");

/**
 * Deze test maakt de screenshots voor de documentatie. Hij draait alleen als je
 * hem met MAAK_SCREENSHOTS=1 start, zodat een gewone testrun de bestanden niet
 * steeds opnieuw schrijft.
 */
test.skip(
  process.env.MAAK_SCREENSHOTS !== "1",
  "alleen met MAAK_SCREENSHOTS=1",
);

test.beforeAll(() => {
  mkdirSync(map, { recursive: true });
});

/** Een schermafbeelding hoort geen focusrand van het toetsenbord te tonen. */
async function zonderFocus(page: Page): Promise<void> {
  await page.evaluate(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  });
  await expect(page.locator(":focus")).toHaveCount(0);
}

test("de hub met een geopend pakket", async ({ page }) => {
  await seedSessie(page);
  await page.goto("/");
  await expect(page.locator("h1").first()).toBeVisible();
  await zonderFocus(page);
  await page.screenshot({
    path: join(map, "hub.png"),
    animations: "disabled",
  });
});

test("de editor met de tekststand", async ({ page }) => {
  await page.goto("/editor");
  await expect(page.locator("h1").first()).toBeVisible();
  await zonderFocus(page);
  await page.screenshot({
    path: join(map, "editor.png"),
    animations: "disabled",
  });
});

test("de timer in het spelleiderpaneel", async ({ page }) => {
  await seedTimerSessie(page);
  await page.goto("/spelleider/?als=spelleider");
  const paneel = page.locator(".timer-paneel");
  await expect(
    paneel.getByRole("button", { name: "Start de timer" }),
  ).toBeVisible();
  await paneel.getByRole("button", { name: "Start de timer" }).click();
  await expect(
    paneel.getByRole("button", { name: "Stop de timer" }),
  ).toBeVisible();
  const popup = page.waitForEvent("popup");
  await paneel.getByRole("button", { name: "Projectie openen" }).click();
  const scherm = await popup;
  await expect(scherm.locator(".projectie")).toBeVisible({ timeout: 15_000 });
  await zonderFocus(page);
  await paneel.screenshot({
    path: join(map, "timer.png"),
    animations: "disabled",
  });
});

test("het draaiboek van de spelleider", async ({ page }) => {
  await seedSpelleiderSessie(page);
  await page.goto("/spelleider/?als=spelleider");
  const paneel = page.locator(".spelleider-paneel");
  await expect(
    paneel.getByRole("button", { name: "Start de spelleider" }),
  ).toBeVisible();
  await paneel.getByRole("button", { name: "Start de spelleider" }).click();
  await expect(
    paneel.getByRole("heading", { name: "Draaiboek", exact: true }),
  ).toBeVisible();
  await paneel.locator(".draaiboek").scrollIntoViewIfNeeded();
  await page.waitForTimeout(150);
  await zonderFocus(page);
  await page.screenshot({
    path: join(map, "spelleider.png"),
    animations: "disabled",
  });
});

test("het molpaneel met de rolcodes", async ({ page }) => {
  await seedMolSessie(page);
  await page.goto("/spelleider/?als=spelleider");
  const paneel = page.locator(".mol-paneel");
  await expect(
    paneel.getByRole("button", { name: "Start de mol" }),
  ).toBeVisible();
  await paneel.getByRole("button", { name: "Start de mol" }).click();
  await expect(
    paneel.getByRole("button", { name: "Codes tonen" }),
  ).toBeVisible();
  await page.evaluate(() => window.scrollBy(0, -90));
  await page.waitForTimeout(150);
  await zonderFocus(page);
  await page.screenshot({
    path: join(map, "mol.png"),
    animations: "disabled",
  });
});
