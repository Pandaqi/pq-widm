import { expect, test } from "@playwright/test";
import { seedAlleenLokaal } from "./helpers";

const WIDM_TEKST = `# Pakket
Naam => Tekstavond
Thema => basis

# Spelers
## Tiamo
## Noor

# Mol
## Noor

# Opdrachten
## De avond
### Timer
Duur => 5m
`;

test("een .txt-bestand met WIDM-syntax opent als pakket", async ({ page }) => {
  await seedAlleenLokaal(page);
  await page.goto("/");

  await page.locator('input[type="file"]').setInputFiles({
    name: "tekstavond.txt",
    mimeType: "text/plain",
    buffer: Buffer.from(WIDM_TEKST),
  });

  await expect(
    page.getByRole("heading", { level: 1, name: "Tekstavond", exact: true }),
  ).toBeVisible();
  await expect(page.getByText("Tiamo", { exact: true }).first()).toBeVisible();
});
