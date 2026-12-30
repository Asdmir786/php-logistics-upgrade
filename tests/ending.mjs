import { chromium, expect } from "@playwright/test";
const b = await chromium.launch({ channel: "chrome" });
try {
  for (const [width, height, reduce] of [
    [1366, 768, false],
    [390, 844, false],
    [320, 630, true],
  ]) {
    const page = await b.newPage({
      viewport: { width, height },
      reducedMotion: reduce ? "reduce" : "no-preference",
    });
    page.setDefaultTimeout(10000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("http://127.0.0.1:4746/");
    const jump = async (sel) =>
      page
        .locator(sel)
        .evaluate((e) =>
          window.scrollTo({
            top: window.scrollY + e.getBoundingClientRect().top,
            behavior: "instant",
          }),
        );
    await jump(".sunday");
    await expect(page.locator(".table-copy")).toHaveCSS("opacity", "1");
    await expect(page.locator(".table-copy a")).toBeInViewport();
    await jump("#journey");
    await expect(page.locator(".journey-stage")).not.toHaveAttribute(
      "inert",
      "",
    );
    await jump(".ports");
    await page.getByLabel("Reverse route").click();
    await expect(page.locator(".airmail span").first()).toHaveText("LHE");
    await page.locator('[name="to"]').selectOption({ label: "Lahore" });
    await expect(page.locator('[name="from"]')).toHaveValue("Karachi");
    await page.locator('[name="to"]').selectOption({ label: "Sukkur" });
    await page.locator('[name="from"]').selectOption({ label: "Multan" });
    await page.locator(".next-route .cta").click();
    await expect(page.locator('[name="origin"]')).toHaveValue("Multan");
    await expect(page.locator('[name="destination"]')).toHaveValue("Sukkur");
    expect(errors).toEqual([]);
    console.log("Dinner, reversal, route and handoff", width, "passed");
    await page.close();
  }
} finally {
  await b.close();
}
