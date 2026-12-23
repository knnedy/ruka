import { expect, test } from "@playwright/test";

test("jump to a link, copy it, and go anywhere from the jump menu", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/sign-up");
  await page.getByLabel("Name").fill("Amina Otieno");
  await page.getByLabel("Email").fill(`jump-${Date.now()}@ruka.test`);
  await page.getByLabel("Password", { exact: true }).fill("strong pass phrase 1");
  await page.getByRole("button", { name: "Create account" }).click();
  await page.getByLabel("Paste a long link to shorten it").fill("https://example.com/menu");
  await page.getByRole("button", { name: "Shorten" }).click();
  await expect(page.getByRole("row").filter({ hasText: "example.com/menu" })).toBeVisible();

  await page.getByRole("button", { name: /Search or jump to/ }).click();
  await page.getByRole("combobox", { name: "Search" }).fill("example.com/menu");
  const result = page.getByRole("option", { name: /example\.com\/menu/ }).first();
  await expect(result).toHaveAttribute("data-selected", "true");
  await page.keyboard.press("ControlOrMeta+Enter");
  await expect(page.getByText(/^Copied /)).toBeVisible();

  await page.keyboard.press("ControlOrMeta+k");
  await page.keyboard.type("settings");
  await expect(page.getByRole("option", { name: "Settings", exact: true })).toHaveAttribute("data-selected", "true");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/settings$/);
  // "/" is ignored while the closing menu's search box still has focus.
  await expect(page.getByRole("dialog")).toBeHidden();

  await page.keyboard.press("/");
  await page.keyboard.type("example.com/menu");
  await expect(page.getByRole("option", { name: /example\.com\/menu/ }).first()).toHaveAttribute("data-selected", "true");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/links\/[0-9a-f-]{36}$/);
});
