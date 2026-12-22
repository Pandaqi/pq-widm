import { expect, test, type Locator } from "@playwright/test";
import { seedSpellenSessie, seedTestSessie } from "./helpers";

async function rijStijl(locator: Locator): Promise<{
  borderRadius: string;
  display: string;
  weergave: string;
}> {
  return locator.evaluate((element) => {
    const stijl = getComputedStyle(element);
    return {
      borderRadius: stijl.borderRadius,
      display: stijl.display,
      weergave:
        element.closest<HTMLElement>("[data-spelersweergave]")?.dataset
          .spelersweergave ?? "",
    };
  });
}

test("dashboard en een tool gebruiken dezelfde spelersweergave", async ({
  context,
}) => {
  const dashboardPagina = await context.newPage();
  await seedTestSessie(dashboardPagina);
  // Het spelersblok staat standaard uit op het dashboard.
  await dashboardPagina.addInitScript(() => {
    localStorage.setItem("pqwidm:v1:dashboard-delen", JSON.stringify(["spelers"]));
  });
  await dashboardPagina.goto("/");

  const dashboardLijst = dashboardPagina.locator(
    '.dashboard [data-spelersweergave="gedeeld"]',
  );
  await expect(dashboardLijst).toBeVisible();
  const dashboardRij = dashboardLijst.locator(".speler-rij").first();
  await expect(dashboardRij).toBeVisible();
  await expect(dashboardRij.locator(".speler-avatar")).toHaveText(/^[A-Z]$/);
  const dashboardStijl = await rijStijl(dashboardRij);

  const toolPagina = await context.newPage();
  await toolPagina.goto("/");
  await toolPagina.evaluate(() => localStorage.clear());
  await seedSpellenSessie(toolPagina);
  await toolPagina.goto("/tool/spellen");
  await toolPagina.getByRole("tab", { name: "Bezit" }).click();

  const toolLijst = toolPagina.locator(
    '.speler-kaart [data-spelersweergave="gedeeld"]',
  );
  await expect(toolLijst.first()).toBeVisible();
  const toolRij = toolLijst.first().locator(".speler-rij").first();
  await expect(toolRij).toBeVisible();
  await expect(toolRij.locator(".speler-avatar")).toHaveText(/^[A-Z]$/);
  const toolStijl = await rijStijl(toolRij);

  expect(toolStijl).toEqual(dashboardStijl);
  expect(toolStijl.weergave).toBe("gedeeld");

  for (const pagina of [dashboardPagina, toolPagina]) {
    await pagina.setViewportSize({ width: 320, height: 800 });
  }
  for (const [naam, pagina, lijst] of [
    ["dashboard", dashboardPagina, dashboardLijst],
    ["spellen", toolPagina, toolLijst.first()],
  ] as const) {
    const overloop = await pagina.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overloop, `horizontale overloop op ${naam}`).toBeLessThanOrEqual(1);
    const past = await lijst.evaluate(
      (element) => element.getBoundingClientRect().width <= window.innerWidth,
    );
    expect(past, `${naam}spelerslijst past op 320 pixels`).toBe(true);
  }
});
