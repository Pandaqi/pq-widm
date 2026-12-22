import { expect, test } from "@playwright/test";
import {
  KAMER,
  seedAlleenLokaal,
  seedTestSessie, seedAllePanelen } from "./helpers";

/**
 * Het herstelscenario uit M17: de speler herlaadt midden in de test en gaat
 * verder waar hij was. De antwoorden staan lokaal en de host houdt de stand
 * in de sessie bij.
 */
test("een herlaad midden in de test bewaart de antwoorden", async ({
  context,
}) => {
  const host = await context.newPage();
  await seedAllePanelen(host);
  await seedTestSessie(host);
  await host.goto("/spelleider/?als=spelleider");
  await host.getByRole("button", { name: "Start de test" }).click();
  await expect(host.getByText("Bezig", { exact: true }).first()).toBeVisible();

  const speler = await context.newPage();
  await seedAlleenLokaal(speler);
  await speler.goto(`/speler/?als=speler&kamer=${KAMER}`);
  await speler.getByRole("button", { name: "Tiamo" }).click();

  const wachtrij = host.locator("li.is-wacht", { hasText: "Tiamo" });
  await wachtrij.getByRole("button", { name: "Toelaten" }).click();
  await speler.getByRole("button", { name: "Begin met de test" }).click();

  await speler.locator(".optie", { hasText: "Noor" }).click();
  await speler.getByRole("button", { name: "Volgende" }).click();
  await expect(
    speler.getByText("Hoeveel sleutels hingen er aan het bord?"),
  ).toBeVisible();

  await speler.reload();
  await expect(
    speler.getByText("Hoeveel sleutels hingen er aan het bord?"),
  ).toBeVisible();
  await expect(
    speler.getByText("Wie verliet als eerste de kamer?"),
  ).toHaveCount(0);
  const bewaard = await speler.evaluate(() => {
    const sleutel = Object.keys(localStorage).find((naam) =>
      naam.startsWith("widm-test-v2-"),
    );
    return sleutel
      ? JSON.parse(localStorage.getItem(sleutel) ?? "{}")
      : null;
  });
  expect(bewaard?.antwoorden?.v1?.waarde).toBe("Noor");

  await speler.locator(".invoer.getal").fill("3");
  await speler.getByRole("button", { name: "Volgende" }).click();
  await speler.locator(".optie", { hasText: "Saboteerde de klok" }).click();
  await speler.getByRole("button", { name: "Inleveren" }).click();
  await expect(
    speler.getByRole("heading", { name: "Je antwoorden zijn binnen" }),
  ).toBeVisible();

  await expect(host.getByText("1 van 4 spelers klaar")).toBeVisible();
  await host.reload();
  await expect(host.getByText("1 van 4 spelers klaar")).toBeVisible();
});
