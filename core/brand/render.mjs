// Render brand HTML pages to PNG/PDF with Chromium (Playwright). Called by core/brand/build.py.
//   node core/brand/render.mjs <manifest.json>
// Each job: {html, out, w, h, transparent?, pdf?, after?}. PDF jobs run last (they embed the PNGs).
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const jobs = JSON.parse(readFileSync(process.argv[2], "utf8"));
const browser = await chromium.launch();
try {
  const ordered = [...jobs.filter((j) => !j.after), ...jobs.filter((j) => j.after)];
  for (const j of ordered) {
    const page = await browser.newPage({
      viewport: { width: j.w || 1600, height: j.h || 900 },
      deviceScaleFactor: 1,
    });
    await page.goto("file://" + j.html, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    if (j.pdf) {
      await page.pdf({ path: j.out, width: "1600px", height: "900px", printBackground: true, pageRanges: "" });
    } else {
      const jpg = j.out.endsWith(".jpg");
      await page.screenshot({
        path: j.out,
        type: jpg ? "jpeg" : "png",
        quality: jpg ? 90 : undefined,
        omitBackground: !jpg && !!j.transparent,
        clip: { x: 0, y: 0, width: j.w, height: j.h },
      });
    }
    await page.close();
  }
} finally {
  await browser.close();
}
