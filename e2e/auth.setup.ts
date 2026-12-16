import { expect, test as setup } from "@playwright/test";
import { MIN_FILL_MS } from "@/server/bot-fields";
import { E2E_PASSWORD, E2E_USER } from "./env";

/**
 * Logs in once (D19) with the public demo credentials (D51) and keeps the
 * session cookie for every project.
 */
setup("login", async ({ page }) => {
  // Wait for hydration: a field filled before it is emptied by React.
  await page.goto("/login", { waitUntil: "networkidle" });
  await expect(page.getByTestId("demo-user")).toHaveText(E2E_USER);
  await expect(page.getByTestId("demo-password")).toHaveText(E2E_PASSWORD);
  const user = page.getByTestId("field-user");
  const password = page.getByTestId("field-password");
  await expect(async () => {
    await page.getByTestId("demo-fill").click();
    await expect(user).toHaveValue(E2E_USER, { timeout: 500 });
    await expect(password).toHaveValue(E2E_PASSWORD, { timeout: 500 });
  }).toPass();
  // A form sent sooner than a person could is rejected (D51).
  await page.waitForTimeout(MIN_FILL_MS);
  await page.getByTestId("login-submit").click();
  await expect(page).toHaveURL(/\/runs$/);
  await page.context().storageState({ path: "e2e/.auth/state.json" });
});
