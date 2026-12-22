import {
  expect,
  test,
  type BrowserContext,
  type Page,
} from "@playwright/test";
import { KAMER, seedAlleenLokaal, seedHoofdkwartierSessie, seedAllePanelen } from "./helpers";

async function laatSpelerToe(
  context: BrowserContext,
  host: Page,
  naam: string,
): Promise<Page> {
  const speler = await context.newPage();
  await seedAlleenLokaal(speler);
  await speler.goto(`/speler/?als=speler&kamer=${KAMER}`);
  await speler.getByRole("button", { name: naam, exact: true }).click();
  const wachtrij = host.locator("li.is-wacht", { hasText: naam });
  await expect(wachtrij).toBeVisible();
  await wachtrij.getByRole("button", { name: "Toelaten" }).click();
  await expect(
    speler.getByRole("heading", { name: "Je bent er." }),
  ).toBeVisible();
  return speler;
}

async function geenOverloop(page: Page, waar: string): Promise<void> {
  const overloop = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overloop, `overloop bij ${waar}`).toBeLessThanOrEqual(1);
}

test("de host opent het hoofdkwartier, de speler chat en de host beheert kanalen", async ({
  browser,
}) => {
  const context = await browser.newContext();
  const host = await context.newPage();
  await seedAllePanelen(host);
  await seedHoofdkwartierSessie(host);
  await host.goto("/spelleider/?als=spelleider");

  const paneel = host.locator(".hq-paneel");
  await expect(
    paneel.getByRole("heading", { name: "Het hoofdkwartier", exact: true }),
  ).toBeVisible();
  await paneel.getByRole("button", { name: "Start het hoofdkwartier" }).click();
  await expect(paneel).toContainText("Kamer open");
  await expect(
    paneel.getByRole("heading", { name: "Laserparcours" }),
  ).toBeVisible();
  await expect(paneel.getByRole("heading", { name: "Keuken" })).toBeVisible();
  await expect(
    paneel.getByRole("heading", { name: "Organisatie" }),
  ).toBeVisible();
  await expect(paneel).toContainText("Blijf achter de lijn.");

  const speler = await laatSpelerToe(context, host, "Tiamo");
  const hq = speler.locator(".hq-speler");
  await expect(
    hq.getByRole("heading", { name: "Controlekamer", exact: true }),
  ).toBeVisible({ timeout: 15_000 });
  await expect(hq).toContainText("Blijf achter de lijn.");
  await expect(
    hq.getByRole("button", { name: "Laserparcours", exact: true }),
  ).toBeVisible();
  await expect(
    hq.getByRole("button", { name: "Keuken", exact: true }),
  ).toBeVisible();
  await expect(
    hq.getByRole("button", { name: "Organisatie", exact: true }),
  ).toBeVisible();
  await hq.getByRole("button", { name: "Organisatie", exact: true }).click();
  await expect(hq).toContainText("Planning staat op tafel.");
  await hq.getByRole("button", { name: "Laserparcours", exact: true }).click();

  const chatInvoer = hq.getByPlaceholder("Typ een bericht");
  await chatInvoer.fill("Hallo vanuit het parcours");
  await hq.getByRole("button", { name: "Stuur", exact: true }).click();
  await expect(hq.locator(".berichten")).toContainText(
    "Hallo vanuit het parcours",
  );

  const laser = paneel.locator(".hq-kanaal", { hasText: "Laserparcours" });
  await expect(laser.locator(".hq-berichten")).toContainText(
    "Hallo vanuit het parcours",
  );
  await expect(laser.locator(".hq-berichten")).toContainText("Tiamo");

  await paneel
    .locator(".hq-mededeling")
    .getByLabel("Mededeling aan alle camera's")
    .fill("Nog vijf minuten");
  await paneel
    .locator(".hq-mededeling")
    .getByRole("button", { name: "Stuur" })
    .click();
  await expect(hq.locator(".mededelingen")).toContainText("Nog vijf minuten", {
    timeout: 15_000,
  });

  await paneel.getByText("Kanaal toevoegen", { exact: true }).click();
  await paneel
    .locator(".hq-nieuw")
    .getByLabel("Naam van het kanaal")
    .fill("Tuin");
  await paneel
    .locator(".hq-nieuw")
    .getByRole("button", { name: "Toevoegen" })
    .click();
  await expect(paneel.getByRole("heading", { name: "Tuin" })).toBeVisible();
  await expect(
    hq.getByRole("button", { name: "Tuin", exact: true }),
  ).toBeVisible({ timeout: 15_000 });

  await laser
    .locator(".hq-kanaal-status")
    .getByRole("button", { name: "Bezig", exact: true })
    .click();
  await expect(hq.locator(".kanaal-status")).toContainText("Bezig", {
    timeout: 15_000,
  });

  await speler.setViewportSize({ width: 320, height: 800 });
  await geenOverloop(speler, "het hoofdkwartier op de telefoon");
  await host.setViewportSize({ width: 320, height: 800 });
  await geenOverloop(host, "het hoofdkwartier op de host");

  await paneel.getByRole("button", { name: "Stop het hoofdkwartier" }).click();
  await expect(
    paneel.getByRole("button", { name: "Start het hoofdkwartier" }),
  ).toBeVisible();

  const herinneringen = host.locator(".herinneringen");
  await expect(herinneringen).toContainText("Hallo vanuit het parcours");
  await expect(herinneringen).toContainText("Mededeling");

  await context.close();
});
