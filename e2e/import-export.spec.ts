import AxeBuilder from "@axe-core/playwright";
import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

test("import links from a Bitly export, see the report, and download everything", async ({ page }) => {
  await page.goto("/sign-up");
  await page.getByLabel("Name").fill("Njeri Mwangi");
  await page.getByLabel("Email").fill(`import-${Date.now()}@ruka.test`);
  await page.getByLabel("Password", { exact: true }).fill("strong pass phrase 1");
  await page.getByRole("button", { name: "Create account" }).click();
  await page.getByRole("link", { name: "Import your links" }).click();
  await expect(page).toHaveURL(/\/settings#data$/);

  const half = `spring${Date.now().toString(36)}`;
  const csv = [
    "Bitlink,Custom Bitlink,Long URL,Clicks,Status",
    `bit.ly/3xYz,go.cafe.co/${half},https://cafe.co/spring,12,active`,
    "bit.ly/4abc,,https://cafe.co/jobs,3,active",
    "bit.ly/5def,,javascript:alert(1),0,active",
  ].join("\n");
  await page.getByLabel("CSV file to import").setInputFiles({ name: "bitly.csv", mimeType: "text/csv", buffer: Buffer.from(csv) });
  await expect(page.getByText("Bitly export")).toBeVisible();
  await expect(page.getByText(`/${half}`)).toBeVisible();
  await expect(page.getByText("Not imported: Clicks, Status.", { exact: false })).toBeVisible();

  const { violations } = await new AxeBuilder({ page }).include("#data").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(violations.map((v) => v.id)).toEqual([]);

  await page.getByRole("button", { name: "Import 3 links" }).click();
  await expect(page.getByText("Imported 2 links.")).toBeVisible();
  await expect(page.getByText("1 skipped.")).toBeVisible();
  await expect(page.getByText("Line 4")).toBeVisible();

  const download = page.waitForEvent("download");
  await page.locator("#data").getByRole("link", { name: "Download CSV" }).first().click();
  const text = await readFile(await (await download).path(), "utf8");
  expect(text).toContain("Destination,Slug,Title,Tags");
  expect(text).toContain(`https://cafe.co/spring,${half}`);

  await page.getByRole("link", { name: "See your links" }).click();
  await expect(page.getByRole("row").filter({ hasText: `/${half}` })).toBeVisible();
});
