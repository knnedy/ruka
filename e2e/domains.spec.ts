import { expect, test } from "@playwright/test";

test("add a domain, see the records to add, and get told when it's already added", async ({ page }) => {
  await page.goto("/sign-up");
  await page.getByLabel("Name").fill("Amina Otieno");
  await page.getByLabel("Email").fill(`domains-${Date.now()}@ruka.test`);
  await page.getByLabel("Password", { exact: true }).fill("strong pass phrase 1");
  await page.getByRole("button", { name: "Create account" }).click();
  await page.waitForURL(/\/links$/);

  await page.goto("/domains");
  await expect(page.getByRole("heading", { name: "No domain of your own yet" })).toBeVisible();
  const hostname = `go${Date.now().toString(36)}.example.co.ke`;
  await page.getByRole("button", { name: "Add a domain" }).first().click();
  await page.keyboard.type(`https://${hostname}/menu`);
  await page.getByRole("button", { name: "Add domain" }).click();

  const card = page.getByRole("article", { name: hostname });
  await expect(card.getByText("Waiting for DNS")).toBeVisible();
  await expect(card.getByText("CNAME", { exact: true })).toBeVisible();
  await expect(card.getByText(/^ruka-verify=/)).toBeVisible();

  await page.getByRole("button", { name: "Add a domain" }).first().click();
  await page.keyboard.type(hostname);
  await page.getByRole("button", { name: "Add domain" }).click();
  await expect(page.getByText("You've already added that one.")).toBeVisible();
  await page.keyboard.press("Escape");

  await card.getByRole("button", { name: `More for ${hostname}` }).click();
  await page.getByRole("menuitem", { name: "Remove domain" }).click();
  await expect(page.getByRole("button", { name: "Keep it" })).toBeFocused();
  await page.getByRole("button", { name: "Remove domain" }).click();
  await expect(card).toHaveCount(0);
});
