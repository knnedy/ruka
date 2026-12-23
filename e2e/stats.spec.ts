import { expect, test } from "@playwright/test";

test("Stats adds up the workspace's clicks and opens a top link's details", async ({ page, request }) => {
  await page.goto("/sign-up");
  await page.getByLabel("Name").fill("Baraka Mwangi");
  await page.getByLabel("Email").fill(`stats-${Date.now()}@ruka.test`);
  await page.getByLabel("Password", { exact: true }).fill("strong pass phrase 1");
  await page.getByRole("button", { name: "Create account" }).click();
  await page.getByLabel("Paste a long link to shorten it").fill("https://example.com/stats");
  await page.getByRole("button", { name: "Shorten" }).click();
  await expect(page.getByRole("row").filter({ hasText: "example.com/stats" })).toBeVisible();

  await page.goto("/stats");
  await expect(page.getByText("0 clicks across your links in the last 30 days")).toBeVisible();
  await expect(page.getByRole("link", { name: "Make your link in bio" })).toBeVisible();

  await page.goto("/links");
  await page.getByRole("row").filter({ hasText: "example.com/stats" }).getByRole("link").first().click();
  await expect(page).toHaveURL(/\/links\/[0-9a-f-]{36}$/);
  const slug = (await page.getByRole("heading", { level: 1 }).innerText()).split("/")[1].split(/\s/)[0];
  // A visitor without the owner's session counts; the Click is written after the redirect.
  await request.get(`/${slug}?qr=1`, { maxRedirects: 0 });

  await expect.poll(async () => {
    await page.goto("/stats");
    return page.getByText("1 click across your links in the last 30 days").isVisible();
  }).toBe(true);
  await page.getByRole("link", { name: /^QR code \d/ }).click();
  await expect(page.getByRole("link", { name: "Remove filter: Source is QR code" })).toBeVisible();
  await page.getByRole("link", { name: new RegExp(`/${slug}`) }).first().click();
  await expect(page).toHaveURL(/\/links\/[0-9a-f-]{36}$/);
});
