import { test, expect, type Page } from "@playwright/test";
import { fileURLToPath } from "node:url";

const fixture = fileURLToPath(
  new URL(
    "../../examples/pakketten/de-verdwenen-burgemeester/demo.widm-pakket",
    import.meta.url,
  ),
);

async function kiesFixture(page: Page): Promise<void> {
  await page.locator('input[type="file"]').setInputFiles(fixture);
}

test.beforeEach(async ({ page }) => {
  await page.goto("/#/");
  await expect(
    page.getByRole("heading", { name: "Bereid je avond voor." }),
  ).toBeVisible();
});

test("annuleren start geen code en laat geen pakket achter", async ({ page }) => {
  await kiesFixture(page);

  const dialoog = page.getByRole("dialog");
  await expect(dialoog).toBeVisible();
  await expect(dialoog).toContainText(
    "Dit pakket bevat code. Vertrouw je het?",
  );

  await dialoog.getByRole("button", { name: "Annuleer" }).click();

  await expect(dialoog).toBeHidden();
  await expect(page.getByRole("status")).toContainText(
    "Niets geïmporteerd.",
  );
  await expect(page).toHaveURL(/#\/$/);
  await expect(page.locator("style[data-pakket-hash]")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Hallo-hulpmiddel" })).toHaveCount(0);
});

test("accepteren registreert de pakkettool en start hem in de view", async ({
  page,
}) => {
  await kiesFixture(page);

  const dialoog = page.getByRole("dialog");
  await expect(dialoog).toBeVisible();
  await dialoog.getByRole("button", { name: "Laad pakket" }).click();

  await expect(page).toHaveURL(/#\/pakket\//);
  await expect(
    page.getByRole("heading", { name: "De Verdwenen Burgemeester" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Hulpmiddelen uit code" }),
  ).toBeVisible();
  await expect(page.locator("style[data-pakket-hash]")).toHaveCount(1);

  await page.getByRole("link", { name: "Hallo-hulpmiddel" }).click();
  await expect(page).toHaveURL(/#\/tool\/hallo-tool$/);
  await expect(page.locator(".hallo-tool")).toContainText(
    "Hallo vanaf de pakketcode.",
  );
  await expect(page.locator(".hallo-tool")).toHaveCSS(
    "border-top-width",
    "1px",
  );
});
