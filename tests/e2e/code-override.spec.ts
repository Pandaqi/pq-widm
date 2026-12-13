import { expect, test } from "@playwright/test";
import { maakZip } from "../../scripts/zip";
import { openPaneel } from "./helpers";

const WIDM = `# Pakket
Naam => Eigen code
Thema => basis

# Spelers
## Tiamo
## Noor

# Mol
## Noor

# Opdrachten
## De avond
### Code
Naam => De kluis
Afsluiten => Handmatig

#### Slot: hek
Kop => Het hek
Code => 4711
`;

const CODE = `
app.override("code", {
  start(ctx) {
    const records = Array.isArray(ctx.waarden.records) ? ctx.waarden.records : [];
    const eerste = records[0];
    const kop =
      eerste && eerste.waarden && typeof eerste.waarden.kop === "string"
        ? eerste.waarden.kop
        : "geen slot";
    const regel = document.createElement("p");
    regel.className = "eigen-code";
    regel.textContent = "Eigen code: " + kop;
    ctx.root.append(regel);
  }
});
`;

test("een pakketoverride vervangt de losse codepagina", async ({ page }) => {
  await page.goto("/#/");
  await expect(
    page.getByRole("heading", { name: "Bereid je avond voor." }),
  ).toBeVisible();

  const zip = maakZip({
    "pakket.widm": WIDM,
    "code/main.js": CODE,
  });
  await page.locator('input[type="file"]').setInputFiles({
    name: "eigen-code.widm-pakket",
    mimeType: "application/zip",
    buffer: Buffer.from(zip),
  });

  const dialoog = page.getByRole("dialog");
  await expect(dialoog).toBeVisible();
  await dialoog.getByRole("button", { name: "Laad pakket" }).click();
  await expect(page).toHaveURL(/#\/pakket\//);

  await page.getByRole("link", { name: "Home", exact: true }).click();
  // De home staat in de editmodus: elk hulpmiddel van het pakket linkt naar
  // zijn eigen pagina, waar de pakketcode de losse code vervangt.
  await page
    .locator('section[aria-labelledby="edit-tools-kop"]')
    .getByRole("article")
    .filter({ hasText: "Code" })
    .getByRole("link", { name: "Ga naar de editor" })
    .click();

  await expect(page).toHaveURL(/\/tool\/code\/?$/);
  await expect(page.locator(".eigen-code")).toContainText(
    "Eigen code: Het hek",
  );
  await expect(page.locator(".code-speler")).toHaveCount(0);
});
