// Render an Instagram carousel (<project>/carousel/index.html, one <section class="slide"> per slide, 1080x1350)
// to PNG slides.  usage: node tools/carousel.mjs projects/<name> reels/<name>/carousel
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { launch } from "./env.mjs";
const [proj, out] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const browser = await launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
page.on("pageerror", (e) => console.error("PAGE ERROR", e.message));
await page.goto(pathToFileURL(path.resolve(proj, "carousel/index.html")).href);
await page.waitForFunction(() => window.READY === true, null, { timeout: 30000 });
const slides = await page.$$("section.slide");
for (let i = 0; i < slides.length; i++) {
  const f = path.join(out, `slide-${String(i + 1).padStart(2, "0")}.png`);
  await slides[i].screenshot({ path: f });
  console.log(f);
}
await browser.close();
