import { expect, test } from "@playwright/test";
import { openPaneel, seedAllePanelen, seedAlleenLokaal } from "./helpers";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await openPaneel(page, "Galerij");
});

test("de galerij toont de pakketten en zoekt op naam", async ({ page }) => {
  const galerij = page.getByRole("region", { name: "Galerij" });
  await expect(galerij).toBeVisible();
  await expect(
    galerij.getByRole("heading", { name: "De Verdwenen Burgemeester" }),
  ).toBeVisible();
  await expect(
    galerij.getByRole("heading", { name: "De Klassieke Molavond" }),
  ).toBeVisible();

  await galerij
    .getByPlaceholder("Zoek op naam, thema of hulpmiddel")
    .fill("startpakket");

  await expect(
    galerij.getByRole("heading", { name: "Startpakket" }),
  ).toBeVisible();
  await expect(
    galerij.getByRole("heading", { name: "De Verdwenen Burgemeester" }),
  ).toBeHidden();
});

test("bekijk opent de preview zonder de mol te noemen", async ({ page }) => {
  const galerij = page.getByRole("region", { name: "Galerij" });
  await galerij
    .getByRole("article")
    .filter({ hasText: "Startpakket" })
    .getByRole("button", { name: "Bekijk" })
    .click();

  await expect(page).toHaveURL(/#\/pakket\/.+/);
  await expect(
    page.getByRole("heading", { name: "Startpakket", level: 1 }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "Mol" })).toHaveCount(0);
});

test("de demo vraagt om vertrouwen en houdt het beeld na herladen", async ({
  page,
}) => {
  const galerij = page.getByRole("region", { name: "Galerij" });
  await galerij
    .getByRole("article")
    .filter({ hasText: "De Verdwenen Burgemeester" })
    .getByRole("button", { name: "Start", exact: true })
    .click();

  await expect(page.getByRole("dialog")).toContainText(
    "Dit pakket bevat code. Vertrouw je het?",
  );
  await page.getByRole("button", { name: "Laad pakket" }).click();
  await expect(
    page.getByRole("heading", { name: "Start de avond" }),
  ).toBeVisible();

  const url = new URL(page.url());
  url.hash = url.hash.replace(/\/start$/, "");
  await page.goto(url.toString());

  const beeld = page.getByRole("img", { name: "beelden/plattegrond.svg" });
  await expect(beeld).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("img", { name: "beelden/plattegrond.svg" }),
  ).toBeVisible();

  // De code is bij de import vertrouwd en laadt na een herlaad opnieuw.
  await expect(page.locator(".badge--code")).toHaveCount(1);
  await page.getByRole("link", { name: "Hallo-hulpmiddel" }).click();
  await expect(page.locator(".hallo-tool")).toContainText(
    "Hallo vanaf de pakketcode.",
  );
});

test("start opent de startwizard en een kopie laadt de code", async ({
  page,
}) => {
  const galerij = page.getByRole("region", { name: "Galerij" });
  await galerij
    .getByRole("article")
    .filter({ hasText: "Startpakket" })
    .getByRole("button", { name: "Start", exact: true })
    .click();

  await expect(
    page.getByRole("heading", { name: "Start de avond" }),
  ).toBeVisible();

  // Terug naar de startmodus: na het starten staat de home op editmodus.
  await page.evaluate(() =>
    localStorage.removeItem("pqwidm:v1:actief-pakket"),
  );
  await page.goto("/");
  await openPaneel(page, "Galerij");
  await galerij
    .getByRole("article")
    .filter({ hasText: "De Verdwenen Burgemeester" })
    .getByRole("button", { name: "Kopieer" })
    .click();

  await page.getByRole("button", { name: "Laad pakket" }).click();
  await expect(
    page.getByRole("heading", {
      name: "De Verdwenen Burgemeester (kopie)",
      level: 1,
    }),
  ).toBeVisible();
  await expect(page.locator(".badge--code")).toHaveCount(1);
  await page.getByRole("link", { name: "Hallo-hulpmiddel" }).click();
  await expect(page.locator(".hallo-tool")).toContainText(
    "Hallo vanaf de pakketcode.",
  );
});

test("een pakketbeeld gaat als data-URL naar het projectievenster", async ({
  page,
}) => {
  await seedAllePanelen(page);
  await seedAlleenLokaal(page);
  await page.reload();
  await openPaneel(page, "Galerij");
  const galerij = page.getByRole("region", { name: "Galerij" });
  await galerij
    .getByRole("article")
    .filter({ hasText: "De Verdwenen Burgemeester" })
    .getByRole("button", { name: "Start", exact: true })
    .click();
  await page.getByRole("button", { name: "Laad pakket" }).click();

  await expect(
    page.getByRole("heading", { name: "Start de avond" }),
  ).toBeVisible();
  for (let stap = 0; stap < 4; stap += 1) {
    await page.getByRole("button", { name: "Volgende" }).click();
  }
  await page.getByRole("button", { name: "Start avond" }).click();

  const paneel = page.locator(".schermen-paneel");
  await expect(paneel.getByRole("heading", { name: "Schermen" })).toBeVisible();
  await paneel.getByRole("button", { name: "Start de show" }).click();

  const popupPromise = page.waitForEvent("popup");
  await paneel.getByRole("button", { name: "Projectie openen" }).click();
  const scherm = await popupPromise;
  await scherm.waitForLoadState("domcontentloaded");

  const beeld = scherm.locator(".projectie .beeld img");
  await expect(beeld).toBeVisible({ timeout: 15_000 });
  await expect(beeld).toHaveAttribute(
    "src",
    /^data:image\/svg\+xml;base64,/,
  );
});

test("annuleren wist een hersteld galerijpakket niet", async ({ page }) => {
  const galerij = page.getByRole("region", { name: "Galerij" });
  await galerij
    .getByRole("article")
    .filter({ hasText: "De Verdwenen Burgemeester" })
    .getByRole("button", { name: "Start", exact: true })
    .click();
  await page.getByRole("button", { name: "Laad pakket" }).click();
  await expect(
    page.getByRole("heading", { name: "Start de avond" }),
  ).toBeVisible();

  // Doe alsof de code na een oude herlaad nog niet geladen is.
  await page.evaluate(() => {
    const bewaard = JSON.parse(
      localStorage.getItem("pqwidm:pakketten") ?? "[]",
    ) as Array<Record<string, unknown>>;
    if (bewaard[0]) bewaard[0].vertrouwd = false;
    localStorage.setItem("pqwidm:pakketten", JSON.stringify(bewaard));
    localStorage.removeItem("pqwidm:v1:actief-pakket");
  });
  await page.goto("/#/");
  await page.reload();
  await openPaneel(page, "Galerij");

  await galerij
    .getByRole("article")
    .filter({ hasText: "De Verdwenen Burgemeester" })
    .getByRole("button", { name: "Start", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Annuleer" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();

  const bewaard = await page.evaluate(
    () =>
      JSON.parse(localStorage.getItem("pqwidm:pakketten") ?? "[]") as unknown[],
  );
  expect(bewaard).toHaveLength(1);
});
