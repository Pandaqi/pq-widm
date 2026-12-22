import { expect, test, type Page } from "@playwright/test";
import { seedSchermenSessie, seedAllePanelen } from "./helpers";

async function geenOverloop(page: Page, waar: string): Promise<void> {
  const overloop = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overloop, `overloop bij ${waar}`).toBeLessThanOrEqual(1);
}

test("de show volgt in een tweede venster en zwart is direct te herstellen", async ({
  context,
}) => {
  const host = await context.newPage();
  await seedAllePanelen(host);
  await seedSchermenSessie(host);
  await host.goto("/spelleider/?als=spelleider");

  const paneel = host.locator(".schermen-paneel");
  await expect(paneel.getByRole("heading", { name: "Schermen" })).toBeVisible();
  await paneel.getByRole("button", { name: "Start de show" }).click();

  await expect(paneel.getByText("Welkom bij de avond.")).toBeVisible();
  await expect(paneel.locator(".notitie")).toContainText(
    "Groeten doen en de deur dicht.",
  );
  await expect(paneel.locator(".hierna")).toContainText("opdracht");

  await host.setViewportSize({ width: 320, height: 800 });
  await geenOverloop(host, "het schermenpaneel op 320 pixels");
  await host.setViewportSize({ width: 1280, height: 900 });

  const popupPromise = host.waitForEvent("popup");
  await paneel.getByRole("button", { name: "Projectie openen" }).click();
  const scherm = await popupPromise;
  await scherm.waitForLoadState("domcontentloaded");

  await expect(scherm.locator(".projectie")).toBeVisible({ timeout: 15_000 });
  await expect(scherm.getByText("Welkom bij de avond.")).toBeVisible();
  const hint = scherm.locator(".projectie-hint");
  await expect(hint).toBeVisible();
  await expect(
    hint.getByRole("button", { name: "Volledig scherm" }),
  ).toBeVisible();
  await expect(scherm.locator(".site-header")).toBeHidden();
  await expect(scherm.locator(".site-footer")).toBeHidden();

  await paneel.getByRole("button", { name: "Volgende", exact: true }).click();
  await expect(
    scherm.getByText("De opdracht begint bij het bord."),
  ).toBeVisible();

  // Een herlaad van het projectievenster komt terug op dezelfde scène.
  await scherm.reload();
  await expect(
    scherm.getByText("De opdracht begint bij het bord."),
  ).toBeVisible({ timeout: 15_000 });

  await paneel.getByRole("button", { name: "Zwart", exact: true }).click();
  await expect(scherm.locator(".weergave.zwart")).toBeVisible();
  await expect(paneel.locator(".status .markeer")).toHaveText(
    "Zwart beeld",
  );

  await paneel.getByRole("button", { name: "Toon weer" }).click();
  await expect(
    scherm.getByText("De opdracht begint bij het bord."),
  ).toBeVisible();
  await expect(scherm.locator(".weergave.zwart")).toHaveCount(0);

  await paneel.getByRole("button", { name: "Vorige", exact: true }).click();
  await expect(scherm.getByText("Welkom bij de avond.")).toBeVisible();

  await scherm.close();
  await context.close();
});

test("een oude peer na een herlaad kaapt de zwarte stand niet", async ({
  context,
}) => {
  // Laat het afscheid van de oude pagina vallen. De host houdt die peer dan
  // naast de nieuwe peer. Zonder een juiste keuze gaat de zwarte stand naar
  // de dode peer en blijft het scherm op de oude scène staan.
  await context.addInitScript(() => {
    const origineel = BroadcastChannel.prototype.postMessage;
    let wegGedropt = false;
    BroadcastChannel.prototype.postMessage = function (
      this: BroadcastChannel,
      bericht: unknown,
    ) {
      const envelop = bericht as { soort?: string } | null;
      if (!wegGedropt && envelop?.soort === "weg") {
        wegGedropt = true;
        return;
      }
      return origineel.call(this, bericht);
    };
  });

  const host = await context.newPage();
  await seedAllePanelen(host);
  await seedSchermenSessie(host);
  await host.goto("/spelleider/?als=spelleider");

  const paneel = host.locator(".schermen-paneel");
  await paneel.getByRole("button", { name: "Start de show" }).click();
  await expect(paneel.getByText("Welkom bij de avond.")).toBeVisible();

  const popupPromise = host.waitForEvent("popup");
  await paneel.getByRole("button", { name: "Projectie openen" }).click();
  const scherm = await popupPromise;
  await scherm.waitForLoadState("domcontentloaded");
  await expect(scherm.locator(".projectie")).toBeVisible({ timeout: 15_000 });
  await expect(scherm.getByText("Welkom bij de avond.")).toBeVisible();

  await scherm.reload();
  await expect(scherm.getByText("Welkom bij de avond.")).toBeVisible({
    timeout: 15_000,
  });
  // De nieuwe pagina stuurt elke 5 seconden een ping. Laat die ronde komen,
  // zodat de host beide peers ziet voordat de zwarte stand vertrekt.
  await scherm.waitForTimeout(6000);

  await paneel.getByRole("button", { name: "Zwart", exact: true }).click();
  await expect(scherm.locator(".weergave.zwart")).toBeVisible({
    timeout: 10_000,
  });
  await expect(paneel.locator(".status .markeer")).toHaveText("Zwart beeld");

  await context.close();
});

test("een geblokkeerd venster geeft een werkende tweede route", async ({
  page,
}) => {
  await seedAllePanelen(page);
  await seedSchermenSessie(page);
  await page.goto("/spelleider/?als=spelleider");
  const paneel = page.locator(".schermen-paneel");
  await paneel.getByRole("button", { name: "Start de show" }).click();

  await page.evaluate(() => {
    window.open = () => null;
  });
  await paneel.getByRole("button", { name: "Projectie openen" }).click();

  const popup = paneel.locator(".popup");
  await expect(
    popup.getByRole("heading", {
      name: "Het tweede venster werd geblokkeerd",
    }),
  ).toBeVisible();
  const link = popup.getByRole("link", { name: "Open in nieuw tabblad" });
  await expect(link).toBeVisible();
  const href = await link.getAttribute("href");
  expect(href).toContain("als=scherm");
  expect(href).toContain("kamer=");

  await page.setViewportSize({ width: 320, height: 800 });
  await geenOverloop(page, "de popup-uitleg op 320 pixels");
});
