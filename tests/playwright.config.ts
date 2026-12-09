import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  outputDir: "./test-results",
  workers: 1,
  timeout: 30_000,
  use: {
    baseURL: "http://127.0.0.1:5174",
    channel: "chrome",
    headless: true,
    // De app volgt de apparaattaal. De bestaande flows zijn Nederlands, dus de
    // testbrowser praat Nederlands. De taaltest kiest zelf Engels.
    locale: "nl-NL",
  },
  webServer: {
    command: "bun run dev -- --host 127.0.0.1 --port 5174",
    url: "http://127.0.0.1:5174",
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
