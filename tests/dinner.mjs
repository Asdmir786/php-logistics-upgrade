import { chromium, expect } from "@playwright/test";

const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ viewport: { width: 957, height: 700 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("http://127.0.0.1:4746/");
  await expect(page.locator(".departure")).toBeHidden();
  await page.evaluate(() => document.fonts.ready);

  const capture = async (t) =>
    page.evaluate(async (progress) => {
      const q = (s) => document.querySelector(s);
      const meal = q(".table-scene"),
        stage = q(".journey-stage");
      const box = (e) => e.getBoundingClientRect();
      const opacity = (s) => Number(getComputedStyle(q(s)).opacity);
      scrollBy({
        top: box(q(".sunday")).top - (1 - progress) * stage.offsetHeight,
        behavior: "instant",
      });
      for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame);
      const mark = box(q(".recipe em"));
      const number = (name) => parseFloat(meal.style.getPropertyValue(name));
      return {
        tops: [box(stage).top, box(meal).top],
        radius: number("--iris"),
        delta: Math.hypot(
          number("--focus-x") - (mark.left + mark.width / 2),
          number("--focus-y") - (mark.top + mark.height / 2),
        ),
        copy: opacity(".table-copy"),
        caption: opacity(".captions"),
        note: opacity(".recipe"),
        clip: getComputedStyle(meal).clipPath,
        inert: [stage.inert, meal.inert],
      };
    }, t);
  for (const [width, height] of [
    [957, 700],
    [390, 844],
    [320, 580],
    [320, 480],
    [568, 320],
    [844, 390],
    [1366, 768],
  ]) {
    await page.setViewportSize({ width, height });
    await capture(0);
    const open = await capture(0.08);
    expect(open.delta).toBeLessThan(2);
    expect(open.radius).toBeGreaterThan(0);
    const middle = await capture(0.4);
    expect(middle.radius).toBeGreaterThan(open.radius);
    expect(middle.note).toBe(0);
    expect(middle.caption + middle.copy).toBe(0);
    const ready = await capture(0.91);
    expect(ready.copy).toBe(1);
    expect(ready.inert).toEqual([true, false]);
    for (const state of [open, middle, ready]) {
      for (const top of state.tops) expect(Math.abs(top)).toBeLessThan(1);
    }
    await capture(1.4);
    expect((await capture(0.4)).clip).toBe(middle.clip);
    const back = await capture(0);
    expect(back.inert).toEqual([false, true]);
    expect(back.note).toBe(1);
    expect(back.radius).toBe(0);
    console.log(
      "Recipe alignment, stationary layers and reversal passed",
      width,
    );
  }
  await capture(0.32);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".table-scene")).toHaveCSS("clip-path", "none");
  await expect(page.locator(".table-scene")).not.toHaveAttribute("inert", "");
  expect(errors).toEqual([]);
} finally {
  await browser.close();
}
