import { expect, test } from "@playwright/test";
import { clicksFor, destinationFor, reportsFor, seedLink, workspaceIdFor } from "./support/db";

const reached = (slug: string) => new RegExp(`\\?reached=${slug}$`);

test("a new user signs up, and their Link redirects and records Clicks", async ({ page, browser }) => {
  const email = `e2e-${Date.now()}@ruka.test`;
  await page.goto("/sign-in");
  await page.getByRole("tab", { name: "Sign Up" }).click();
  await page.getByPlaceholder("John", { exact: true }).fill("Wanjiru Kamau");
  await page.getByPlaceholder("john@example.com").fill(email);
  await page.getByPlaceholder("Create a strong password").fill("Strong-pass-1");
  await page.getByRole("button", { name: "Create Account" }).click();
  await expect(page).toHaveURL(/\/links$/);
  await expect(page.getByRole("button", { name: /Wanjiru's workspace/ })).toBeVisible();

  await seedLink({ slug: "e2e-promo", workspaceId: await workspaceIdFor(email) });
  await page.goto("/e2e-promo");
  await expect(page).toHaveURL(reached("e2e-promo"));

  const stranger = await browser.newContext();
  const strangerPage = await stranger.newPage();
  await strangerPage.goto("/E2E-PROMO");
  await stranger.close();

  // Recorded after the response, so poll briefly.
  await expect.poll(() => clicksFor("e2e-promo")).toEqual([
    { is_owner: true, is_bot: false },
    { is_owner: false, is_bot: false },
  ]);
});

test("an expired Link explains itself instead of erroring", async ({ page }) => {
  await seedLink({ slug: "e2e-old", expired: true });
  await page.goto("/e2e-old");
  await expect(page).toHaveURL(/\/e2e-old\/expired$/);
  await expect(page.getByRole("heading", { name: "This Link has expired" })).toBeVisible();
});

test("a password Link lets visitors through only with the password", async ({ page }) => {
  await seedLink({ slug: "e2e-vault", password: "open-sesame" });
  await page.goto("/e2e-vault");
  await expect(page).toHaveURL(/\/e2e-vault\/unlock$/);

  await page.getByLabel("Password").fill("wrong");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("That password isn't right.")).toBeVisible();

  await page.getByLabel("Password").fill("open-sesame");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page).toHaveURL(reached("e2e-vault"));

  // The unlock is remembered for this Link.
  await page.goto("/e2e-vault");
  await expect(page).toHaveURL(reached("e2e-vault"));
});

test("a warned Link shows its Destination and lets visitors continue", async ({ page }) => {
  await seedLink({ slug: "e2e-careful", flag: "warned" });
  await page.goto("/e2e-careful");
  await expect(page.getByText(destinationFor("e2e-careful"))).toBeVisible();
  await page.getByRole("button", { name: "Continue anyway" }).click();
  await expect(page).toHaveURL(reached("e2e-careful"));
});

test("adding + shows where a Link goes, and visitors can report it", async ({ page }) => {
  await seedLink({ slug: "e2e-check" });
  await page.goto("/e2e-check+");
  await expect(page.getByRole("heading", { name: "Where does this Link go?" })).toBeVisible();
  await expect(page.getByText(destinationFor("e2e-check"))).toBeVisible();

  await page.getByLabel("Spam").check();
  await page.getByRole("button", { name: "Report this Link" }).click();
  await expect(page.getByRole("status")).toHaveText("Thanks. We'll review this Link.");
  expect(await reportsFor("e2e-check")).toEqual([{ reason: "spam" }]);
});

test("unknown Slugs get a 404", async ({ page }) => {
  const response = await page.goto("/e2e-nothing-here");
  expect(response?.status()).toBe(404);
});
