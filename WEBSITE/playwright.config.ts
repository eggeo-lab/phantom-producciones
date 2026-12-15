import { defineConfig, devices } from "@playwright/test";

const STAGING = "http://localhost:4174/phantom-producciones/", PRODUCTION = "http://localhost:4175/";
/** Con SITE_URL los tests de staging corren contra la web ya publicada. */
const live = process.env.SITE_URL;
const launch = { args: ["--autoplay-policy=no-user-gesture-required"] };

export default defineConfig({
  testDir: "./tests",
  timeout: 45_000,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 4,
  reporter: [["list"], ["json", { outputFile: "test-results/report.json" }]],
  use: { baseURL: live ?? STAGING, locale: "es-AR", trace: "retain-on-failure" },
  projects: [
    { name: "chromium", testIgnore: /production/, use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 }, launchOptions: launch } },
    { name: "android", testIgnore: /production|responsive/, use: { ...devices["Pixel 7"], launchOptions: launch } },
    { name: "iphone", testIgnore: /production|responsive/, use: { ...devices["iPhone 15"] } },
    { name: "firefox", testIgnore: /production|responsive/, use: { ...devices["Desktop Firefox"], viewport: { width: 1440, height: 900 } } },
    ...(live ? [] : [{ name: "production", testMatch: /production/, use: { ...devices["Desktop Chrome"], baseURL: PRODUCTION } }]),
  ],
  webServer: live ? undefined : [
    { command: "node scripts/serve.mjs 4174 /phantom-producciones out", url: `${STAGING}es/`, reuseExistingServer: true },
    { command: 'node scripts/serve.mjs 4175 "" out-production', url: `${PRODUCTION}es/`, reuseExistingServer: true },
  ],
});
