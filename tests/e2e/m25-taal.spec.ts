import { expect, test } from "@playwright/test";
import { openPaneel, seedAlleenLokaal, seedSessie } from "./helpers";

/** Een klein pakket per taal. De bestandsnaam en `Taal` zeggen welke taal het is. */
function bewaardPakket(
  id: string,
  taal: string,
  naam: string,
): Record<string, unknown> {
  return {
    id,
    naam,
    bestand: `avond.${taal}.widm`,
    tekst: `# Pakket\nNaam => ${naam}\nTaal => ${taal}\nGroep => avond\n`,
    bestandPaden: [],
    vertrouwd: false,
    bron: "import",
    taal,
    groep: "avond",
  };
}

test("de app wisselt van taal en onthoudt de keuze", async ({ page }) => {
  await seedAlleenLokaal(page);
  await page.goto("/");

  await expect(
    page.getByRole("heading", { name: /Bereid je/ }),
  ).toBeVisible();

  await page.locator(".taal-kiezer select").selectOption("en");

  await expect(
    page.getByRole("heading", { name: /Prepare your/ }),
  ).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(
    page.getByRole("navigation", { name: "Main navigation" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Settings", exact: true }),
  ).toBeVisible();

  await page.reload();
  await expect(
    page.getByRole("heading", { name: /Prepare your/ }),
  ).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");

  await page.locator(".taal-kiezer select").selectOption("nl");
  await expect(
    page.getByRole("heading", { name: /Bereid je/ }),
  ).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "nl");
});

test("een taalwissel bewaart wat je al invulde", async ({ page }) => {
  await seedSessie(page);
  await page.goto("/nieuw/");
  await page.locator("#wizard-naam").fill("Testavond");

  await page.locator(".taal-kiezer select").selectOption("en");
  await expect(
    page.getByRole("heading", { name: "New evening", level: 1 }),
  ).toBeVisible();
  await expect(page.locator("#wizard-naam")).toHaveValue("Testavond");
});

test("de taalkeuze staat ook bij de instellingen", async ({ page }) => {
  await page.goto("/instellingen");
  const keuze = page.locator("main select").first();
  await expect(keuze).toHaveValue("nl");

  await keuze.selectOption("en");
  await expect(
    page.getByRole("heading", { name: "Settings", level: 1 }),
  ).toBeVisible();
  await expect(page.locator("main select").first()).toHaveValue("en");

  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Settings", level: 1 }),
  ).toBeVisible();
  await expect(page.locator("main select").first()).toHaveValue("en");
});

test("taalvarianten van een pakket wisselen mee", async ({ page }) => {
  await seedAlleenLokaal(page);
  await page.addInitScript(
    ([nederlands, engels]) => {
      localStorage.setItem(
        "pqwidm:pakketten",
        JSON.stringify([nederlands, engels]),
      );
    },
    [bewaardPakket("avond-nl", "nl", "Avond"), bewaardPakket("avond-en", "en", "Evening")],
  );
  await page.goto("/");

  const kaart = page.locator(".kaarten article").filter({ hasText: "Avond" });
  await expect(kaart.getByRole("heading", { name: "Avond" })).toBeVisible();

  await page.locator(".taal-kiezer select").selectOption("en");
  await expect(
    page.getByRole("heading", { name: "Evening", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Avond", exact: true }),
  ).toBeHidden();
});

test("de drie demo's wisselen mee van taal", async ({ page }) => {
  await seedAlleenLokaal(page);
  await page.goto("/");
  await openPaneel(page, "Galerij");
  await expect(
    page.getByRole("heading", { name: "De Verdwenen Burgemeester", exact: true }),
  ).toBeVisible();

  await page.locator(".taal-kiezer select").selectOption("en");
  await expect(
    page.getByRole("heading", { name: "The Missing Mayor", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "The Classic Mole Evening", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Starter Package", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "De Verdwenen Burgemeester", exact: true }),
  ).toBeHidden();
});

test("een taalwissel herlaadt de app niet", async ({ page }) => {
  await seedAlleenLokaal(page);
  await page.goto("/");
  await page.evaluate(() => {
    (window as Window & { __taalProef?: string }).__taalProef = "blijft";
  });

  await page.locator(".taal-kiezer select").selectOption("en");
  await expect(
    page.getByRole("heading", { name: /Prepare your/ }),
  ).toBeVisible();
  const proef = await page.evaluate(
    () => (window as Window & { __taalProef?: string }).__taalProef,
  );
  expect(proef).toBe("blijft");
});

test("de taalkiezer past op 320 pixels zonder overloop", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await seedAlleenLokaal(page);
  await page.goto("/");
  await expect(page.locator(".taal-kiezer")).toBeHidden();
  await page.locator(".menu-knop").click();
  const keuze = page.locator(".taal-menu select");
  await expect(keuze).toBeVisible();
  await keuze.selectOption("en");
  await expect(
    page.getByRole("heading", { name: /Prepare your/ }),
  ).toBeVisible();
  const overloop = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overloop).toBeLessThanOrEqual(1);
});
