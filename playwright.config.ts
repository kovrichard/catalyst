import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  use: {
    // biome-ignore lint/style/noProcessEnv: Playwright selects the CI app URL.
    baseURL: process.env.BASE_URL || "http://127.0.0.1:3000",
    // biome-ignore lint/style/noProcessEnv: Local environments may provide a system browser.
    launchOptions: process.env.PLAYWRIGHT_EXECUTABLE_PATH
      ? {
          // biome-ignore lint/style/noProcessEnv: Local environments may provide a system browser.
          executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH,
        }
      : undefined,
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
