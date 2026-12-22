import { expect, test } from "@playwright/test";
import { seedTimerSessie, seedAllePanelen } from "./helpers";

test("paneelsleutels zijn uniek en de decorator meet niet opnieuw", async ({
  page,
}) => {
  await seedAllePanelen(page);
  await seedTimerSessie(page);
  await page.goto("/spelleider/?als=spelleider&panelen-debug=1");

  const paneel = page.locator(".timer-paneel");
  await expect(
    paneel.getByRole("heading", { name: "De timer", exact: true }),
  ).toBeVisible();

  const panelen = page.locator("section[data-paneel-sleutel]");
  await expect(panelen.first()).toBeVisible();

  const sleutels = await panelen.evaluateAll((nodes) =>
    nodes.map((node) => (node as HTMLElement).dataset.paneelSleutel ?? ""),
  );
  expect(sleutels.length).toBeGreaterThan(2);
  expect(new Set(sleutels).size).toBe(sleutels.length);
  for (const sleutel of sleutels) {
    expect(sleutel.startsWith("/spelleider::")).toBe(true);
  }

  const metingen = await panelen.evaluateAll((nodes) =>
    nodes.map((node) => (node as HTMLElement).dataset.paneelMetingen ?? ""),
  );
  expect(metingen.every((waarde) => waarde === "1")).toBe(true);

  // De keuze van een paneel blijft na een herlaad bij dat ene paneel.
  const eerste = page.locator("#e2e-paneel-gelijk");
  await eerste.locator(".paneel-inklap").click();
  await expect(eerste).toHaveClass(/is-ingeklapt/);
  await page.reload();
  await expect(eerste).toHaveClass(/is-ingeklapt/);
  await expect(paneel).not.toHaveClass(/is-ingeklapt/);

  const naReload = await panelen.evaluateAll((nodes) =>
    nodes.map((node) => (node as HTMLElement).dataset.paneelMetingen ?? ""),
  );
  expect(naReload.every((waarde) => waarde === "1")).toBe(true);

  await paneel.getByRole("button", { name: "Start de timer" }).click();
  await page.waitForTimeout(1500);

  const na = await panelen.evaluateAll((nodes) =>
    nodes.map((node) => (node as HTMLElement).dataset.paneelMetingen ?? ""),
  );
  expect(na).toEqual(naReload);
});
