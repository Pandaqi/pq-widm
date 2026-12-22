import { openPaneel } from "./helpers";
import { seedAllePanelen } from "./helpers";
import { expect, test, type Page } from "@playwright/test";
import {
  SPELLEIDER_WIDM,
  gevaarContrast,
  proefSessie,
  seedAlleenLokaal,
} from "./helpers";

/**
 * De app is altijd in één modus. De home pagina volgt die modus en de header
 * laat hem altijd zien, ook op een smal scherm.
 */
async function seedModus(
  page: Page,
  status: "actief" | "afgerond" = "actief",
): Promise<void> {
  const sessie = proefSessie();
  sessie.status = status;
  sessie.naam = "Regieavond";
  sessie.spelers = [{ naam: "Tiamo" }, { naam: "Noor" }, { naam: "Bram" }];
  sessie.mol = "Noor";
  sessie.pakket = {
    naam: "Regieavond",
    tekst: SPELLEIDER_WIDM,
    thema: "basis",
    installatieId: "regie-1",
  };
  const pakket = {
    id: "regie-1",
    naam: "Regieavond",
    bestand: "regie.widm",
    tekst: SPELLEIDER_WIDM,
    bestandPaden: [],
    vertrouwd: false,
    bron: "import",
  };
  await page.addInitScript(
    ([sessieData, pakketData]) => {
      if (localStorage.getItem("pqwidm:v1:sessies")) return;
      localStorage.setItem(
        "pqwidm:v1:sessies",
        JSON.stringify({
          versie: 1,
          sessies: [sessieData],
          actief: (sessieData as { id: string }).id,
        }),
      );
      localStorage.setItem("pqwidm:pakketten", JSON.stringify([pakketData]));
      localStorage.setItem("pqwidm:v1:actief-pakket", "regie-1");
    },
    [sessie, pakket] as const,
  );
  await seedAlleenLokaal(page);
}

function modusLabel(page: Page) {
  return page.locator(".modus-chip .modus-label");
}

test("spelen toont het dashboard met de opdrachten en de pot", async ({
  page,
}) => {
  await seedAllePanelen(page);
  await seedModus(page);
  // De pot staat standaard uit op het dashboard.
  await page.addInitScript(() => {
    localStorage.setItem(
      "pqwidm:v1:dashboard-delen",
      JSON.stringify(["nu", "pot", "spelers", "opdrachten", "acties"]),
    );
  });
  await page.goto("/");

  await expect(modusLabel(page)).toHaveText("Spelen");
  await expect(
    page.getByRole("heading", { name: "Dashboard", level: 1 }),
  ).toBeVisible();
  // De header blijft één regel, ook met de hulpmiddelen van het pakket.
  const kop = await page.locator(".site-header").boundingBox();
  expect(kop?.height ?? 0).toBeLessThan(62);
  // Ook de stop- en noodknoppen van het dashboard zijn leesbaar.
  expect(await gevaarContrast(page)).toBeGreaterThanOrEqual(4.5);
  await expect(page.locator(".modus-chip")).toContainText("Spelleider");

  const dashboard = page.locator(".dashboard");
  await expect(dashboard.getByText("Regieavond")).toBeVisible();
  await expect(dashboard.getByRole("heading", { name: "Opdrachten" })).toBeVisible();
  const opdrachten = dashboard.locator(".opdrachten li");
  await expect(opdrachten).toHaveCount(3);
  await expect(opdrachten.nth(0)).toContainText("Opening");
  await expect(opdrachten.nth(1)).toContainText("Het gemeentehuis");
  await expect(opdrachten.nth(2)).toContainText("De test");
  await expect(dashboard.locator(".pot-groot")).toHaveText("€ 0");
  await expect(dashboard.getByText("Tiamo", { exact: true })).toBeVisible();

  // Wat bij het starten hoort, staat niet meer op de speelpagina.
  await expect(page.getByText("Probeer de demo")).toHaveCount(0);
  await expect(page.getByText("Nieuwe avond maken")).toHaveCount(0);

  // De spelleider start het draaiboek, daarna neemt het dashboard de regie.
  const paneel = page.locator(".spelleider-paneel");
  await paneel.getByRole("button", { name: "Start de spelleider" }).click();

  const eerste = dashboard.locator(".opdrachten li").first();
  await eerste.getByRole("button", { name: "Start", exact: true }).click();
  await expect(
    dashboard.locator(".nu-kaart").getByRole("heading", { name: "Opening" }),
  ).toBeVisible();

  // Modus en opdracht blijven ook op een toolpagina zichtbaar.
  await expect(page.locator(".modus-opdracht")).toContainText("Opening");
  await page.goto("/tool/code");
  await expect(modusLabel(page)).toHaveText("Spelen");
  await expect(page.locator(".modus-opdracht")).toContainText("Opening");

  // Stoppen kan ook vanaf het dashboard, zonder naar het draaiboek te gaan.
  await page.goto("/");
  await eerste.getByRole("button", { name: "Stop", exact: true }).click();
  await expect(
    eerste.getByRole("button", { name: "Start", exact: true }),
  ).toBeVisible();
});

test("een modus verlaten vraagt bevestiging en zet de volgende stap klaar", async ({
  page,
}) => {
  await seedModus(page);
  page.on("dialog", (dialoog) => void dialoog.accept());
  await page.goto("/");

  await page
    .locator(".dashboard")
    .getByRole("button", { name: "Stop met spelen" })
    .click();
  await expect(modusLabel(page)).toHaveText("Editen");
  await expect(
    page.getByRole("heading", { name: "Je bent aan het editen" }),
  ).toBeVisible();
  await expect(page.getByText("Probeer de demo")).toHaveCount(0);

  await page
    .locator(".modus-paneel")
    .getByRole("button", { name: "Stop met editen" })
    .click();
  await expect(modusLabel(page)).toHaveText("Start");
  await expect(
    page.getByRole("heading", { name: /Bereid je/ }),
  ).toBeVisible();
  await expect(page.getByText("Probeer de demo")).toBeVisible();
  await expect(page.locator(".modus-chip .modus-icoon svg")).toBeVisible();

  // In Start kun je overal beginnen: alle hulpmiddelen staan open.
  await openPaneel(page, "Hulpmiddelen");
  await expect(
    page
      .locator("section[aria-labelledby='tools-kop']")
      .getByRole("link", { name: /code/i })
      .first(),
  ).toBeVisible();
});

test("een afgeronde avond opent de afterparty als eigen modus", async ({
  page,
}) => {
  await seedModus(page, "afgerond");
  page.on("dialog", (dialoog) => void dialoog.accept());
  await page.goto("/");

  await expect(modusLabel(page)).toHaveText("Afterparty");
  await expect(
    page.getByRole("heading", { name: "Nabespreken", level: 1 }),
  ).toBeVisible();
  await expect(page.getByText("De avond in cijfers")).toBeVisible();
  await expect(page.getByText("De tijdlijn").first()).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Stop met nabespreken" }).first(),
  ).toBeVisible();

  await page
    .getByRole("button", { name: "Stop met nabespreken" })
    .first()
    .click();
  await expect(modusLabel(page)).toHaveText("Start");
});

test("de modus staat ook op 320 pixels en de pagina loopt niet over", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await seedModus(page);
  await page.goto("/");

  await expect(modusLabel(page)).toHaveText("Spelen");
  await expect(page.locator(".modus-chip")).toBeVisible();
  await expect(page.locator(".modus-rol")).toBeHidden();
  await expect(page.locator(".taal-kiezer select")).toBeVisible();

  const overloop = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overloop).toBeLessThanOrEqual(1);
});
