import { expect, test } from "@playwright/test";
import { KAMER, seedAlleenLokaal, seedSessie } from "./helpers";

test("spelleider, scherm en speler doorlopen de lobby en herstellen een reload", async ({
  browser,
}) => {
  const context = await browser.newContext();
  const host = await context.newPage();
  await seedSessie(host);
  await host.goto("/spelleider/?als=spelleider");
  await expect(host.getByRole("heading", { name: "Lobby" })).toBeVisible();
  await expect(host.locator(".kamer-code")).toHaveText(KAMER);
  await expect(
    host.getByRole("img", { name: "QR-code om mee te doen" }),
  ).toBeVisible();

  const scherm = await context.newPage();
  await seedAlleenLokaal(scherm);
  await scherm.goto(`/scherm/?als=scherm&kamer=${KAMER}`);
  await expect(
    scherm.getByRole("heading", { name: "De Testavond" }),
  ).toBeVisible();
  await expect(scherm.getByText("4 spelers")).toBeVisible();

  const speler = await context.newPage();
  await seedAlleenLokaal(speler);
  await speler.goto(`/speler/?als=speler&kamer=${KAMER}`);
  await speler.getByRole("button", { name: "Tiamo" }).click();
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

  await speler.getByRole("button", { name: "Stuur een proefbericht" }).click();
  await expect(
    host.getByText("Proefbericht van Tiamo ontvangen."),
  ).toBeVisible();
  await expect(
    speler.getByText("De spelleider ontving je bericht."),
  ).toBeVisible();

  await host.reload();
  await expect(host.locator(".kamer-code")).toHaveText(KAMER);
  await expect(
    scherm.getByRole("heading", { name: "De Testavond" }),
  ).toBeVisible();
  await expect(host.locator(".deelnemers li", { hasText: "Tiamo" })).toBeVisible();
  await expect(host.locator(".deelnemers li", { hasText: "Scherm" })).toBeVisible();

  await speler.reload();
  await expect(
    speler.getByRole("heading", { name: "Je bent er." }),
  ).toBeVisible();

  await context.close();
});
