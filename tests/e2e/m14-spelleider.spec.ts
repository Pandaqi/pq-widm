import { expect, test } from "@playwright/test";
import { seedSpelleiderSessie, seedAllePanelen } from "./helpers";

test("de spelleider draait de avond vanuit het draaiboek", async ({
  context,
}) => {
  const host = await context.newPage();
  await seedAllePanelen(host);
  await seedSpelleiderSessie(host);
  await host.goto("/spelleider/?als=spelleider");

  const paneel = host.locator(".spelleider-paneel");
  await expect(
    paneel.getByRole("heading", { name: "De avond", exact: true }),
  ).toBeVisible();
  await paneel.getByRole("button", { name: "Start de spelleider" }).click();

  await expect(
    paneel.getByRole("heading", { name: "Draaiboek", exact: true }),
  ).toBeVisible();
  const eerste = paneel.locator(".draaiboek li", { hasText: "Opening" });
  await eerste.getByRole("button", { name: "Start", exact: true }).click();
  await expect(
    paneel.locator(".actieve-kaart").getByRole("heading", { name: "Opening" }),
  ).toBeVisible();
  await expect(eerste).toContainText("Bezig");
  const timerPaneel = host.locator(".timer-paneel");
  await expect(
    timerPaneel.getByRole("button", { name: "Stop de timer" }),
  ).toBeVisible();

  await paneel
    .locator(".actieve-kaart")
    .getByRole("button", { name: "Stop", exact: true })
    .click();
  await expect(eerste).toContainText("Klaar");
  await expect(
    timerPaneel.getByRole("button", { name: "Start de timer" }),
  ).toBeVisible();

  await paneel.getByRole("button", { name: "Volgende" }).click();
  await expect(
    paneel
      .locator(".actieve-kaart")
      .getByRole("heading", { name: "Het gemeentehuis" }),
  ).toBeVisible();
  await expect(
    timerPaneel.getByRole("button", { name: "Start de timer" }),
  ).toBeVisible();
  const codePaneel = host.locator(".code-paneel");
  await expect(
    codePaneel.getByRole("button", { name: "Stop de code" }),
  ).toBeVisible();

  const tweede = paneel.locator(".draaiboek li", {
    hasText: "Het gemeentehuis",
  });
  await tweede.getByRole("button", { name: "Sla over" }).click();
  await tweede.getByLabel("Reden").fill("Tijd tekort");
  await tweede
    .getByRole("button", { name: "Sla deze opdracht over" })
    .click();
  await expect(tweede).toContainText("Overgeslagen");
  await expect(tweede).toContainText("Tijd tekort");
  await expect(
    codePaneel.getByRole("button", { name: "Start de code" }),
  ).toBeVisible();

  await paneel.locator(".pot-knoppen button").last().click();
  await expect(paneel.locator(".pot-groot")).toHaveText("€ 100");
  await expect(paneel.getByRole("progressbar")).toHaveAttribute(
    "aria-valuenow",
    "100",
  );

  await paneel.getByRole("button", { name: "Toon de pot op scherm" }).click();
  const popupPromise = host.waitForEvent("popup");
  await paneel.getByRole("button", { name: "Projectie openen" }).click();
  const scherm = await popupPromise;
  await scherm.waitForLoadState("domcontentloaded");
  await expect(scherm.locator(".projectie")).toBeVisible({ timeout: 15_000 });
  await expect(scherm.locator(".spel-scherm")).toBeVisible({
    timeout: 15_000,
  });
  await expect(scherm.getByRole("progressbar")).toHaveAttribute(
    "aria-valuenow",
    "100",
  );

  await paneel
    .locator(".pot-historie")
    .getByRole("button", { name: "Ongedaan" })
    .click();
  await expect(paneel.locator(".pot-groot")).toHaveText("€ 0");
  await expect(scherm.getByRole("progressbar")).toHaveAttribute(
    "aria-valuenow",
    "0",
  );

  const preflight = paneel.locator(".preflight");
  await preflight.getByRole("checkbox").first().check();
  await preflight.getByRole("button", { name: "Start avond" }).click();
  await expect(preflight).toContainText("loopt sinds");

  const nood = paneel.locator(".nood-blok");
  await nood.getByRole("button", { name: "Noodknop", exact: true }).click();
  await nood.getByRole("button", { name: "Ja, stop alles" }).click();
  await expect(
    paneel.getByRole("heading", {
      name: "De noodknop staat aan. Alles staat stil.",
    }),
  ).toBeVisible();
  await expect(scherm.locator(".spel-scherm.pauze")).toBeVisible({
    timeout: 15_000,
  });

  await paneel.getByRole("button", { name: "Herstel alles" }).click();
  await expect(
    paneel.getByRole("heading", {
      name: "De noodknop staat aan. Alles staat stil.",
    }),
  ).toHaveCount(0);
  await expect(scherm.getByRole("progressbar")).toHaveAttribute(
    "aria-valuenow",
    "0",
    { timeout: 15_000 },
  );

  await host.setViewportSize({ width: 320, height: 800 });
  const overloop = await host.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overloop).toBeLessThanOrEqual(1);
});
