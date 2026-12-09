import { expect, test } from "@playwright/test";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const bestand = join(process.cwd(), "dist", "pq-widm.html");

test("het losse bestand opent zonder server en zonder netwerk", async ({
  page,
}) => {
  test.skip(
    !existsSync(bestand),
    "dist/pq-widm.html ontbreekt; draai bun run build:single",
  );
  const verzoeken: string[] = [];
  page.on("request", (verzoek) => verzoeken.push(verzoek.url()));

  await page.goto(pathToFileURL(bestand).href);
  await expect(
    page.getByRole("heading", { name: "Bereid je avond voor." }),
  ).toBeVisible();
  await expect(page.getByText("Je gebruikt het losse bestand.")).toBeVisible();

  const extern = verzoeken.filter(
    (url) => !url.startsWith("file://") && !url.startsWith("data:"),
  );
  expect(extern, "de core doet geen netwerkverzoek").toEqual([]);
});

test("een losse tool opent zonder hub of server", async ({ page }) => {
  const tool = join(process.cwd(), "dist", "offline", "timer", "index.html");
  test.skip(
    !existsSync(tool),
    "dist/offline/timer/index.html ontbreekt; draai bun run build:tools",
  );
  await page.goto(pathToFileURL(tool).href);
  await expect(
    page.getByRole("heading", { name: "Timer", level: 1 }),
  ).toBeVisible();
});
