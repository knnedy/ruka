import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("a new user shortens a link from the empty state and finds it in the list", async ({ page }) => {
  await page.goto("/sign-up");
  await page.getByLabel("Name").fill("Achieng Otieno");
  await page.getByLabel("Email").fill(`links-${Date.now()}@ruka.test`);
  await page.getByLabel("Password", { exact: true }).fill("strong pass phrase 1");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByRole("heading", { name: "Make your first link" })).toBeVisible();

  await page.getByLabel("Paste a long link to shorten it").fill("https://www.cafezawadi.co.ke/winter-menu.pdf");
  await page.getByRole("button", { name: "Shorten" }).click();
  await expect(page.getByRole("heading", { name: "Links" })).toBeVisible();
  await expect(page.getByRole("row").filter({ hasText: "cafezawadi.co.ke/winter-menu.pdf" })).toBeVisible();

  await page.goto("/links?new=1");
  await page.getByLabel("Where should it go?").fill("javascript:alert(1)");
  await expect(page.getByText("Only http and https URLs can be shortened.")).toBeVisible();
  await page.getByRole("button", { name: "Cancel" }).click();

  await page.getByPlaceholder("Search links").fill("nothing-like-this");
  await expect(page.getByText("No links match “nothing-like-this”")).toBeVisible();
});

test("the New link dialog creates a link with options, and edits it", async ({ page, request }) => {
  await page.goto("/sign-up");
  await page.getByLabel("Name").fill("Baraka Njoroge");
  await page.getByLabel("Email").fill(`dialog-${Date.now()}@ruka.test`);
  await page.getByLabel("Password", { exact: true }).fill("strong pass phrase 1");
  await page.getByRole("button", { name: "Create account" }).click();
  await page.waitForURL(/\/links$/);

  const slug = `e2e-dlg-${Date.now().toString(36)}`;
  await page.goto("/links?new=1");
  await page.getByLabel("Where should it go?").fill("https://eventbrite.com/e/winter-rooftop");
  await page.getByLabel("Short link").fill(slug);
  await expect(page.getByText("Available. Once it’s yours")).toBeVisible();
  await page.getByRole("button", { name: "None" }).click();
  await page.getByLabel("Tags, separated by commas").fill("events, nye");
  await page.getByRole("switch", { name: "Custom social preview" }).click();
  await page.getByLabel("Preview title").fill("Tickets are up");
  await page.getByRole("button", { name: "Create link" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.getByRole("table").getByText("nye", { exact: true })).toBeVisible();

  // Chat apps get the custom card; browsers are redirected.
  const bot = await request.get(`/${slug}`, { headers: { "user-agent": "Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)" }, maxRedirects: 0 });
  expect(bot.status()).toBe(200);
  expect(await bot.text()).toContain('<meta property="og:title" content="Tickets are up">');
  const person = await request.get(`/${slug}`, { maxRedirects: 0 });
  expect(person.status()).toBe(302);

  // Row actions appear on hover or keyboard focus.
  await page.getByRole("row").filter({ hasText: slug }).hover();
  await page.getByRole("link", { name: new RegExp(`Edit .*/${slug}`) }).click();
  await expect(page.getByLabel("Short link")).toBeDisabled();
  await page.getByLabel("Where should it go?").fill("https://eventbrite.com/e/new-years-day");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByRole("row").filter({ hasText: "eventbrite.com/e/new-years-day" })).toBeVisible();
});

test("Link details shows a visit, filters by source and pauses the link", async ({ page, request }) => {
  await page.goto("/sign-up");
  await page.getByLabel("Name").fill("Baraka Mwangi");
  await page.getByLabel("Email").fill(`details-${Date.now()}@ruka.test`);
  await page.getByLabel("Password", { exact: true }).fill("strong pass phrase 1");
  await page.getByRole("button", { name: "Create account" }).click();
  await page.getByLabel("Paste a long link to shorten it").fill("https://example.com/details");
  await page.getByRole("button", { name: "Shorten" }).click();
  await page.getByRole("row").filter({ hasText: "example.com/details" }).getByRole("link").first().click();
  await expect(page).toHaveURL(/\/links\/[0-9a-f-]{36}$/);
  await expect(page.getByText("0 clicks in the last 30 days")).toBeVisible();

  // A visitor without the owner's session counts; the Click is written after the redirect.
  const slug = (await page.getByRole("heading", { level: 1 }).innerText()).split("/")[1].split(/\s/)[0];
  await request.get(`/${slug}`, { maxRedirects: 0, headers: { referer: "https://l.instagram.com/" } });
  await expect.poll(async () => {
    await page.reload();
    return page.getByText("1 click in the last 30 days").isVisible();
  }).toBe(true);

  await page.getByRole("link", { name: /^Instagram/ }).click();
  await expect(page.getByRole("link", { name: "Remove filter: Source is Instagram" })).toBeVisible();
  await page.getByRole("link", { name: "7 days" }).click();
  await expect(page).toHaveURL(/range=7d&source=instagram\.com/);

  await page.getByRole("button", { name: "Pause" }).click();
  await expect(page.getByText("Paused", { exact: true })).toBeVisible();
});

test("select several links, tag and pause them together, then delete them", async ({ page }) => {
  await page.goto("/sign-up");
  await page.getByLabel("Name").fill("Wambui Kariuki");
  await page.getByLabel("Email").fill(`bulk-${Date.now()}@ruka.test`);
  await page.getByLabel("Password", { exact: true }).fill("strong pass phrase 1");
  await page.getByRole("button", { name: "Create account" }).click();
  await page.getByLabel("Paste a long link to shorten it").fill("https://example.com/one");
  await page.getByRole("button", { name: "Shorten" }).click();
  const row = (text: string) => page.getByRole("row").filter({ hasText: text });
  await expect(row("example.com/one")).toBeVisible();
  for (const path of ["two", "three"]) {
    await page.goto("/links?new=1");
    await page.getByLabel("Where should it go?").fill(`https://example.com/${path}`);
    await page.getByRole("button", { name: "Create link" }).click();
    await expect(row(`example.com/${path}`)).toBeVisible();
  }

  await row("example.com/one").getByRole("checkbox").check();
  await row("example.com/two").getByRole("checkbox").check();
  const bar = page.getByRole("toolbar", { name: "Selected links" });
  await expect(bar).toContainText("2 selected");

  await bar.getByRole("button", { name: "Tags" }).click();
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(violations.map((v) => v.id)).toEqual([]);
  await page.getByLabel("Find or add a tag").fill("launch");
  await page.keyboard.press("Enter");
  await expect(page.getByText("Added “launch” to 2 links")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(row("example.com/one").getByText("launch")).toBeVisible();
  await expect(row("example.com/three").getByText("launch")).toHaveCount(0);

  await bar.getByRole("button", { name: "Pause" }).click();
  await expect(page.getByText("Paused 2 links")).toBeVisible();
  await expect(row("example.com/two").getByText("Paused", { exact: true })).toBeVisible();

  await bar.getByRole("button", { name: "Delete" }).click();
  await page.getByRole("button", { name: "Delete 2 links" }).click();
  await expect(page.getByText("Deleted 2 links")).toBeVisible();
  await expect(row("example.com/one")).toHaveCount(0);
  await expect(row("example.com/three")).toBeVisible();
  await expect(page.locator('[role=toolbar][aria-label="Selected links"]')).toHaveAttribute("inert", "");
});
