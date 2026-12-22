import {
  expect,
  test,
  type BrowserContext,
  type Page,
} from "@playwright/test";
import {
  KAMER,
  TIMER_WIDM,
  seedAlleenLokaal,
  seedTimerSessie, seedAllePanelen } from "./helpers";

async function laatSpelerToe(
  context: BrowserContext,
  host: Page,
  naam: string,
): Promise<Page> {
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

async function geenOverloop(page: Page, waar: string): Promise<void> {
  const overloop = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overloop, `overloop bij ${waar}`).toBeLessThanOrEqual(1);
}

test("de timer start, verlengt, pauzeert en overleeft een herlaad", async ({
  context,
}) => {
  const host = await context.newPage();
  await seedAllePanelen(host);
  await seedTimerSessie(host);
  await host.goto("/spelleider/?als=spelleider");

  const paneel = host.locator(".timer-paneel");
  await expect(
    paneel.getByRole("heading", { name: "De timer", exact: true }),
  ).toBeVisible();
  await expect(paneel.locator(".config")).toContainText("Duur: 2m");
  await expect(paneel.locator(".config")).toContainText("Fasen: 2 fasen");

  await paneel.getByRole("button", { name: "Start de timer" }).click();
  await expect(paneel.locator(".status .mededeling")).toContainText(
    "De timer loopt.",
  );

  // De projectie toont dezelfde klok als de spelleider.
  const popupPromise = host.waitForEvent("popup");
  await paneel.getByRole("button", { name: "Projectie openen" }).click();
  const scherm = await popupPromise;
  await scherm.waitForLoadState("domcontentloaded");
  await expect(scherm.locator(".timer-beeld")).toBeVisible({ timeout: 15_000 });
  const klok = scherm.locator(".timer-beeld .klok");
  await expect(klok).toHaveText(/0[12]:\d{2}/);
  await expect(scherm.locator(".site-header")).toBeHidden();

  // Erbij telt een minuut op, op beide schermen.
  await paneel.getByRole("button", { name: /Erbij/ }).click();
  await expect(klok).toHaveText(/0[23]:\d{2}/);

  // Pauzeren zet de klok stil.
  await paneel.getByRole("button", { name: "Pauzeer" }).click();
  await expect(paneel.locator(".status .mededeling")).toContainText(
    "De timer staat stil.",
  );
  const stilstaand = await klok.innerText();
  await host.waitForTimeout(1200);
  await expect(klok).toHaveText(stilstaand);

  // Na een herlaad staat dezelfde stand en dezelfde rest er weer.
  await host.reload();
  const na = host.locator(".timer-paneel");
  await expect(na.locator(".status .mededeling")).toContainText(
    "De timer staat stil.",
    { timeout: 15_000 },
  );
  await expect(na.getByRole("button", { name: "Hervat" })).toBeVisible();
  await expect(klok).toHaveText(stilstaand);

  await host.setViewportSize({ width: 320, height: 800 });
  await geenOverloop(host, "het timerpaneel op 320 pixels");

  await scherm.close();
  await context.close();
});

test("na nul staat TIJD op de projectie en meldt de host dat de tijd om is", async ({
  context,
}) => {
  const host = await context.newPage();
  await seedTimerSessie(
    host,
    TIMER_WIDM.replace("Duur => 2m", "Duur => 2s")
      .replace("Fases => 1m | 1m", "Fases => 1s | 1s")
      .replace("Waarschuwing => 30s", "Waarschuwing => 1s"),
  );
  await seedAllePanelen(host);
  await host.goto("/spelleider/?als=spelleider");

  const paneel = host.locator(".timer-paneel");
  await paneel.getByRole("button", { name: "Start de timer" }).click();

  const popupPromise = host.waitForEvent("popup");
  await paneel.getByRole("button", { name: "Projectie openen" }).click();
  const scherm = await popupPromise;
  await scherm.waitForLoadState("domcontentloaded");
  await expect(scherm.locator(".timer-beeld")).toBeVisible({ timeout: 15_000 });
  await expect(scherm.locator(".timer-beeld .groot")).toHaveText("TIJD", {
    timeout: 15_000,
  });
  await expect(paneel.locator(".status .mededeling")).toContainText(
    "De tijd is om.",
    { timeout: 15_000 },
  );

  await scherm.close();
  await context.close();
});

test("een speler drukt op de knop en wint", async ({ browser }) => {
  const context = await browser.newContext();
  const host = await context.newPage();
  await seedTimerSessie(
    host,
    TIMER_WIDM.replace("Modus => Aftellen", "Modus => Knop"),
  );
  await seedAllePanelen(host);
  await host.goto("/spelleider/?als=spelleider");

  const paneel = host.locator(".timer-paneel");
  await paneel.getByRole("button", { name: "Start de timer" }).click();
  await expect(paneel.locator(".status .mededeling")).toContainText(
    "De timer loopt.",
  );

  const speler = await laatSpelerToe(context, host, "Tiamo");
  const kaart = speler.locator(".speler-timer");
  const drukken = kaart.getByRole("button", { name: "Druk op de knop" });
  await expect(drukken).toBeVisible({ timeout: 15_000 });

  await drukken.click();
  await expect(kaart).toContainText("Tiamo was het eerst", {
    timeout: 15_000,
  });
  await expect(paneel).toContainText("Eerste indrukker: Tiamo");
  await expect(drukken).toHaveCount(0);

  await context.close();
});

test("een speler biedt en verlengt de veilingklok", async ({ browser }) => {
  const context = await browser.newContext();
  const host = await context.newPage();
  await seedTimerSessie(
    host,
    TIMER_WIDM.replace("Modus => Aftellen", "Modus => Veiling"),
  );
  await seedAllePanelen(host);
  await host.goto("/spelleider/?als=spelleider");

  const paneel = host.locator(".timer-paneel");
  await paneel.getByRole("button", { name: "Start de timer" }).click();
  await expect(paneel.locator(".status .mededeling")).toContainText(
    "De timer loopt.",
  );

  const speler = await laatSpelerToe(context, host, "Tiamo");
  const kaart = speler.locator(".speler-timer");
  const bieden = kaart.getByRole("button", { name: "Bod +50" });
  await expect(bieden).toBeVisible({ timeout: 15_000 });

  await bieden.click();
  await expect(kaart).toContainText("Bod 50", { timeout: 15_000 });
  await bieden.click();
  await expect(kaart).toContainText("Bod 100", { timeout: 15_000 });
  await expect(paneel).toContainText("Hoogste bod: 100");

  await context.close();
});

test("een speler met Interactief => Stop stopt de timer zelf", async ({
  browser,
}) => {
  const context = await browser.newContext();
  const host = await context.newPage();
  await seedAllePanelen(host);
  await seedTimerSessie(host);
  await host.goto("/spelleider/?als=spelleider");

  const paneel = host.locator(".timer-paneel");
  await paneel.getByRole("button", { name: "Start de timer" }).click();
  await expect(paneel.locator(".status .mededeling")).toContainText(
    "De timer loopt.",
  );

  const speler = await context.newPage();
  await seedAlleenLokaal(speler);
  await speler.goto(`/speler/?als=speler&kamer=${KAMER}`);
  await speler.getByRole("button", { name: "Tiamo", exact: true }).click();
  await expect(
    speler.getByRole("heading", {
      name: "Je bent verbonden. Wacht tot de spelleider je toelaat.",
    }),
  ).toBeVisible();
  const wachtrij = host.locator("li.is-wacht", { hasText: "Tiamo" });
  await expect(wachtrij).toBeVisible();
  await wachtrij.getByRole("button", { name: "Toelaten" }).click();
  await expect(
    speler.getByRole("heading", { name: "Je bent er." }),
  ).toBeVisible();

  // De speler ziet de klok en mag stoppen, verder niets.
  const kaart = speler.locator(".speler-timer");
  await expect(kaart.getByRole("heading", { name: "hoofdklok" })).toBeVisible({
    timeout: 15_000,
  });
  await expect(kaart.locator(".klok")).toHaveText(/0[12]:\d{2}/);
  await expect(kaart.getByRole("button", { name: "Stop de timer" })).toBeVisible();

  await kaart.getByRole("button", { name: "Stop de timer" }).click();
  await expect(kaart.locator(".klok")).toHaveText("TIJD", { timeout: 15_000 });
  await expect(paneel.locator(".status .mededeling")).toContainText(
    "De tijd is om.",
    { timeout: 15_000 },
  );

  await context.close();
});
