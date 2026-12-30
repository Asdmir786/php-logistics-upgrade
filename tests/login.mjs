import { chromium, expect } from "@playwright/test";
import { mkdirSync } from "node:fs";
mkdirSync(".review", { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const [width, height] of [
    [1366, 800],
    [390, 844],
    [320, 580],
  ]) {
    const p = await browser.newPage({
      baseURL: "http://127.0.0.1:4746",
      viewport: { width, height },
      deviceScaleFactor: width > 800 ? 0.68 : 1,
      reducedMotion: width === 320 ? "reduce" : "no-preference",
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(p.url() + " " + e.message));
    const token = () => p.locator('meta[name="csrf"]').getAttribute("content");
    await p.goto("/desk");
    await p.getByText("Staff sign in").click();
    await expect(
      p.getByRole("heading", { name: "Staff sign in" }),
    ).toBeVisible();
    await p.waitForTimeout(1100);
    await p.screenshot({ path: ".review/login" + width + ".jpg" });
    expect(
      await p.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await p.getByText("View read-only dashboard").click();
    await expect(p.locator("[data-ref]")).toHaveCount(0);
    const csrf = await token();
    const denied = await p.request.post("/", {
      form: { action: "staff", role: "dispatch", csrf },
    });
    expect(denied.status()).toBe(401);
    await p.getByText("Staff sign in").click();
    await p.getByText("Fill in", { exact: true }).click();
    await p.getByText("Show", { exact: true }).click();
    await expect(p.locator("#staff-pin")).toHaveAttribute("type", "text");
    await p.getByText("Hide", { exact: true }).click();
    await p.locator("#staff-pin").fill("0000");
    const login = p.getByRole("button", { name: "Sign in", exact: true });
    await login.click();
    await expect(p.locator("#access-error")).toContainText("doesn’t match");
    await p.getByText("Fill in", { exact: true }).click();
    await login.click();
    await expect(p.getByText("Sign out", { exact: true })).toBeVisible();
    expect(await token()).not.toBe(csrf);
    await p.waitForLoadState("load");
    await p.waitForTimeout(550);
    await p.goto("/login");
    await expect(p).toHaveURL(/\/desk$/);
    const ref = "RW-104583";
    const advance = p.locator('[data-ref="' + ref + '"]');
    await advance.click();
    await expect(advance).toHaveAttribute("data-stage", "2");
    await p.getByText("Sign out", { exact: true }).click();
    await expect(p.getByText("Staff sign in")).toBeVisible();
    const guest = await p.request.post("/", {
      form: { action: "advance", ref, stage: 2, csrf: await token() },
    });
    expect(guest.status()).toBe(403);
    await p.waitForLoadState("load");
    await p.waitForTimeout(550);
    await p.goto("/track?id=" + ref);
    await expect(p.locator(".status")).toHaveText("In transit");
    expect(errors).toEqual([]);
    await p.close();
    console.log(
      width,
      "login, invalid PIN, staff scan, logout and guest checks passed",
    );
  }
} finally {
  await browser.close();
}
