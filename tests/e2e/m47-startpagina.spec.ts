import { expect, test } from "@playwright/test";
import { openPaneel, proefSessie, seedAlleenLokaal } from "./helpers";

/**
 * De startpagina biedt drie grote manieren om te beginnen. De vierde tegel
 * verschijnt alleen als er een avond is om door te gaan.
 */
test("de startpagina biedt drie grote manieren om te beginnen", async ({
  page,
}) => {
  await seedAlleenLokaal(page);
  await page.goto("/");

  const start = page.getByRole("region", { name: "Waar wil je beginnen?" });
  await expect(start).toBeVisible();

  const kaarten = start.locator(".start-kaart");
  await expect(kaarten).toHaveCount(3);

  const nieuw = start.getByRole("link", { name: /Nieuwe avond maken/ });
  const laden = start.getByRole("button", { name: /Bestaande avond laden/ });
  const demo = start.getByRole("button", { name: /Probeer de demo/ });

  await expect(nieuw).toBeVisible();
  await expect(laden).toBeVisible();
  await expect(demo).toBeVisible();

  const nieuwBox = await nieuw.boundingBox();
  const ladenBox = await laden.boundingBox();
  const demoBox = await demo.boundingBox();
  expect(nieuwBox?.x).toBeLessThan(ladenBox?.x ?? 0);
  expect(ladenBox?.x).toBeLessThan(demoBox?.x ?? 0);

  // Het uploadvak is alleen voor bestanden. Geen losse links erin.
  await expect(start.getByRole("link", { name: /Kies pakket/ })).toHaveCount(0);
  await expect(start.getByText("Doorgaan", { exact: true })).toHaveCount(0);

  // Alleen de eerste sectie is open. De rest wacht op een klik.
  for (const naam of ["Pakketten", "Hulpmiddelen", "Galerij"]) {
    const paneel = page.getByRole("region", { name: naam });
    await expect(paneel.locator(".paneel-inklap")).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  }
});

test("een gepauzeerde avond wordt de vierde tegel", async ({ page }) => {
  await seedAlleenLokaal(page);
  await page.addInitScript((sessie) => {
    localStorage.setItem(
      "pqwidm:v1:sessies",
      JSON.stringify({ versie: 1, sessies: [sessie], actief: null }),
    );
  }, { ...proefSessie(), status: "gepauzeerd" });
  await page.goto("/");

  const start = page.getByRole("region", { name: "Waar wil je beginnen?" });
  await expect(start.locator(".start-kaart")).toHaveCount(4);

  const door = start.locator(".start-kaart--door");
  await expect(door).toBeVisible();
  await expect(door).toContainText("Doorgaan");
  await expect(door).toContainText("De Testavond");
});

test("de hulpmiddelen beginnen met vier rijen en een knop voor de rest", async ({
  page,
}) => {
  await seedAlleenLokaal(page);
  await page.goto("/");
  await openPaneel(page, "Hulpmiddelen");

  const hulpmiddelen = page.getByRole("region", { name: "Hulpmiddelen" });
  await expect(hulpmiddelen.locator(".tool-rij")).toHaveCount(4);
  await expect(
    hulpmiddelen.getByRole("link", { name: /^Timer/ }),
  ).toBeVisible();
  await expect(hulpmiddelen.getByText(/^Begin met/)).toHaveCount(0);

  await hulpmiddelen
    .getByRole("button", { name: /Meer hulpmiddelen/ })
    .click();
  expect(await hulpmiddelen.locator(".tool-rij").count()).toBeGreaterThan(4);
  await expect(
    hulpmiddelen.getByPlaceholder("Zoek een hulpmiddel"),
  ).toBeVisible();
  await expect(
    hulpmiddelen.getByRole("button", { name: "Minder tonen" }),
  ).toBeVisible();
});

test("de startpagina past op 320 pixels", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await seedAlleenLokaal(page);
  await page.goto("/");

  await expect(page.locator(".start")).toBeVisible();
  const overloop = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overloop).toBeLessThanOrEqual(1);
});
