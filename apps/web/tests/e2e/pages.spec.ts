import { test, expect } from "@playwright/test";

test("home renders without console errors or horizontal overflow", async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on("console", message => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", error => errors.push(error.message));

  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  await expect(page).toHaveTitle("DevTrace — 개발 과정이 이야기가 되는 곳");
  await expect(page.locator("html")).toHaveAttribute("lang", "ko");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("개발의 과정을 기록하고,플레이어와 함께 나아갑니다.");
  const status = page.getByRole("region", { name: "현재 구현 상태" });
  await expect(status).toBeVisible();
  await expect(status).toContainText("아직 구현되지 않았습니다");
  await page.evaluate(() => document.fonts.ready);

  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  for (const element of [page.getByRole("heading", { level: 1 }), status]) {
    const box = await element.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(page.viewportSize()!.width);
  }
  const screenshot = testInfo.outputPath("home.png");
  await page.screenshot({ path: screenshot, fullPage: true });
  await testInfo.attach("home", { path: screenshot, contentType: "image/png" });
  expect(errors, "browser console and uncaught errors").toEqual([]);
});

test("unknown route renders 404 and browser back returns home", async ({ page }, testInfo) => {
  const pageErrors: string[] = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  await page.goto("/");
  const response = await page.goto("/e2e-missing-page");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "404", exact: true })).toBeVisible();
  const screenshot = testInfo.outputPath("not-found.png");
  await page.screenshot({ path: screenshot, fullPage: true });
  await testInfo.attach("not-found", { path: screenshot, contentType: "image/png" });
  await page.goBack();
  await expect(page).toHaveURL("/");
  await expect(page.getByRole("region", { name: "현재 구현 상태" })).toBeVisible();
  expect(pageErrors).toEqual([]);
});

test("home links open login and signup forms", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "로그인", exact: true }).click();
  await expect(page).toHaveURL("/auth/login");
  await expect(page.getByLabel("이메일", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: "회원가입", exact: true }).click();
  await expect(page).toHaveURL("/auth/signup");
  await expect(page.getByRole("button", { name: "회원가입", exact: true })).toBeVisible();
});
