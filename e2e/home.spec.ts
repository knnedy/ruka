import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

for (const scheme of ["light", "dark"] as const) {
  test(`the home page has no WCAG AA violations (${scheme})`, async ({ page }) => {
    // Reduced motion, so axe sees the page settled rather than mid fade-in.
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Make it short\.\s*See where it lands\./);
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    expect(violations.map((v) => v.id)).toEqual([]);
  });
}

test("the home page fits a phone and leads to sign-up, or into the app once signed in", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  await expect(page.getByRole("link", { name: "Pricing" })).toHaveCount(0);

  await page.getByRole("link", { name: "Make your first link" }).click();
  await page.getByLabel("Name").fill("Halima Yusuf");
  await page.getByLabel("Email").fill(`home-${Date.now()}@ruka.test`);
  await page.getByLabel("Password", { exact: true }).fill("strong pass phrase 1");
  await page.getByRole("button", { name: "Create account" }).click();
  await page.waitForURL(/\/links$/);

  await page.goto("/");
  await expect(page.getByRole("link", { name: "Get started" })).toHaveCount(0);
  await page.getByRole("link", { name: "Open Ruka" }).first().click();
  await expect(page).toHaveURL(/\/links$/);
});

test("the hero demo counts clicks as they land, and holds still under reduced motion", async ({ page }) => {
  const count = page.locator("[data-clicks]");
  await page.goto("/");
  await expect(count).not.toHaveText("212", { timeout: 8_000 });

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.waitForTimeout(5_000);
  await expect(count).toHaveText("212");
});
