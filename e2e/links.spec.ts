import { expect, test } from "@playwright/test";

test("a new user shortens a link from the empty state and finds it in the list", async ({ page }) => {
  await page.goto("/sign-up");
  await page.getByLabel("Name").fill("Achieng Otieno");
  await page.getByLabel("Email").fill(`links-${Date.now()}@ruka.test`);
  await page.getByLabel("Password", { exact: true }).fill("strong pass phrase 1");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByRole("heading", { name: "Make your first link" })).toBeVisible();

  await page.getByLabel("Paste a long link to shorten it").fill("https://www.cafezawadi.co.ke/winter-menu.pdf");
  await page.getByRole("button", { name: "Shorten" }).click();
  await expect(page.getByRole("heading", { name: "Links" })).toBeVisible();
  await expect(page.getByText("cafezawadi.co.ke/winter-menu.pdf")).toBeVisible();

  await page.getByLabel("Paste a long link to shorten it").fill("javascript:alert(1)");
  await page.getByRole("button", { name: "Shorten" }).click();
  await expect(page.getByText("Only http and https URLs can be shortened.")).toBeVisible();

  await page.getByRole("searchbox").fill("nothing-like-this");
  await expect(page.getByText("No links match “nothing-like-this”")).toBeVisible();
});
