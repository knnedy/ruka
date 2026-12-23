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

test("the browser tab, home screen and install icons are Ruka's", async ({ page, request }) => {
  await page.goto("/sign-in");
  const hrefs = await page.locator('head link[rel="icon"], head link[rel="apple-touch-icon"], head link[rel="manifest"]').evaluateAll((els) => els.map((e) => e.getAttribute("href") ?? ""));
  expect(hrefs.map((h) => h.split("?")[0]).sort()).toEqual(["/apple-icon.png", "/favicon.ico", "/icon.svg", "/manifest.webmanifest"]);
  for (const href of hrefs) expect((await request.get(href)).status(), href).toBe(200);

  const manifest = await (await request.get("/manifest.webmanifest")).json();
  expect(manifest).toMatchObject({ name: "Ruka", start_url: "/links" });
  for (const icon of manifest.icons) expect((await request.get(icon.src)).headers()["content-type"]).toBe("image/png");
});
