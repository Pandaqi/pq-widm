import { defineConfig } from "@playwright/test";
import { fileURLToPath } from "node:url";

const projectRoot = fileURLToPath(new URL("..", import.meta.url));

export default defineConfig({
  testDir: "./e2e-docs",
  outputDir: "./test-results-docs",
  workers: 1,
  timeout: 60_000,
  use: {
    baseURL: "http://127.0.0.1:5175/pq-widm/",
    channel: "chrome",
    headless: true,
    viewport: { width: 320, height: 720 },
  },
  webServer: {
    command: "bunx vitepress dev docs --host 127.0.0.1 --port 5175",
    cwd: projectRoot,
    url: "http://127.0.0.1:5175/pq-widm/",
    reuseExistingServer: true,
    timeout: 180_000,
  },
});
