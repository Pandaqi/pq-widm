import { expect, test } from "@playwright/test";
import { seedTestSessie } from "./helpers";

/**
 * De demo heeft geen Spelleider-tool. Het dashboard moet daarom zelf een
 * opdracht kunnen starten en stoppen. De activiteitstimer hoort daar ook.
 */
test("het dashboard start en stopt ook zonder spelleider-tool", async ({
  page,
}) => {
  await seedTestSessie(page);
  await page.goto("/");

  const dashboard = page.locator(".dashboard");
  await expect(dashboard).toBeVisible();
  await expect(dashboard.getByText("Spelleider", { exact: true })).toHaveCount(
    0,
  );

  const eerste = dashboard.locator(".opdrachten li").filter({
    hasText: "Het gemeentehuis",
  });
  await eerste.getByRole("button", { name: "Start", exact: true }).click();
  await expect(
    dashboard
      .locator(".nu-kaart")
      .getByRole("heading", { name: "Het gemeentehuis" }),
  ).toBeVisible();
  await expect(page.locator(".modus-opdracht")).toContainText(
    "Het gemeentehuis",
  );

  // De gekozen opdracht blijft na een herlaad actief.
  await page.reload();
  await expect(
    page
      .locator(".dashboard .nu-kaart")
      .getByRole("heading", { name: "Het gemeentehuis" }),
  ).toBeVisible();

  await page
    .locator(".dashboard .opdrachten li")
    .filter({ hasText: "Het gemeentehuis" })
    .getByRole("button", { name: "Stop", exact: true })
    .click();
  await expect(
    page
      .locator(".dashboard .opdrachten li")
      .filter({ hasText: "Het gemeentehuis" })
      .getByRole("button", { name: "Start", exact: true }),
  ).toBeVisible();
});

test("de activiteitstimer start, pauzeert en reset", async ({ page }) => {
  await seedTestSessie(page);
  await page.goto("/");

  const dashboard = page.locator(".dashboard");
  await dashboard.getByRole("button", { name: "Kies welke panelen zichtbaar zijn" }).click();
  await dashboard.getByLabel("Activiteitstimer").check();

  const timer = page.locator(".avondtimer");
  await timer.getByRole("button", { name: "Activiteitstimer instellen" }).click();
  await timer.getByLabel("Minuten").fill("5");
  await timer.getByRole("button", { name: "Start", exact: true }).click();

  await expect(timer.getByText("De klok loopt.")).toBeVisible();
  await timer.getByRole("button", { name: "Pauzeer" }).click();
  await expect(timer.getByText("De klok staat stil.")).toBeVisible();
  await timer.getByRole("button", { name: "Reset" }).click();
  await expect(timer.getByText("Klaar om te starten.")).toBeVisible();
});
