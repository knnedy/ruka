import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const wcag = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

for (const scheme of ["light", "dark"] as const) {
  for (const path of ["/sign-in", "/sign-up"]) {
    test(`${path} has no WCAG AA violations (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(path);
      const { violations } = await new AxeBuilder({ page }).withTags(wcag).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
    });
  }
}

test("sign-up asks for a long enough password before calling the server", async ({ page }) => {
  await page.goto("/sign-up");
  await page.getByLabel("Name").fill("Short Pass");
  await page.getByLabel("Email").fill(`short-${Date.now()}@ruka.test`);
  await page.getByLabel("Password", { exact: true }).fill("short1");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByText("Use at least 12 characters")).toBeVisible();
  await expect(page).toHaveURL(/\/sign-up$/);
});

test("a wrong password explains itself and keeps the visitor on sign-in", async ({ page }) => {
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill("nobody@ruka.test");
  await page.getByLabel("Password", { exact: true }).fill("not the password");
  await page.keyboard.press("Enter");
  await expect(page.getByText("That email and password don't match. Check both and try again.")).toBeVisible();
});

test("Show reveals the password", async ({ page }) => {
  await page.goto("/sign-in");
  const pw = page.getByLabel("Password", { exact: true });
  await pw.fill("secret value");
  await page.getByRole("button", { name: "Show password" }).click();
  await expect(pw).toHaveAttribute("type", "text");
});
