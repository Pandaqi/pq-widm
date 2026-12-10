import { expect, test, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { seedProductieSessie } from "./helpers";

async function geenOverloop(page: Page, waar: string): Promise<void> {
  const overloop = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overloop, `overloop bij ${waar}`).toBeLessThanOrEqual(1);
}

test("de productie plant, print en bewaart de avond", async ({ page }) => {
  test.setTimeout(60_000);
  await page.setViewportSize({ width: 320, height: 900 });
  await seedProductieSessie(page);

  await page.goto("/tool/productie");
  await expect(
    page.getByRole("heading", { name: "De voorbereiding", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("tab", { name: "Draaiboek" })).toBeVisible();
  await expect(page.getByText("Het gemeentehuis", { exact: true })).toBeVisible();
  await expect(page.getByText("Start na 0 min")).toBeVisible();
  await expect(page.getByText("4 enveloppen", { exact: true })).toBeVisible();
  await geenOverloop(page, "het draaiboek op 320 pixels");

  await page.getByRole("tab", { name: "Materiaal en budget" }).click();
  await expect(page.getByRole("heading", { name: "Materiaallijst" })).toBeVisible();
  await expect(page.getByText("4×", { exact: true })).toBeVisible();
  await expect(page.getByText("enveloppen", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("€ 150", { exact: true })).toBeVisible();
  await expect(page.getByText("€ 25", { exact: true })).toBeVisible();
  await geenOverloop(page, "de materiaallijst");

  await page.getByRole("tab", { name: "Crew en groep" }).click();
  await expect(page.getByRole("heading", { name: "Crew en presentatoren" })).toBeVisible();
  await expect(page.getByText("Tiamo", { exact: true })).toBeVisible();
  await expect(page.getByText(/4 teams/)).toBeVisible();

  const groepVeld = page.getByRole("spinbutton", {
    name: "Grootte van de groep",
  });
  await groepVeld.fill("50");
  await groepVeld.press("Tab");
  await expect(page.getByText(/groter dan 40 spelers/)).toBeVisible();
  const teamsVeld = page.getByRole("spinbutton", { name: "Teams" });
  await teamsVeld.fill("8");
  await teamsVeld.press("Tab");
  await expect(page.getByText(/8 teams/).first()).toBeVisible();
  const hostVeld = page.getByRole("spinbutton", { name: "Presentatoren" });
  await hostVeld.fill("3");
  await hostVeld.press("Tab");
  await expect(hostVeld).toHaveValue("3");
  await geenOverloop(page, "de instelbare groep op 320 pixels");

  const tweedeBelofte = page.waitForEvent("popup");
  await page.getByRole("button", { name: "Open tweede bediening" }).click();
  const bediening = await tweedeBelofte;
  await expect(bediening).toHaveURL(/\/spelleider/);
  await expect(
    bediening.getByRole("heading", { name: "Lobby", exact: true }),
  ).toBeVisible();
  await bediening.close();

  await page.getByRole("combobox", { name: "Leeftijd" }).selectOption("12-16");
  await page.getByRole("link", { name: "Bekijk de bibliotheek" }).click();
  await expect(page.getByRole("combobox", { name: "Leeftijd" })).toHaveValue(
    "12-16",
  );
  await geenOverloop(page, "de leeftijdsfilter");

  await page.goto("/tool/productie");
  await page.getByRole("tab", { name: "Printcentrum" }).click();
  await expect(page.locator(".printknop")).toHaveCount(11);
  const popupBelofte = page.waitForEvent("popup");
  await page.locator(".printknop", { hasText: "Checklist" }).click();
  const popup = await popupBelofte;
  await expect(popup.locator("body")).toContainText("Afvinken");
  await popup.close();
  await geenOverloop(page, "het printcentrum");

  await page.getByRole("tab", { name: "Checklist" }).click();
  await page.getByRole("checkbox", { name: "kluis testen" }).check();
  await expect(page.getByText("1 van 3 klaar.")).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "De voorbereiding", exact: true }),
  ).toBeVisible();
  await page.getByRole("tab", { name: "Crew en groep" }).click();
  await expect(
    page.getByRole("spinbutton", { name: "Grootte van de groep" }),
  ).toHaveValue("50");
  await expect(
    page.getByRole("spinbutton", { name: "Teams" }),
  ).toHaveValue("8");
  await expect(
    page.getByRole("spinbutton", { name: "Presentatoren" }),
  ).toHaveValue("3");
  await expect(page.getByText(/groter dan 40 spelers/)).toBeVisible();
  await page.getByRole("tab", { name: "Checklist" }).click();
  await expect(page.getByRole("checkbox", { name: "kluis testen" })).toBeChecked();
  await page.getByRole("checkbox", { name: "geluid testen" }).check();
  await expect(page.getByText("2 van 3 klaar.")).toBeVisible();

  await page.getByRole("tab", { name: "Proefdraaien" }).click();
  await page.getByRole("button", { name: "Start de proef" }).click();
  await expect(page.getByText("De proef is gestart.")).toBeVisible();
  await page.getByRole("checkbox", { name: "Droge run zonder spelers" }).check();
  await page.reload();
  await page.getByRole("tab", { name: "Proefdraaien" }).click();
  await expect(
    page.getByRole("checkbox", { name: "Droge run zonder spelers" }),
  ).toBeChecked();

  await page.getByRole("tab", { name: "Logboek en terugblik" }).click();
  await page.getByLabel("Wat duurde langer?").fill("De test.");
  await page.getByPlaceholder("Team rood").fill("Team rood");
  await page.getByLabel("Score").fill("12");
  await page.getByRole("button", { name: "Voeg groep toe" }).click();
  await expect(page.getByText("Team rood", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Voeg samen in het logboek" }).click();
  await expect(
    page.getByText("Papier samengevoegd: Team rood (12 punten)."),
  ).toBeVisible();

  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Exporteer logboek" }).click();
  const bestand = await download;
  expect(bestand.suggestedFilename()).toContain("logboek");
  const inhoud = await readFile((await bestand.path())!, "utf8");
  expect(inhoud).toContain("Groep: 50");
  expect(inhoud).toContain("Teams: 8");
  await geenOverloop(page, "het logboek");
});
