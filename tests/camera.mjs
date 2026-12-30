import { chromium, expect } from "@playwright/test";

const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const [width, height] of [
    [957, 700],
    [390, 844],
  ]) {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.goto("http://127.0.0.1:4746/");
    await page.waitForFunction(() =>
      document.querySelector(".method-photo").style.getPropertyValue("--zoom"),
    );
    const sample = (selector, fraction) =>
      page.locator(selector).evaluate(async (el, y) => {
        window.scrollBy({
          top: el.getBoundingClientRect().top - innerHeight * y,
          behavior: "instant",
        });
        for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame);
        const picture = document.querySelector(".method-photo img.visible");
        return {
          crop: getComputedStyle(picture).transform,
          port: document.querySelector("#network > img").style.transform,
          route: document
            .querySelector(".airmail .beacon")
            .getAttribute("transform"),
          remaining: Number(
            document.querySelector(".airmail path").style.strokeDashoffset,
          ),
        };
      }, fraction);
    await expect(page.locator(".method-photo img.visible")).toHaveAttribute(
      "src",
      "/media/dispatch-counter.webp",
    );
    const first = await sample(".method-photo", 0.66);
    const last = await sample(".method-photo", 0.12);
    expect(first.crop).not.toBe(last.crop);
    const departure = await sample(".airmail", 0.87);
    const arrival = await sample(".airmail", 0.49);
    expect(departure.port).not.toBe(arrival.port);
    expect(departure.route).not.toBe(arrival.route);
    expect(departure.remaining).toBeGreaterThan(0);
    expect(arrival.remaining).toBe(0);
    expect((await sample(".airmail", 0.87)).remaining).toBeCloseTo(
      departure.remaining,
      2,
    );
    await page.emulateMedia({ reducedMotion: "reduce" });
    const still = await sample(".airmail", 0.93);
    expect(still.remaining).toBe(0);
    expect(still.port).toBe("none");
    expect((await sample(".method-photo", 0.45)).crop).toBe(still.crop);
    console.log(
      "Delivery crop, harbour and route, reversal and reduced motion passed",
      width,
    );
    await page.close();
  }
} finally {
  await browser.close();
}
