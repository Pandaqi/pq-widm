import { expect, test } from "@playwright/test";
import {
  seedAlleenLokaal,
  seedTestSessie,
  seedTimerSessie,
} from "./helpers";

test("een dubbele kleine kop verdwijnt en een andere kleine kop blijft", async ({
  page,
}) => {
  await seedAlleenLokaal(page);
  await page.goto("/");

  await page.locator("main").evaluate((main) => {
    main.insertAdjacentHTML(
      "beforeend",
      `
        <section id="e2e-paneel-gelijk">
          <div class="paneel-kop">
            <span class="meta">Test · resultaten</span>
            <h2>Test resultaten</h2>
          </div>
          <p>Inhoud van het paneel.</p>
        </section>
        <section id="e2e-paneel-anders">
          <div class="paneel-kop">
            <span class="meta">Iets anders</span>
            <h2>Een aparte titel</h2>
          </div>
          <p>Nog meer inhoud.</p>
        </section>
      `,
    );
  });

  const gelijk = page.locator("#e2e-paneel-gelijk");
  const anders = page.locator("#e2e-paneel-anders");

  await expect(gelijk.locator(".paneel-inklap")).toBeVisible();
  await expect(gelijk.locator(".meta")).toBeHidden();
  await expect(gelijk.getByRole("heading", { name: "Test resultaten" })).toBeVisible();
  await expect(anders.locator(".meta")).toBeVisible();
  await expect(
    anders.getByRole("heading", { name: "Een aparte titel" }),
  ).toBeVisible();
});

test("een paneel met een header.kop klapt in met een pijl omhoog en omlaag", async ({
  page,
}) => {
  await seedTestSessie(page);
  await page.goto("/spelleider/?als=spelleider");

  const paneel = page.locator(".test-paneel");
  const knop = paneel.locator(".paneel-inklap");
  const start = paneel.getByRole("button", { name: "Start de test" });

  await expect(knop).toBeVisible();
  await expect(knop).toHaveAttribute("aria-expanded", "true");
  await expect(knop).toHaveText("▲");
  await expect(start).toBeVisible();

  await knop.click();
  await expect(knop).toHaveAttribute("aria-expanded", "false");
  await expect(knop).toHaveText("▼");
  await expect(start).toBeHidden();

  await knop.click();
  await expect(knop).toHaveAttribute("aria-expanded", "true");
  await expect(knop).toHaveText("▲");
  await expect(start).toBeVisible();
});

test("de spelleider toont alleen panelen die in het pakket staan", async ({
  page,
}) => {
  await seedTimerSessie(page);
  await page.goto("/spelleider/?als=spelleider");

  await expect(page.locator(".timer-paneel")).toBeVisible();
  await expect(page.locator(".herinneringen")).toBeVisible();

  for (const selector of [
    ".spelleider-paneel",
    ".hq-paneel",
    ".schermen-paneel",
    ".test-paneel",
    ".code-paneel",
    ".mol-paneel",
    ".portofoon-paneel",
    ".executie-paneel",
  ]) {
    await expect(page.locator(selector)).toHaveCount(0);
  }
});

test("de panelen met pijl passen op 320 pixels", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await seedTimerSessie(page);
  await page.goto("/spelleider/?als=spelleider");

  const paneel = page.locator(".timer-paneel");
  const knop = paneel.locator(".paneel-inklap");
  await expect(knop).toBeVisible();
  await knop.click();
  await expect(paneel).toHaveClass(/is-ingeklapt/);

  const overloop = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overloop).toBeLessThanOrEqual(1);
});
