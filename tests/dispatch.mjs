import { chromium, expect } from "@playwright/test";
const b = await chromium.launch({ channel: "chrome" });
const baseURL = "http://127.0.0.1:4746";
try {
  for (const [w, h] of [
    [981, 700],
    [1366, 768],
    [390, 844],
  ]) {
    const p = await b.newPage({
      viewport: { width: w, height: h },
      deviceScaleFactor: w > 700 ? 0.65 : 0.76,
      baseURL,
    });
    p.setDefaultTimeout(45000);
    p.on("pageerror", (e) => console.log(e.message));
    const snap = async (name) => {
      await p.waitForTimeout(840);
      await p.screenshot({ path: ".review/" + name + w + ".jpg" });
    };
    await p.goto("/");
    await p.waitForTimeout(800);
    await snap("intro");
    await p.getByLabel("Pause story").click();
    await p.getByLabel("Next service").click();
    await snap("slide");
    if (w < 981) await p.locator(".hamburger").click();
    await p.locator(".product-menu button").click();
    await snap("mega");
    await p.locator("[data-preview=merchant]").click();
    await expect(p.locator("[name=service]")).toHaveValue("Merchant");
    await p.getByText("Calculate rate").click();
    await expect(p.locator("#summary")).toContainText("PKR");
    await p.getByText("Confirm pickup").click();
    await expect(p.locator(".details .kicker")).toContainText("Merchant");
    if (w < 981) await p.locator(".hamburger").click();
    await p.locator('nav a[href="/desk"]').click();
    await expect(p.locator(".dispatch")).toHaveCount(4);
    await snap("dashboard");
    await p.locator("[data-filter=done]").click();
    await expect(p.locator(".dispatch:visible")).toHaveCount(1);
    await p.locator("#lookup").fill("xyz");
    await expect(p.locator("#none")).toBeVisible();
    await p.locator("[data-filter=all]").click();
    await p.locator("#lookup").fill("Merchant");
    await expect(p.locator(".dispatch:visible")).toHaveCount(1);
    console.log(w, "OK");
    await p.close();
  }
} finally {
  await b.close();
}
