import { expect, test, type Locator, type Page } from "@playwright/test";
import {
  EXECUTIE_WIDM,
  KAMER,
  seedAlleenLokaal,
  seedExecutieSessie, seedAllePanelen } from "./helpers";

async function geenOverloop(page: Page, waar: string): Promise<void> {
  const overloop = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overloop, `overloop bij ${waar}`).toBeLessThanOrEqual(1);
}

test("de executie speelt de hele ceremonie, met undo en herlaad", async ({
  context,
}) => {
  const host = await context.newPage();
  await seedAllePanelen(host);
  await seedExecutieSessie(host);
  await host.goto("/spelleider/?als=spelleider");

  const paneel = host.locator(".executie-paneel");
  await expect(
    paneel.getByRole("heading", { name: "De executie" }),
  ).toBeVisible();

  // De spelleider kiest zelf de afvaller, want Bron => Handmatig.
  await paneel.getByRole("button", { name: "Raf", exact: true }).click();
  await expect(paneel.locator(".kandidaten")).toContainText("afvaller");

  await paneel.getByRole("button", { name: "Begin de executie" }).click();
  const mededeling = paneel.locator(".status .mededeling");

  // De intro en de opstelling gaan met dezelfde knop verder.
  await paneel.getByRole("button", { name: "Volgende", exact: true }).click();
  await paneel.getByRole("button", { name: "Volgende", exact: true }).click();
  await expect(mededeling).toContainText("Kandidaat 1 van 4: Raf");
  await expect(paneel.locator(".onthullingen")).toContainText("Raf");

  // Spatie onthult de eerste kandidaat. Raf valt af en ziet rood.
  await paneel.getByRole("heading", { name: "De executie" }).click();
  await host.keyboard.press(" ");
  await expect(mededeling).toContainText("Je ligt eruit.");

  // Ongedaan maken zet de onthulling terug.
  await paneel.getByRole("button", { name: "Ongedaan maken" }).click();
  await expect(
    paneel.getByRole("button", { name: "Onthul", exact: true }),
  ).toBeVisible();
  await expect(mededeling).toContainText("Nog niet onthuld.");
  await paneel.getByRole("heading", { name: "De executie" }).click();
  await host.keyboard.press(" ");
  await expect(mededeling).toContainText("Je ligt eruit.");

  for (let stap = 0; stap < 3; stap += 1) {
    await paneel.getByRole("button", { name: "Volgende", exact: true }).click();
    await paneel.getByRole("button", { name: "Onthul", exact: true }).click();
  }
  await paneel.getByRole("button", { name: "Volgende", exact: true }).click();
  await expect(mededeling).toContainText("Afvaller: Raf");

  await host.setViewportSize({ width: 320, height: 800 });
  await geenOverloop(host, "het executiepaneel op 320 pixels");
  await host.setViewportSize({ width: 1280, height: 900 });

  const popupPromise = host.waitForEvent("popup");
  await paneel.getByRole("button", { name: "Projectie openen" }).click();
  const scherm = await popupPromise;
  await scherm.waitForLoadState("domcontentloaded");
  await expect(scherm.locator(".executie-beeld")).toBeVisible({
    timeout: 15_000,
  });
  await expect(scherm.getByText("De groep heeft gesproken.")).toBeVisible();
  await expect(scherm.getByText("Raf", { exact: true }).first()).toBeVisible();
  await expect(scherm.locator(".site-header")).toBeHidden();
  await expect(scherm.locator(".site-footer")).toBeHidden();
  await expect(scherm.getByText("De mol is")).toHaveCount(0);

  // De mol komt pas na een bevestiging in beeld.
  host.on("dialog", (dialog) => void dialog.accept());
  await paneel.getByRole("button", { name: "Onthul de mol" }).click();
  await expect(paneel.locator(".status")).toContainText("Mol: Noor");
  await expect(scherm.getByText("De mol is")).toBeVisible();
  await expect(scherm.getByText("Noor", { exact: true }).first()).toBeVisible();

  // Een herlaad hervat op dezelfde stap en de uitslag blijft.
  await host.reload();
  const naHerlaad = host.locator(".executie-paneel");
  await expect(naHerlaad.locator(".status")).toContainText("Mol: Noor", {
    timeout: 15_000,
  });

  await naHerlaad
    .getByRole("button", { name: "Volgende", exact: true })
    .click();
  await expect(
    naHerlaad.getByRole("heading", { name: "Terugblik" }),
  ).toBeVisible();
  await naHerlaad
    .getByRole("button", { name: "Rond de executie af" })
    .click();

  const log = await host.evaluate(() => {
    const opslag = localStorage.getItem("pqwidm:v1:sessies");
    if (!opslag) return [];
    const data = JSON.parse(opslag) as {
      sessies: Array<{ log: Array<{ regel: string }> }>;
    };
    return data.sessies[0]?.log.map((regel) => regel.regel) ?? [];
  });
  expect(log.some((regel) => regel.includes("afgerond"))).toBe(true);
  expect(log.some((regel) => regel.includes("Raf"))).toBe(true);

  await scherm.close();
  await context.close();
});

test("bij EigenScherm ziet elke speler alleen de eigen uitslag", async ({
  browser,
}) => {
  // Drie schermen en een hele ceremonie: dit duurt bijna een halve minuut.
  test.slow();
  const context = await browser.newContext();
  const host = await context.newPage();
  await seedExecutieSessie(
    host,
    EXECUTIE_WIDM.replace("Weergave => Projector", "Weergave => EigenScherm"),
  );
  await seedAllePanelen(host);
  await host.goto("/spelleider/?als=spelleider");

  async function laatToe(naam: string): Promise<Page> {
    const speler = await context.newPage();
    await seedAlleenLokaal(speler);
    await speler.goto(`/speler/?als=speler&kamer=${KAMER}`);
    await speler.getByRole("button", { name: naam, exact: true }).click();
    await expect(
      speler.getByRole("heading", {
        name: "Je bent verbonden. Wacht tot de spelleider je toelaat.",
      }),
    ).toBeVisible();
    const wachtrij = host.locator("li.is-wacht", { hasText: naam });
    await expect(wachtrij).toBeVisible();
    await wachtrij.getByRole("button", { name: "Toelaten" }).click();
    await expect(
      speler.getByRole("heading", { name: "Je bent er." }),
    ).toBeVisible();
    return speler;
  }

  const raf = await laatToe("Raf");
  const tiamo = await laatToe("Tiamo");

  const paneel = host.locator(".executie-paneel");
  await paneel.getByRole("button", { name: "Raf", exact: true }).click();
  await paneel.getByRole("button", { name: "Begin de executie" }).click();
  const volgende = paneel.getByRole("button", { name: "Volgende", exact: true });
  await volgende.click();
  await volgende.click();
  await expect(paneel.locator(".status .mededeling")).toContainText(
    "Kandidaat 1 van 4: Raf",
  );

  const rafUitslag: Locator = raf.locator(".speler-uitslag");
  // Zolang Raf niet onthuld is, wachten beide spelers nog.
  await expect(rafUitslag.getByRole("heading")).toContainText(
    "Wacht op de spelleider",
  );

  await paneel.getByRole("button", { name: "Onthul", exact: true }).click();
  await expect(
    rafUitslag.getByRole("heading", { name: "Je ligt eruit." }),
  ).toBeVisible({ timeout: 15_000 });
  // Tiamo is nog niet geweest en ziet dus nog niets van Raf.
  await expect(
    tiamo.locator(".speler-uitslag").getByRole("heading"),
  ).toContainText("Wacht op de spelleider");
  await expect(tiamo.locator(".speler-uitslag")).not.toContainText(
    "Je ligt eruit.",
  );

  // Bram, Noor en Tiamo komen daarna langs. Iedereen wordt onthuld.
  for (let stap = 0; stap < 3; stap += 1) {
    await volgende.click();
    await paneel.getByRole("button", { name: "Onthul", exact: true }).click();
  }
  await expect(
    tiamo.locator(".speler-uitslag").getByRole("heading", { name: "Je blijft." }),
  ).toBeVisible({ timeout: 15_000 });
  await expect(
    rafUitslag.getByRole("heading", { name: "Je ligt eruit." }),
  ).toBeVisible();
  await expect(tiamo.locator(".speler-uitslag")).not.toContainText(
    "Je ligt eruit.",
  );

  await context.close();
});

test("automatische timing loopt zelf door", async ({
  context,
}) => {
  const host = await context.newPage();
  await seedExecutieSessie(
    host,
    EXECUTIE_WIDM.replace("Timing => Handmatig", "Timing => Automatisch").replace(
      "Bron => Handmatig",
      "Bron => Test",
    ),
  );
  await seedAllePanelen(host);
  await host.goto("/spelleider/?als=spelleider");

  const paneel = host.locator(".executie-paneel");
  await paneel.getByRole("button", { name: "Begin de executie" }).click();

  // Niemand klikt. De klok gaat vanzelf naar de kandidaten.
  await expect(paneel.locator(".status .mededeling")).toContainText(
    "Kandidaat 1 van 4",
    { timeout: 15_000 },
  );
  await expect(paneel.locator(".status")).toContainText("Mol: nog geheim");

  await context.close();
});
