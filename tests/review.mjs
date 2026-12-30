import { chromium, expect } from "@playwright/test";
import { mkdirSync } from "node:fs";
mkdirSync(".review", { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const baseURL = process.env.RAVAAN_URL || "http://127.0.0.1:4746";
const errors = [];
async function open(width = 1366, height = 768, motion = "no-preference") {
  const page = await browser.newPage({
    baseURL,
    viewport: { width, height },
    reducedMotion: motion,
  });
  page.on("pageerror", (e) => errors.push(e.message));
  page.setDefaultTimeout(15000);
  return page;
}
try {
  const p = await open();
  await p.goto("/");
  await p.getByLabel("Next service").click();
  await expect(p.getByText("From your")).toBeVisible();
  await p.getByLabel("Previous service").click();
  await p.getByRole("button", { name: "Track", exact: true }).click();
  await expect(p.locator(".timeline li")).toHaveCount(3);
  await p.locator("[data-version=before]").click();
  await expect(
    p.getByText("Tracking stopped after the PHP upgrade"),
  ).toBeVisible({ timeout: 12000 });
  await p.getByText("Use repaired tracking").click();
  await expect(p.locator(".timeline li")).toHaveCount(3);
  console.log("Tracking transition passed");
  await p.goto("/branches");
  await p.locator("#filter").fill("MUX");
  await expect(p.locator("details:visible")).toHaveCount(1);
  await p.locator("details:visible a").click();
  await expect(p.locator("[name=origin]")).toHaveValue("Multan");
  await p.locator("[name=weight]").fill("8.5");
  await p.locator("[data-version=before]").click();
  await expect(p.locator("[data-version=before]")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await p.getByText("Calculate rate").click();
  await expect(p.locator("#problem")).toContainText("each()");
  await p.locator("[data-version=after]").click();
  await expect(p.locator("[data-version=after]")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(p.locator("[name=weight]")).toHaveValue("8.5");
  await p.getByText("Calculate rate").click();
  await expect(p.locator("#summary")).toContainText("PKR");
  await p.getByText("Confirm pickup").click();
  await expect(p.locator(".status")).toHaveText("Pickup booked");
  const ref = new URL(p.url()).searchParams.get("id");
  console.log("Branch, rate, pickup passed", ref);
  const csrf = await p.locator("meta[name=csrf]").getAttribute("content");
  const denied = await p.request.post("/", {
    form: { csrf, action: "advance", ref, stage: 0 },
  });
  expect(denied.status()).toBe(403);
  const token = await p.request.post("/", {
    form: { action: "switch", version: "before" },
  });
  expect(token.status()).toBe(403);
  const guest = await open(390, 844, "reduce");
  await guest.goto("/track?id=" + ref);
  await expect(guest.locator(".message")).toContainText("not found");
  await p.goto("/desk");
  await expect(
    p.locator('main a[href="/upgrade"]'),
  ).toBeVisible();
  await p.getByText("Staff sign in").click();
  await p.getByText("Fill in", { exact: true }).click();
  await p.getByRole("button", {name:"Sign in",exact:true}).click();
  await p.locator('[data-ref="' + ref + '"]').click();
  await expect(p.locator('[data-ref="' + ref + '"]')).toHaveAttribute(
    "data-stage",
    "1",
  );
  await expect(p.locator(".ledger .row").first()).toContainText(ref);
  await p.locator(".dispatch a").first().click();
  await expect(p.locator(".status")).toHaveText("Collected");
  await p.goto("/upgrade");
  await expect(p.locator(".booking")).toContainText("Unchanged");
  await expect(p.locator(".ledger h3")).toContainText(
    "12 of 12 scans verified",
  );
  await p.screenshot({ path: ".review/upgrade.jpg", fullPage: true });
  console.log("Permissions, staff scans, browser isolation, report passed");
  await guest.goto("/");
  await guest.locator(".hamburger").press("Enter");
  await guest.keyboard.press("Tab");
  await expect(guest.locator("nav a").first()).toBeFocused();
  await guest.keyboard.press("Escape");
  await expect(guest.locator(".hamburger")).toBeFocused();
  await guest.locator('[data-stop="3"]').click();
  await expect(guest.locator("#step-text")).toContainText("Arrival");
  for (const path of [
    "/",
    "/track",
    "/branches",
    "/ship",
    "/desk",
    "/upgrade",
  ]) {
    await guest.goto(path);
    for (const [width, height] of [
      [320, 580],
      [390, 844],
      [768, 1024],
      [1024, 640],
      [1440, 900],
    ]) {
      await guest.setViewportSize({ width, height });
      expect(
        await guest.evaluate(() => document.documentElement.scrollWidth),
        path + " at " + width,
      ).toBeLessThanOrEqual(width);
      if (
        (path === "/" && [390, 768, 1440].includes(width)) ||
        (path === "/ship" && width === 1440)
      )
        await guest.screenshot({
          path: ".review/test" + width + path.slice(1) + ".jpg",
        });
    }
  }
  expect(errors).toEqual([]);
  console.log("Menu keyboard, route map, 30 size/route checks, console passed");
} finally {
  await browser.close();
}
