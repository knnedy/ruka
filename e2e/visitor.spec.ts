import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { seedLink } from "./support/db";

const wcag = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

test.beforeAll(async () => {
  await seedLink({ slug: "a11y-lock", password: "open-sesame" });
  await seedLink({ slug: "a11y-old", expired: true });
  await seedLink({ slug: "a11y-warn", flag: "warned" });
  await seedLink({ slug: "a11y-bad", flag: "blocked" });
  await seedLink({ slug: "a11y-ok" });
});

const pages = [
  ["password", "/a11y-lock", "This link needs a password"],
  ["expired", "/a11y-old", "This link has ended"],
  ["warning", "/a11y-warn", "Check where this goes"],
  ["blocked", "/a11y-bad", "We blocked this link"],
  ["link check", "/a11y-ok+", "Where this link goes"],
  ["404", "/a11y-missing", "Nothing at this link"],
] as const;

for (const scheme of ["light", "dark"] as const) {
  for (const [name, path, heading] of pages) {
    test(`${name} page has no WCAG AA violations (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(path);
      await expect(page.getByRole("heading", { name: heading })).toBeVisible();
      const { violations } = await new AxeBuilder({ page }).withTags(wcag).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
    });
  }
}
