import { defineConfig, devices } from "@playwright/test";
import { BASE_URL, serverEnv } from "./e2e/support/env";

// Runs the production build against its own database (ruka_e2e_test).
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  globalSetup: "./e2e/support/global-setup.ts",
  use: { baseURL: BASE_URL, trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "pnpm build && pnpm start",
    url: `${BASE_URL}/sign-in`,
    env: serverEnv,
    timeout: 300_000,
    reuseExistingServer: false,
  },
});
