import { expect, test } from "@playwright/test";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const bestand = join(process.cwd(), "dist", "pq-widm.html");

test("het losse bestand opent zonder server", async ({ page }) => {
  test.skip(
    !existsSync(bestand),
    "dist/pq-widm.html ontbreekt; draai bun run build:single",
  );
  await page.goto(pathToFileURL(bestand).href);
  await expect(
    page.getByRole("heading", { name: "Bereid je avond voor." }),
  ).toBeVisible();
  await expect(page.getByText("Je gebruikt het losse bestand.")).toBeVisible();
});
