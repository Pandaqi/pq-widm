import { expect, test, type Page } from "@playwright/test";
import {
  KAMER,
  MEDIA_WIDM,
  seedAlleenLokaal,
  seedMediaSessie,
} from "./helpers";

async function geenOverloop(page: Page, waar: string): Promise<void> {
  const overloop = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overloop, `overloop bij ${waar}`).toBeLessThanOrEqual(1);
}

test("de media-tool start, pauzeert en toont de momenten", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await seedMediaSessie(page);

  await page.goto("/tool/media");
  await expect(
    page.getByRole("heading", { name: "De opening", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Controleer dit voor je start" }),
  ).toBeVisible();
  await expect(
    page.getByText("media/leader.mp4", { exact: false }).first(),
  ).toBeVisible();
  await expect(page.getByRole("img", { name: "Nog geen leader" })).toBeVisible();

  await page.getByRole("button", { name: "Start", exact: true }).click();
  await expect(page.getByText(/Speelt/)).toBeVisible();

  await page.getByRole("button", { name: "Pauze" }).click();
  await expect(page.getByText("De media staat op pauze.")).toBeVisible();
  await page.getByRole("button", { name: "Hervat" }).click();
  await expect(page.getByText(/Speelt/)).toBeVisible();

  await page.getByRole("button", { name: "Zwart" }).click();
  await expect(page.getByText("Het scherm staat op zwart.")).toBeVisible();
  await expect(page.locator(".stage.zwart")).toHaveCount(1);
  await expect(page.getByText("ZWART SCHERM")).toHaveCount(0);
  await page.getByRole("button", { name: "Beeld terug" }).click();

  const zwartKnop = page.getByRole("button", { name: "Zwart" });
  await zwartKnop.focus();
  await page.keyboard.press("Space");
  await expect(
    page.getByRole("button", { name: "Beeld terug" }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Space");
  await expect(zwartKnop).toHaveAttribute("aria-pressed", "false");

  await page.getByRole("button", { name: "Volgende" }).click();
  await expect(
    page.getByText("Een gesloten envelop", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("media/foto/brief.webp", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Sluit moment" }).click();
  await expect(page.getByRole("img", { name: "Nog geen leader" })).toBeVisible();

  await page.getByRole("button", { name: "Rood", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Rood", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");

  await page.getByRole("button", { name: "Volgende" }).click();
  await page.keyboard.press("1");
  await expect
    .poll(() =>
      page.locator(".stage").evaluate(
        (element) => getComputedStyle(element).backgroundColor,
      ),
    )
    .toBe("rgb(127, 29, 29)");
  await page.keyboard.press("2");
  await expect
    .poll(() =>
      page.locator(".stage").evaluate(
        (element) => getComputedStyle(element).backgroundColor,
      ),
    )
    .toBe("rgb(20, 83, 45)");
  await geenOverloop(page, "de media-tool op 1280 pixels");
});

test("een tweede venster toont de presentatie en volgt de host", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await seedMediaSessie(page);
  await page.goto("/tool/media");

  const belofte = page.waitForEvent("popup");
  await page.getByRole("button", { name: "Open tweede venster" }).click();
  const scherm = await belofte;
  await expect(scherm).toHaveURL(/scherm=1/);
  await expect(scherm.locator(".projectie-balk")).toBeVisible();
  await expect(
    scherm.getByRole("button", { name: "Volledig scherm" }),
  ).toBeVisible();
  await expect(scherm.locator(".site-header")).toBeHidden();
  await expect(scherm.locator(".site-footer")).toBeHidden();
  await expect(scherm.getByRole("img", { name: "Nog geen leader" })).toBeVisible();
  await expect(
    scherm.getByRole("heading", { name: "De opening", exact: true }),
  ).toHaveCount(0);

  await page.getByRole("button", { name: "Start", exact: true }).click();
  await expect(scherm.locator(".projectie-balk").getByText(/Speelt/)).toBeVisible();

  await page.getByRole("button", { name: "Volgende" }).click();
  await expect(
    scherm.getByText("Een gesloten envelop", { exact: true }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Zwart" }).click();
  await expect(scherm.locator(".projectie-balk")).toBeHidden();
  await page.getByRole("button", { name: "Beeld terug" }).click();
  await expect(scherm.locator(".projectie-balk")).toBeVisible();

  await page.getByRole("button", { name: "Rood", exact: true }).click();
  await expect
    .poll(() =>
      scherm.locator(".stage").evaluate(
        (element) => getComputedStyle(element).backgroundColor,
      ),
    )
    .toBe("rgb(127, 29, 29)");

  const dicht = scherm.waitForEvent("close");
  await page.getByRole("button", { name: "Sluit tweede venster" }).click();
  await dicht;
  await expect(
    page.getByRole("button", { name: "Open tweede venster" }),
  ).toBeVisible();
  await geenOverloop(page, "de media-tool met een tweede venster");
});

test("de presentatie is leesbaar op 1920 bij 1080", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await seedMediaSessie(page);
  await page.goto("/tool/media");

  await page.getByRole("button", { name: "Volgende" }).click();
  await page.getByRole("button", { name: "Volgende" }).click();
  await expect(
    page.getByRole("heading", { name: "De uitslag", exact: true }),
  ).toBeVisible();
  const grootte = await page
    .locator(".uitslag h3")
    .evaluate((element) => parseFloat(getComputedStyle(element).fontSize));
  expect(grootte).toBeGreaterThanOrEqual(60);
  await geenOverloop(page, "de media-tool op 1920 pixels");

  await page.getByRole("button", { name: "Volledig scherm" }).click();
  await expect
    .poll(() => page.evaluate(() => document.fullscreenElement !== null))
    .toBe(true);
});

test("een automatische start wacht op één klik", async ({ page }) => {
  await seedMediaSessie(
    page,
    MEDIA_WIDM.replace("Automatisch => Nee", "Automatisch => Ja"),
  );
  await page.goto("/tool/media");

  await expect(
    page.getByText("De browser wacht op één klik. Druk op Start met geluid."),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Start met geluid" }),
  ).toBeVisible();
  await expect(page.getByText(/Speelt/)).toHaveCount(0);

  await page.getByRole("button", { name: "Start met geluid" }).click();
  await expect(page.getByText(/Speelt/)).toBeVisible();
});
