import { defineConfig } from "@playwright/test";
import basis from "../playwright.config";

export default defineConfig({
  ...basis,
  testDir: ".",
  outputDir: "../test-results",
  workers: 4,
});
