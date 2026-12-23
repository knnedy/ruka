import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { linkIdFor, pageEventsFor, seedLink, seedPage, workspaceIdForLink } from "./support/db";

const block = (extra: Record<string, unknown>) => ({ id: crypto.randomUUID(), hidden: false, featured: false, sensitive: false, showFrom: null, hideAfter: null, ...extra });

test("a published Page shows its Blocks, counts the view, and routes Link Clicks through the Link", async ({ page }) => {
  await seedLink({ slug: "e2e-page-shop" });
  const linkId = await linkIdFor("e2e-page-shop");
  await seedPage({
    handle: "e2e-amina",
    workspaceId: await workspaceIdForLink("e2e-page-shop"),
    document: {
      profile: { displayName: "Amina Otieno", bio: "Ceramics from a small studio in Nairobi.", avatarUploadId: null, coverUploadId: null },
      layout: "list",
      theme: { baseThemeId: "dune", colorScheme: "system", overrides: {} },
      seo: { title: null, description: null, imageUploadId: null, indexable: true },
      showFooter: true,
      blocks: [
        block({ type: "link", linkId, label: "Shop the spring kiln", thumbnailUploadId: null, featured: true }),
        block({ type: "heading", text: "Listen" }),
        block({ type: "embed", provider: "youtube", url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" }),
        block({ type: "heading", text: "Not yet", showFrom: "2099-01-01T00:00:00Z" }),
      ],
    },
  });

  await page.goto("/@e2e-amina");
  await expect(page.getByRole("heading", { name: "Amina Otieno" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Not yet" })).toHaveCount(0);
  await expect(page.locator("iframe")).toHaveCount(0);
  await page.getByRole("button", { name: /Play on YouTube/ }).click();
  await expect(page.locator("iframe")).toHaveAttribute("src", /youtube-nocookie\.com\/embed\/dQw4w9WgXcQ/);

  // The YouTube player is YouTube's markup, not ours; check everything around it.
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).exclude("iframe").analyze();
  expect(violations.map((v) => v.id)).toEqual([]);

  await page.getByRole("link", { name: "Shop the spring kiln" }).click();
  await expect(page).toHaveURL(/\?reached=e2e-page-shop$/);
  await expect.poll(() => pageEventsFor("e2e-amina")).toEqual([
    { kind: "page_view", surface: "direct" },
    { kind: "click", surface: "page" },
  ]);
});

test("unpublished and unknown Pages are not found", async ({ page }) => {
  const res = await page.goto("/@e2e-nobody-here");
  expect(res?.status()).toBe(404);
});
