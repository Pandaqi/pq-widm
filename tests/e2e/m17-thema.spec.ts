import { expect, test } from "@playwright/test";
import { seedSessie } from "./helpers";

test("een thema wisselen blijft na een herlaad", async ({ page }) => {
  test.setTimeout(90_000);
  page.setDefaultNavigationTimeout(60_000);
  await seedSessie(page);
  await page.goto("/thema/?als=spelleider", { waitUntil: "domcontentloaded" });
  await expect(
    page.getByRole("heading", { name: "Thema", level: 1 }),
  ).toBeVisible();

  const kaart = page
    .locator(".thema-kaart")
    .filter({ hasText: "Trol Ontwaakt" });
  await kaart.getByRole("button", { name: "Gebruik Trol Ontwaakt" }).click();
  await expect(kaart.getByText("Nu actief")).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(() => localStorage.getItem("pqwidm:v1:actief-thema")),
    )
    .toBe("trol-ontwaakt");

  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(
    page.getByRole("heading", { name: "Thema", level: 1 }),
  ).toBeVisible({ timeout: 15_000 });
  const na = page.locator(".thema-kaart").filter({ hasText: "Trol Ontwaakt" });
  await expect(na.getByText("Nu actief")).toBeVisible({ timeout: 15_000 });
  await expect(
    na.getByRole("button", { name: "Gebruik Trol Ontwaakt" }),
  ).toBeDisabled();
  const achtergrond = await page.evaluate(() =>
    getComputedStyle(document.documentElement)
      .getPropertyValue("--thema-achtergrond")
      .trim(),
  );
  expect(achtergrond).not.toBe("");
});
