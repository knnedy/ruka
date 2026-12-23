import { expect, test } from "@playwright/test";

// On desktop only the content area scrolls; the window (and with it the sidebar) never does.
test("no app page makes the whole window scroll on desktop", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/sign-up");
  await page.getByLabel("Name").fill("Otieno Ouma");
  await page.getByLabel("Email").fill(`shell-${Date.now()}@ruka.test`);
  await page.getByLabel("Password", { exact: true }).fill("strong pass phrase 1");
  await page.getByRole("button", { name: "Create account" }).click();
  await page.waitForURL(/\/links$/);

  for (const path of ["/links", "/bio", "/qr", "/stats", "/domains", "/settings"]) {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const overflow = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
    expect(overflow, `${path} scrolls the window by ${overflow}px`).toBeLessThanOrEqual(0);
  }
});
