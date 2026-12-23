import { expect, test } from "@playwright/test";

test("make a QR code, style it, see it saved and download it", async ({ page }) => {
  await page.goto("/sign-up");
  await page.getByLabel("Name").fill("Wanjiru Kamau");
  await page.getByLabel("Email").fill(`qr-${Date.now()}@ruka.test`);
  await page.getByLabel("Password", { exact: true }).fill("strong pass phrase 1");
  await page.getByRole("button", { name: "Create account" }).click();
  await page.getByLabel("Paste a long link to shorten it").fill("https://example.com/menu");
  await page.getByRole("button", { name: "Shorten" }).click();
  await expect(page.getByRole("row").filter({ hasText: "example.com/menu" })).toBeVisible();

  await page.goto("/qr");
  await expect(page.getByRole("heading", { name: "Make your first QR code" })).toBeVisible();
  await page.getByRole("button", { name: "Make a QR code" }).click();
  await page.getByRole("button", { name: /example\.com\/menu/ }).click();

  await expect(page).toHaveURL(/\/qr\?code=[0-9a-f-]{36}$/);
  await expect(page.getByText(/Scans well/)).toBeVisible();
  await page.getByRole("button", { name: "Scan for the menu" }).click();
  await page.getByRole("button", { name: /^Square$/ }).click();
  await expect(page.getByText("Saved. Download again to print the new look.")).toBeVisible();

  await page.getByLabel("Code colour").fill("#F4A38A");
  await expect(page.getByText(/Too little contrast/)).toBeVisible();
  await page.getByRole("button", { name: "Code #17171A on #FFFFFF" }).click();
  await expect(page.getByText(/Scans well/)).toBeVisible();

  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download PNG" }).click();
  expect((await download).suggestedFilename()).toMatch(/^ruka-.+\.png$/);

  await page.getByRole("button", { name: "Close" }).click();
  await expect(page).toHaveURL(/\/qr$/);
  await expect(page.getByText("Scan for the menu")).toBeVisible();
  await expect(page.getByText("Print it or share it to get the first scan")).toBeVisible();
});

test("a static QR code is made in the browser and never saved", async ({ page }) => {
  await page.goto("/sign-up");
  await page.getByLabel("Name").fill("Otieno Odhiambo");
  await page.getByLabel("Email").fill(`qr-static-${Date.now()}@ruka.test`);
  await page.getByLabel("Password", { exact: true }).fill("strong pass phrase 1");
  await page.getByRole("button", { name: "Create account" }).click();
  await page.waitForURL(/\/links$/);

  await page.goto("/qr");
  await page.getByRole("button", { name: "Make a static code" }).click();
  await page.getByLabel("Web address").fill("not an address");
  await expect(page.getByRole("button", { name: "Download PNG" })).toBeDisabled();
  await page.getByLabel("Web address").fill("example.com/menu");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download PNG" }).click();
  expect((await download).suggestedFilename()).toBe("qr-example.com.png");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("heading", { name: "Make your first QR code" })).toBeVisible();
});
