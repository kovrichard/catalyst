import { MOCKATOO_URL } from "@mockatoo/connect-better-auth";
import { expect, test } from "@playwright/test";

const email = process.env.MOCKATOO_TEST_EMAIL;
const password = process.env.MOCKATOO_TEST_PASSWORD;
const dashboardUrl = /dashboard/;

test("Google sign-in reaches Mockatoo without credentials", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Google" }).click();
  await expect(page).toHaveURL(new RegExp(`^${new URL(MOCKATOO_URL).origin}`));
});

test("Google sign-in completes with Mockatoo credentials", async ({ page }) => {
  // biome-ignore lint/suspicious/noSkippedTests: CI intentionally skips without test secrets.
  test.skip(!email || !password, "Mockatoo test credentials are not configured");
  await page.goto("/login");
  await page.getByRole("button", { name: "Google" }).click();
  await page.locator("#email").fill(email as string);
  await page.locator("#password").fill(password as string);
  await page.getByRole("button", { name: "Log in with password" }).click();
  await page.getByRole("button", { name: "Authorize" }).click();
  await expect(page).toHaveURL(dashboardUrl);
});
