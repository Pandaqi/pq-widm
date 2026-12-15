import { expect, test } from "@playwright/test";
import {
  seedAllePanelen,
  seedTestSessie,
  seedTimerSessie,
} from "./helpers";

/** Zet acht logregels in de zojuist gezette sessie. */
async function seedVeelHerinneringen(page: import("@playwright/test").Page) {
  await page.addInitScript(() => {
    const ruw = localStorage.getItem("pqwidm:v1:sessies");
    if (!ruw) return;
    const data = JSON.parse(ruw) as {
      sessies: Array<{ log: unknown[] }>;
      actief?: string;
    };
    const sessie =
      data.sessies.find(
        (item) => (item as { id?: string }).id === data.actief,
      ) ?? data.sessies[0];
    if (!sessie) return;
    const basis = Date.parse("2026-12-06T20:00:00.000Z");
    sessie.log = Array.from({ length: 8 }, (_, index) => ({
      tijd: new Date(basis + index * 60_000).toISOString(),
      regel: index === 7 ? "Test gestart" : `Moment ${index + 1}`,
    }));
    localStorage.setItem("pqwidm:v1:sessies", JSON.stringify(data));
  });
}

/**
 * Het dashboard toont standaard alleen de belangrijkste onderdelen. De rest
 * zet je zelf aan. De keuze blijft op het apparaat bewaard.
 */
test("de dashboardbalk zet onderdelen aan en uit en onthoudt de keuze", async ({
  page,
}) => {
  await seedTestSessie(page);
  await page.goto("/");

  const dashboard = page.locator(".dashboard");
  await expect(dashboard).toBeVisible();
  await expect(dashboard.locator(".avondtimer")).toHaveCount(0);
  await expect(
    dashboard.getByRole("heading", { name: "Spelers", exact: true }),
  ).toHaveCount(0);

  await dashboard
    .getByRole("button", { name: "Kies welke panelen zichtbaar zijn" })
    .click();
  await dashboard.getByRole("checkbox", { name: "Spelers" }).check();
  await expect(
    dashboard.getByRole("heading", { name: "Spelers", exact: true }),
  ).toBeVisible();

  await dashboard.getByLabel("Activiteitstimer").check();
  await expect(dashboard.locator(".avondtimer")).toBeVisible();

  await dashboard.getByRole("checkbox", { name: "Spelers" }).uncheck();
  await expect(
    dashboard.getByRole("heading", { name: "Spelers", exact: true }),
  ).toHaveCount(0);

  await page.reload();
  await expect(page.locator(".dashboard .avondtimer")).toBeVisible();
  await expect(
    page
      .locator(".dashboard")
      .getByRole("heading", { name: "Spelers", exact: true }),
  ).toHaveCount(0);
});

test("de activiteitstimer accepteert een lange duur", async ({ page }) => {
  await seedTestSessie(page);
  await page.goto("/");

  const dashboard = page.locator(".dashboard");
  await dashboard
    .getByRole("button", { name: "Kies welke panelen zichtbaar zijn" })
    .click();
  await dashboard.getByLabel("Activiteitstimer").check();

  const timer = dashboard.locator(".avondtimer");
  await timer
    .getByRole("button", { name: "Activiteitstimer instellen" })
    .click();
  await timer.getByLabel("Minuten").fill("600");
  await timer.getByRole("button", { name: "Start", exact: true }).click();

  await expect(timer.getByText("De klok loopt.")).toBeVisible();
  await expect(timer).toContainText("10:00:00");
});

test("herinneringen tonen de laatste vijf en openen de hele lijst", async ({
  page,
}) => {
  await seedTimerSessie(page);
  await seedAllePanelen(page);
  await seedVeelHerinneringen(page);
  await page.goto("/spelleider/?als=spelleider");

  const paneel = page.locator(".herinneringen");
  await expect(paneel.locator(".tijdlijn .moment")).toHaveCount(5);
  await expect(paneel).toContainText("3 oudere momenten");

  await paneel.getByRole("button", { name: "Alle 8 herinneringen" }).click();
  const dialoog = page.getByRole("dialog", { name: "Alle herinneringen" });
  await expect(dialoog).toBeVisible();
  await expect(dialoog.locator(".moment")).toHaveCount(8);

  // Een moment openen sluit de lijst, zodat er nooit twee vensters staan.
  await dialoog
    .getByRole("button", { name: "Bekijk dit moment" })
    .first()
    .click();
  await expect(page.locator(".herinneringen-lijst")).toHaveCount(0);
  await expect(page.locator(".afterparty")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".afterparty")).toHaveCount(0);
});

/**
 * De kamercode hoort alleen in beeld als die schakelaar aanstaat.
 * Het verbindingspaneel onderaan neemt ingeklapt bijna geen ruimte in.
 */
test("de onderdelenbalk verbergt ook panelen op de spelleiderpagina", async ({
  page,
}) => {
  await seedTimerSessie(page);
  await page.goto("/spelleider/?als=spelleider");

  const dashboard = page.locator(".dashboard");
  await dashboard
    .getByRole("button", { name: "Kies welke panelen zichtbaar zijn" })
    .click();
  const panelen = dashboard.getByRole("group", { name: "Panelen" });
  const timerVak = panelen.getByRole("checkbox", {
    name: "Timer",
    exact: true,
  });

  await expect(timerVak).not.toBeChecked();
  await expect(page.locator(".timer-paneel")).toHaveCount(0);

  await timerVak.check();
  await expect(page.locator(".timer-paneel")).toBeVisible();
  await timerVak.uncheck();
  await expect(page.locator(".timer-paneel")).toHaveCount(0);

  // De keuze geldt ook na een herlaad.
  await page.reload();
  await expect(page.locator(".timer-paneel")).toHaveCount(0);
  await dashboard
    .getByRole("button", { name: "Kies welke panelen zichtbaar zijn" })
    .click();
  await panelen
    .getByRole("checkbox", { name: "Timer", exact: true })
    .check();
  await expect(page.locator(".timer-paneel")).toBeVisible();
});

test("de deelnemerslijst staat direct onder de kamercode", async ({
  page,
}) => {
  await seedTimerSessie(page);
  await page.goto("/spelleider/?als=spelleider");

  const kamer = page
    .locator("#kamer-kop")
    .locator("xpath=ancestor::section[1]");
  const deelnemers = page
    .locator("#deelnemers-kop")
    .locator("xpath=ancestor::section[1]");

  await expect(kamer).toBeVisible();
  await expect(deelnemers).toBeVisible();
  await expect(kamer.locator("xpath=following-sibling::*[1]")).toHaveAttribute(
    "aria-labelledby",
    "deelnemers-kop",
  );

  const kamerBox = await kamer.boundingBox();
  const deelnemersBox = await deelnemers.boundingBox();
  expect(deelnemersBox?.y ?? 0).toBeGreaterThan(kamerBox?.y ?? 0);
});

test("de kamercode volgt de instelling en staat bovenaan", async ({ page }) => {
  await seedTimerSessie(page);
  await seedAllePanelen(page);
  await page.goto("/spelleider/?als=spelleider");

  const kamerKop = page.getByRole("heading", { name: "Kamercode" });
  await expect(kamerKop).toBeVisible();

  const timerKop = page.getByRole("heading", {
    name: "De timer",
    exact: true,
  });
  const herinneringenKop = page.getByRole("heading", {
    name: "Herinneringen",
    exact: true,
  });
  const kamerBox = await kamerKop.boundingBox();
  const timerBox = await timerKop.boundingBox();
  const herinneringenBox = await herinneringenKop.boundingBox();
  expect(kamerBox!.y).toBeLessThan(timerBox!.y);
  expect(herinneringenBox!.y).toBeGreaterThan(timerBox!.y);

  const diagnose = page.locator(".verbinding-diagnose");
  await expect(diagnose).toBeVisible();
  await expect(page.locator(".spelleider-pagina .verbinding-diagnose")).toHaveCount(
    0,
  );
  const diagnoseBox = await diagnose.boundingBox();
  expect(diagnoseBox!.height).toBeLessThan(70);

  // De schakelaar in de instellingen bestuurt het paneel echt.
  await page.goto("/instellingen/");
  const schakelaar = page.getByRole("checkbox", {
    name: "Kamercode en QR tonen",
  });
  await expect(schakelaar).toBeChecked();
  await schakelaar.uncheck();

  await page.goto("/spelleider/?als=spelleider");
  await expect(
    page.getByRole("heading", { name: "Kamercode" }),
  ).toHaveCount(0);
});
