import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import {
  EXECUTIE_WIDM,
  openPaneel,
  seedExecutieSessie,
  seedSessie,
  seedTestSessie,
  seedTimerSessie, seedAllePanelen } from "./helpers";

/**
 * De automatische toegankelijkheidscontrole uit M17. Axe kijkt naar de
 * shell en de kernflows. Kritieke en ernstige overtredingen blokkeren.
 * Pakketcode en thema-CSS zijn eigendom van de maker en vallen buiten deze
 * controle, net als de handmatige schermlezerrun in M24.
 */
async function controleer(page: Page, waar: string): Promise<void> {
  const resultaat = await new AxeBuilder({ page })
    .withTags([
      "wcag2a",
      "wcag2aa",
      "wcag21a",
      "wcag21aa",
      "wcag22a",
      "wcag22aa",
    ])
    .analyze();
  const ernstig = resultaat.violations
    .filter(
      (overtreding) =>
        overtreding.impact === "critical" || overtreding.impact === "serious",
    )
    .map(
      (overtreding) =>
        `${overtreding.id}: ${overtreding.help} (${overtreding.nodes.length} nodes)`,
    );
  expect(ernstig, `toegankelijkheid op ${waar}`).toEqual([]);
}

async function controleerTikdoelen(page: Page, waar: string): Promise<void> {
  const teKlein = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>(".knop")]
      .filter((element) => {
        const vak = element.getBoundingClientRect();
        return vak.width > 0 && vak.height > 0 && vak.height < 48;
      })
      .map((element) => {
        const vak = element.getBoundingClientRect();
        return `${element.textContent?.trim() ?? "?"}: ${vak.height}px`;
      }),
  );
  expect(teKlein, `tikdoelen op ${waar}`).toEqual([]);
}

test("de hub, instellingen en lobby zijn toegankelijk", async ({ page }) => {
  await seedSessie(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await controleer(page, "de hub");
  await controleerTikdoelen(page, "de hub");

  await page.goto("/instellingen/?als=spelleider");
  await expect(
    page.getByRole("heading", { name: "Instellingen", level: 1 }),
  ).toBeVisible();
  await controleer(page, "instellingen");
});

test("de spelleiderlobby en het testpaneel zijn toegankelijk", async ({
  page,
}) => {
  await seedAllePanelen(page);
  await seedTestSessie(page);
  await page.goto("/spelleider/?als=spelleider");
  await expect(page.getByRole("heading", { name: "Lobby" })).toBeVisible();
  await controleer(page, "de lobby");

  await page.getByRole("button", { name: "Start de test" }).click();
  await expect(page.getByText("Bezig", { exact: true }).first()).toBeVisible();
  await controleer(page, "het testpaneel");
  await controleerTikdoelen(page, "het testpaneel");
});

test("de timer, de code en de executie zijn toegankelijk", async ({ page }) => {
  await seedAllePanelen(page);
  await seedTimerSessie(page);
  await page.goto("/tool/timer/?als=spelleider");
  await expect(
    page.getByRole("heading", { name: "Timer", level: 1 }),
  ).toBeVisible();
  await controleer(page, "de timer");

  await page.goto("/tool/code/?als=spelleider");
  await expect(
    page.getByRole("heading", { name: "Code", level: 1 }),
  ).toBeVisible();
  await controleer(page, "de code");

  // De timer-sessie staat nog in deze context. Vervang hem, zodat de nieuwe
  // executiesessie echt de actieve sessie wordt en het paneel zichtbaar is.
  await seedExecutieSessie(page, EXECUTIE_WIDM, true);
  await page.goto("/spelleider/?als=spelleider");
  await expect(
    page.getByRole("heading", { name: "De executie" }),
  ).toBeVisible();
  await controleer(page, "de executie");
});

test("de losse speler en zijn vraag zijn toegankelijk", async ({ page }) => {
  await seedAllePanelen(page);
  await seedTestSessie(page, "los");
  await page.goto("/spelleider/?als=spelleider");
  await page.getByRole("button", { name: "Start de test" }).click();
  const losLink = await page
    .getByRole("link", { name: "Open losse test" })
    .getAttribute("href");
  expect(losLink).toContain("los=");

  await page.goto(losLink!);
  await expect(
    page.getByRole("heading", { name: "De test", level: 1 }),
  ).toBeVisible();
  await controleer(page, "de losse speler");
  await controleerTikdoelen(page, "de losse speler");

  await page.getByRole("button", { name: "Tiamo" }).click();
  await page.getByRole("button", { name: "Begin met de test" }).click();
  await expect(
    page.getByText("Wie verliet als eerste de kamer?"),
  ).toBeVisible();
  await controleer(page, "de losse testvraag");
});

test("reduced motion zet de beweging vrijwel stil", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const duur = await page.evaluate(() => {
    const knop = document.querySelector(".knop");
    return knop ? getComputedStyle(knop).transitionDuration : "";
  });
  for (const deel of duur.split(",")) {
    expect(parseFloat(deel)).toBeLessThanOrEqual(0.001);
  }
});

test("de vertrouwensvraag houdt de focus vast en sluit met Escape", async ({
  page,
}) => {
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
  await expect(dialoog.getByRole("button").first()).toBeFocused();
  await controleer(page, "de vertrouwensvraag");

  for (let stap = 0; stap < 12; stap += 1) {
    await page.keyboard.press("Tab");
  }
  expect(
    await page.evaluate(() =>
      Boolean(
        document
          .querySelector("dialog[open]")
          ?.contains(document.activeElement),
      ),
    ),
    "de focus blijft in de dialoog",
  ).toBe(true);

  await page.keyboard.press("Escape");
  await expect(dialoog).toBeHidden();
});
