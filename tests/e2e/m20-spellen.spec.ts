import { expect, test } from "@playwright/test";
import { seedSpellenSessie, SPELLEN_MINIMAAL_WIDM, seedAllePanelen } from "./helpers";

test("de spelleider beheert jokers, de pot en een veiling en draait een stap terug", async ({
  page,
}) => {
  await seedSpellenSessie(page);
  await page.goto("/tool/spellen");

  await expect(page.getByRole("heading", { name: "Spellen", level: 1 })).toBeVisible();

  await page.getByRole("tab", { name: "Bezit" }).click();
  const noor = page.locator(".speler-kaart", { hasText: "Noor" });
  const jokerTeller = noor.locator(".teller", { hasText: "Jokers" });
  await jokerTeller.getByRole("button", { name: "+1" }).click();
  await expect(jokerTeller).toContainText("Jokers: 1");

  await page.getByRole("tab", { name: "Pot" }).click();
  await page.getByLabel("Bedrag").fill("250");
  await page.getByRole("button", { name: "Pot + bedrag" }).click();
  await expect(page.locator(".cijfers div", { hasText: "Pot" })).toContainText(
    "€ 250",
  );
  await page.getByRole("button", { name: "Pot + bedrag" }).click();

  await page.getByRole("tab", { name: "Veiling" }).click();
  await page.getByRole("button", { name: "Nieuwe veiling" }).click();
  const nieuwe = page.locator(".speler-kaart", { hasText: "Nieuwe veiling" });
  await nieuwe.getByLabel("Bod").fill("150");
  await nieuwe.getByRole("button", { name: "Bod uitbrengen" }).click();
  await expect(nieuwe).toContainText("Tiamo voor € 150");
  await nieuwe.getByRole("button", { name: "Sluit veiling" }).click();
  await expect(nieuwe).toContainText("gesloten");

  await page.getByRole("tab", { name: "Spel" }).click();
  await page.getByRole("button", { name: "Laatste stap terug" }).click();
  await page.getByRole("tab", { name: "Veiling" }).click();
  await expect(nieuwe).toContainText("open");
});

test("een gekozen vrijstelling in het executiepaneel boekt de juiste soort af", async ({
  page,
}) => {
  await seedAllePanelen(page);
  await seedSpellenSessie(page);
  await page.goto("/tool/spellen");
  await page.getByRole("tab", { name: "Bezit" }).click();
  const noor = page.locator(".speler-kaart", { hasText: "Noor" });
  await noor.getByRole("button", { name: "Groen +1" }).click();
  await noor.getByRole("button", { name: "Zwart +1" }).click();

  await page.goto("/spelleider/?als=spelleider");
  const paneel = page.locator(".executie-paneel");
  await expect(
    paneel.getByRole("button", { name: /Noor.*groen/ }),
  ).toBeVisible();
  await paneel.getByRole("button", { name: /Noor.*zwart/ }).click();
  await paneel.getByLabel("Doelwit").selectOption("Bram");
  await paneel
    .locator(".kies-blok", { hasText: "Kies de afvaller" })
    .getByRole("button", { name: "Bram", exact: true })
    .click();
  await paneel.getByRole("button", { name: "Begin de executie" }).click();
  await expect(
    paneel.getByRole("button", { name: "Stop de executie" }),
  ).toBeVisible();

  await page.goto("/tool/spellen");
  await page.getByRole("tab", { name: "Bezit" }).click();
  const na = page.locator(".speler-kaart", { hasText: "Noor" });
  await expect(na).toContainText("1 groen");
  await expect(na).toContainText("0 zwart");
});

test("de stand blijft na een herlaad en de veilingklok en penningmeester werken", async ({
  page,
}) => {
  await seedSpellenSessie(page);
  await page.goto("/tool/spellen");

  await page.getByRole("tab", { name: "Bezit" }).click();
  const noor = page.locator(".speler-kaart", { hasText: "Noor" });
  await noor.locator(".teller", { hasText: "Jokers" }).getByRole("button", { name: "+1" }).click();

  await page.reload();
  await page.getByRole("tab", { name: "Bezit" }).click();
  await expect(
    page.locator(".speler-kaart", { hasText: "Noor" }).locator(".teller", { hasText: "Jokers" }),
  ).toContainText("Jokers: 1");

  await page.getByRole("tab", { name: "Pot" }).click();
  await page.getByLabel("Penningmeester").selectOption("Bram");
  await page.getByRole("button", { name: "Wissel penningmeester" }).click();
  await expect(page.locator(".vlak", { hasText: "Huidige penningmeester" })).toContainText(
    "Bram",
  );

  await page.getByRole("tab", { name: "Veiling" }).click();
  const veiling = page.locator(".speler-kaart", { hasText: "Kavel 1" });
  await veiling.getByRole("button", { name: "Start klok" }).click();
  await expect(veiling).toContainText("loopt");
});
