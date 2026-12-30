import { chromium, expect } from "@playwright/test";
import { mkdirSync } from "node:fs";
mkdirSync(".review", { recursive: true });
const b = await chromium.launch({ channel: "chrome" });
try {
  for (const [width, height] of [
    [1366, 768],
    [390, 844],
    [320, 580],
  ]) {
    const p = await b.newPage({
      viewport: { width, height },
      deviceScaleFactor: width > 800 ? 0.58 : 0.78,
    });
    p.setDefaultTimeout(10000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await p.goto("http://127.0.0.1:4746/");
    await expect(p.locator(".departure")).toBeHidden();
    await p.evaluate(() => {
      document
        .querySelector("#journey")
        .scrollIntoView({ behavior: "instant" });
    });
    await p.waitForTimeout(350);
    for (const i of [0, 1, 2, 3, 4]) {
      if (i === 1 || i === 3)
        await p.locator('[data-stop="' + i + '"]').click();
      else
        await p.evaluate((i) => {
          const section = document.querySelector("#journey");
          window.scrollTo({
            top:
              section.offsetTop +
              (i *
                (section.offsetHeight -
                  document.querySelector(".journey-stage").offsetHeight)) /
                4,
            behavior: "instant",
          });
        }, i);
      await expect(p.locator(".journey-stage")).toHaveAttribute(
        "data-chapter",
        String(i),
      );
      await p.waitForTimeout(750);
      const note = p.locator(".recipe");
      await expect(note).toHaveCSS("opacity",i===0||i===4?"1":"0");
      if (i===4) await expect(note.locator("path")).toHaveCSS("stroke-dashoffset","0px");
      await p.screenshot({ path: ".review/stage" + width + "-" + i + ".jpg" });
    }
    for (const i of [0, 4, 1, 3, 0]) {
      await p.evaluate(
        (i) => document.querySelectorAll("[data-stop]")[i].click(),
        i,
      );
      await expect(p.locator("article:visible")).toHaveCount(1);
    }
    await p.waitForTimeout(120);
    await expect(p.locator(".journey-stage")).toHaveAttribute(
      "data-chapter",
      "0",
    );
    expect(errors).toEqual([]);
    console.log(width, "all five scenes and reversal passed");
    await p.close();
  }
} finally {
  await b.close();
}
