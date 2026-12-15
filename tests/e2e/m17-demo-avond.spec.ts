import { expect, test } from "@playwright/test";
import { gevaarContrast, openPaneel, seedAllePanelen } from "./helpers";

/**
 * De demo-avond uit M17, van hub tot afronden. De test gebruikt het
 * meegeleverde demopakket, doorloopt de startwizard en draait daarna de
 * eerste opdracht met de timer en de code. De test- en executiestappen hebben
 * hun eigen browserflows in m06 en m08.
 */
test("de demo-avond start, speelt de eerste opdracht en sluit af", async ({
  page,
}) => {
  await seedAllePanelen(page);
  await page.goto("/");
  await openPaneel(page, "Galerij");

  const galerij = page.getByRole("region", { name: "Galerij" });
  await galerij
    .getByRole("article")
    .filter({ hasText: "De Verdwenen Burgemeester" })
    .getByRole("button", { name: "Start", exact: true })
    .click();

  const dialoog = page.getByRole("dialog");
  await expect(dialoog).toContainText("Dit pakket bevat code");
  await dialoog.getByRole("button", { name: "Laad pakket" }).click();

  await expect(
    page.getByRole("heading", { name: "Start de avond" }),
  ).toBeVisible();
  for (let stap = 1; stap < 5; stap += 1) {
    await page.getByRole("button", { name: "Volgende" }).click();
  }
  await expect(page.getByText("Alles klopt.")).toBeVisible();
  // De controle laat zien wat er per opdracht klaarstaat.
  await expect(
    page.getByRole("heading", { name: "Opdrachten", exact: true }),
  ).toBeVisible();
  await expect(page.getByText("Timer, Code", { exact: false })).toBeVisible();
  await page.getByRole("button", { name: "Start avond" }).click();

  await expect(
    page.getByRole("heading", { name: "De avond" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Start de spelleider" }).click();
  await expect(
    page.getByRole("heading", { name: "Draaiboek", exact: true }),
  ).toBeVisible();

  const eerste = page.locator(".draaiboek li", {
    hasText: "Het gemeentehuis",
  });
  await eerste.getByRole("button", { name: "Start", exact: true }).click();
  await expect(eerste).toContainText("Bezig");

  const timerPaneel = page.locator(".timer-paneel");
  await expect(
    timerPaneel.getByRole("button", { name: "Stop de timer" }),
  ).toBeVisible();
  await timerPaneel.getByRole("button", { name: "Stop de timer" }).click();

  const codePaneel = page.locator(".code-paneel");
  await codePaneel.getByRole("button", { name: "Start de code" }).click();
  await expect(
    codePaneel.getByRole("button", { name: "Stop de code" }),
  ).toBeVisible();
  await expect(codePaneel).toContainText("Voer de code van het hek in.");

  await page.goto("/");
  page.once("dialog", (dialog) => void dialog.accept());
  await expect(
    page.locator(".dashboard").getByRole("button", {
      name: "Rond de avond af",
    }),
  ).toBeVisible();
  await page
    .locator(".dashboard")
    .getByRole("button", { name: "Rond de avond af" })
    .click();
  await expect(
    page.getByRole("heading", { name: "Nabespreken", level: 1 }),
  ).toBeVisible();
  await expect(page.locator(".modus-chip")).toContainText("Afterparty");

  // Een gevarenknop moet leesbaar blijven: genoeg contrast, niet rood op rood.
  expect(await gevaarContrast(page)).toBeGreaterThanOrEqual(4.5);

  await page.setViewportSize({ width: 320, height: 800 });
  const overloop = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overloop).toBeLessThanOrEqual(1);
});
