import { expect, test } from "@playwright/test";

// 1×1 PNG, enough for the upload path (sharp re-encodes it).
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
const shots = process.env.E2E_SHOTS;

test("a user builds a Page, picks a theme, publishes it, and visitors see it", async ({ page }) => {
  test.setTimeout(90_000);
  const handle = `e2e-${Date.now().toString(36)}`;
  await page.goto("/sign-up");
  await page.getByLabel("Name").fill("Amina Otieno");
  await page.getByLabel("Email").fill(`${handle}@ruka.test`);
  await page.getByLabel("Password", { exact: true }).fill("strong pass phrase 1");
  await page.getByRole("button", { name: "Create account" }).click();
  await page.waitForURL(/\/links$/);

  await page.goto("/bio");
  await expect(page.getByRole("heading", { name: "Make your bio page" })).toBeVisible();
  await page.getByLabel("Your page address").fill(handle);
  await page.getByRole("button", { name: "Create page" }).click();
  await page.waitForURL(/\/bio\/[0-9a-f-]{36}$/);

  await page.getByLabel("Upload photo").setInputFiles({ name: "me.png", mimeType: "image/png", buffer: PNG });
  await expect(page.getByRole("button", { name: "Replace" }).first()).toBeVisible();
  await page.getByLabel("Bio (300 left)").fill("Ceramics from a small studio in Nairobi.");

  await page.getByRole("button", { name: "Link", exact: true }).click();
  await page.getByRole("button", { name: /^Link\s/ }).first().click();
  await page.getByPlaceholder("Paste a long link").fill("https://shop.amina.studio/spring");
  await page.getByRole("button", { name: "Shorten" }).click();
  await page.getByLabel("Button text").fill("Shop the spring kiln");
  await page.getByRole("button", { name: "Heading", exact: true }).click();

  await page.getByRole("tab", { name: "design" }).click();
  await page.getByRole("button", { name: "Pop" }).click();
  await expect(page.getByText("Easy for everyone to read")).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: /Unpublished changes|Draft saved/ })).toBeVisible({ timeout: 10_000 });
  if (shots) await page.screenshot({ path: `${shots}/editor.png` });

  await page.getByRole("button", { name: "Publish", exact: true }).click();
  await expect(page.getByText(`Published. Live at`)).toBeVisible();

  await page.goto(`/@${handle}`);
  await expect(page.getByRole("heading", { name: "Amina Otieno" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Shop the spring kiln" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "New section" })).toBeVisible();
  if (shots) await page.screenshot({ path: `${shots}/published.png` });
});
