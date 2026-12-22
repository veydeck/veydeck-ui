import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  testMatch: [
    "component-behavior.spec.ts",
    "select-position.spec.ts",
    "theme.spec.ts",
    "layout.spec.ts",
    "tooltip-cursor.spec.ts",
    "date-time-range-width.spec.ts",
  ],
  grep: /vue/i,
  grepInvert: /\breact\b/i,
  fullyParallel: false,
  workers: 1,
  reporter: [
    ["list"],
    ["html", { outputFolder: "playwright-report/vue", open: "never" }],
    ["json", { outputFile: "artifacts/vue/results.json" }],
  ],
  use: {
    headless: true,
    trace: "retain-on-failure",
    viewport: { width: 1280, height: 900 },
  },
  projects: [
    { name: "vue-chromium", use: { browserName: "chromium" } },
    { name: "vue-chrome", use: { browserName: "chromium", channel: "chrome" } },
    { name: "vue-edge", use: { browserName: "chromium", channel: "msedge" } },
    {
      name: "vue-firefox",
      use: { browserName: "firefox" },
    },
    {
      name: "vue-webkit",
      use: { browserName: "webkit" },
    },
  ],
  webServer: {
    command: "pnpm -C playground dev --host 127.0.0.1 --port 4173",
    port: 4173,
    reuseExistingServer: true,
  },
});
