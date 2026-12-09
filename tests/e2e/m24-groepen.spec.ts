import { expect, test, type Page } from "@playwright/test";
import { seedProductieSessie } from "./helpers";

async function geenOverloop(page: Page, waar: string): Promise<void> {
  const overloop = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overloop, `overloop bij ${waar}`).toBeLessThanOrEqual(1);
}

test("elke groep krijgt een eigen kanaal en een eigen stand", async ({
  page,
}) => {
  test.setTimeout(60_000);
  await page.setViewportSize({ width: 320, height: 900 });
  await seedProductieSessie(page);

  await page.goto("/tool/productie");
  await page.getByRole("tab", { name: "Groepen en kanalen" }).click();
  await expect(
    page.getByRole("button", { name: "Maak 4 groepen" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Maak 4 groepen" }).click();

  const kaarten = page.locator("[data-groep]");
  await expect(kaarten).toHaveCount(4);
  await expect(page.getByText("Kanaalnaam 4f7k2m-groep-1", { exact: true })).toBeVisible();
  await expect(page.getByText("Kanaalnaam 4f7k2m-groep-4", { exact: true })).toBeVisible();

  await page
    .getByRole("combobox", { name: "Groep van Tiamo" })
    .selectOption({ label: "Groep 1" });
  await page
    .getByRole("combobox", { name: "Groep van Noor" })
    .selectOption({ label: "Groep 2" });
  await expect(page.locator('[data-groep="groep-1"]')).toContainText("Tiamo");
  await expect(page.locator('[data-groep="groep-2"]')).toContainText("Noor");
  await geenOverloop(page, "de groepen op 320 pixels");

  const eerste = page.locator('[data-groep="groep-1"]');
  const tweede = page.locator('[data-groep="groep-2"]');
  const eersteStand = eerste.getByRole("spinbutton", {
    name: "Stand van groep 1",
  });
  await eersteStand.fill("12");
  await eersteStand.press("Tab");
  const tweedeStand = tweede.getByRole("spinbutton", {
    name: "Stand van groep 2",
  });
  await tweedeStand.fill("5");
  await tweedeStand.press("Tab");
  await expect(eersteStand).toHaveValue("12");
  await expect(tweedeStand).toHaveValue("5");

  await tweede.locator("summary").click();
  const naamVeld = tweede.getByRole("textbox", {
    name: "Naam van groep 2",
    exact: true,
  });
  await naamVeld.fill("Team rood");
  await naamVeld.press("Tab");
  await expect(tweede.getByRole("heading", { name: "Team rood" })).toBeVisible();
  await expect(tweede.getByText("Kanaalnaam 4f7k2m-groep-2", { exact: true })).toBeVisible();

  await page.getByRole("textbox", { name: "Nieuwe groep" }).fill("Team blauw");
  await page
    .getByRole("textbox", { name: "Kanaalnaam", exact: true })
    .fill("4f7k2m-groep-1");
  await page.getByRole("button", { name: "Voeg groep toe" }).click();
  await expect(
    page.getByText("Die kanaalnaam is al van een andere groep."),
  ).toBeVisible();

  await page
    .getByRole("textbox", { name: "Kanaalnaam", exact: true })
    .fill("Kanaal Blauw");
  await page.getByRole("button", { name: "Voeg groep toe" }).click();
  await expect(
    page.getByText(/Team blauw heeft kanaalnaam kanaal-blauw/),
  ).toBeVisible();
  await expect(kaarten).toHaveCount(5);

  await tweede
    .getByRole("spinbutton", { name: "Papieren punten voor groep 2" })
    .fill("3");
  await tweede.getByRole("button", { name: "Op papier verder" }).click();
  await expect(tweede.getByText("Op papier", { exact: true })).toBeVisible();
  await tweede.getByRole("button", { name: "Voeg papier samen" }).click();
  await expect(tweedeStand).toHaveValue("8");
  await expect(eersteStand).toHaveValue("12");
  await expect(page.getByText(/Koploper:\s*Groep 1 met 12 punten/)).toBeVisible();
  await geenOverloop(page, "de stand en de papieren groep");

  await page.reload();
  await page.getByRole("tab", { name: "Groepen en kanalen" }).click();
  await expect(kaarten).toHaveCount(5);
  await expect(eersteStand).toHaveValue("12");
  await expect(tweedeStand).toHaveValue("8");
  await expect(
    tweede.getByRole("heading", { name: "Team rood" }),
  ).toBeVisible();
  await expect(page.getByText("Kanaalnaam kanaal-blauw", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("combobox", { name: "Groep van Tiamo" }),
  ).toHaveValue("groep-1");
  await expect(
    page.getByRole("combobox", { name: "Groep van Noor" }),
  ).toHaveValue("groep-2");
  await expect(
    page
      .getByRole("listitem")
      .filter({ hasText: /Team rood\s*·\s*8 punten/ }),
  ).toBeVisible();
  await geenOverloop(page, "de bewaarde groepen op 320 pixels");

  const tweedeVenster = await page.context().newPage();
  await tweedeVenster.setViewportSize({ width: 320, height: 900 });
  await tweedeVenster.goto("/tool/productie");
  await tweedeVenster
    .getByRole("tab", { name: "Groepen en kanalen" })
    .click();
  await expect(tweedeVenster.locator("[data-groep]")).toHaveCount(5);
  await page
    .locator('[data-groep="groep-1"]')
    .getByRole("button", { name: "Plus een punt voor groep 1" })
    .click();
  await expect(
    tweedeVenster
      .locator('[data-groep="groep-1"]')
      .getByRole("spinbutton", { name: "Stand van groep 1" }),
  ).toHaveValue("13");
  await tweedeVenster.close();
});
