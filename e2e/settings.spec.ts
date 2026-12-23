import { expect, test } from "@playwright/test";

const password = "strong pass phrase 1";

test("rename the workspace, change the password, then delete the account", async ({ page }) => {
  await page.goto("/sign-up");
  await page.getByLabel("Name").fill("Brian Mwangi");
  await page.getByLabel("Email").fill(`settings-${Date.now()}@ruka.test`);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Create account" }).click();
  await page.waitForURL(/\/links$/);

  await page.goto("/settings");
  await page.getByLabel("Workspace name").fill("Brian Studio");
  await expect(page.locator("aside").getByText("Brian Studio")).toBeVisible();

  await page.getByRole("button", { name: "Change password" }).click();
  await page.getByLabel("Current password").fill(password);
  await page.getByLabel(/^New password/).fill("another long phrase 2");
  await page.getByRole("button", { name: "Change password" }).click();
  await expect(page.getByText("Password changed")).toBeVisible();

  await page.getByRole("button", { name: "Delete account" }).last().click();
  await page.getByLabel("Type your password to confirm").fill(password);
  await page.getByRole("button", { name: "Delete everything" }).click();
  await expect(page.getByRole("alert")).toHaveText("That isn't your password.");
  await page.getByLabel("Type your password to confirm").fill("another long phrase 2");
  await page.getByRole("button", { name: "Delete everything" }).click();
  await expect(page).toHaveURL(/\/$/);
});
