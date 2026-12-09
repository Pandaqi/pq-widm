import { expect, test } from "@playwright/test";

test("een kapot pakket geeft een fout met regelnummer en laat de app staan", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  await page.locator('input[type="file"]').setInputFiles({
    name: "kapot.widm",
    mimeType: "text/plain",
    buffer: Buffer.from("dit is geen pakket"),
  });

  await expect(
    page.getByText(/is gelezen met een fout op regel 1/),
  ).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByText(/3 fouten/)).toBeVisible();
});
