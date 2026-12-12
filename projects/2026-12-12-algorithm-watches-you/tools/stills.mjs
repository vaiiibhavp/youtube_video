// Render single frames of film/index.html to PNG (optionally cropped) for review.
// usage: node stills.mjs <film_dir> <out_dir> <crop x,y,w,h|full> t1 t2 ...
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

import { launch, FFMPEG } from "../../../tools/env.mjs";
const [filmDir, outDir, crop, ...times] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const browser = await launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
page.on("pageerror", (e) => console.error("PAGE ERROR", e.message));
await page.goto(pathToFileURL(path.resolve(filmDir, "index.html")).href + "?still=1");
await page.waitForFunction(() => window.READY === true, null, { timeout: 30000 });
await page.evaluate(() => document.fonts.ready);
const clip = crop === "full" ? { x: 0, y: 0, width: 1920, height: 1080 } : (([x, y, w, h]) => ({ x, y, width: w, height: h }))(crop.split(",").map(Number));
for (const t of times) {
  const o = await page.evaluate((tt) => { window.render(tt); const M = window.MOUTH, f = Math.floor(tt * 30); return M ? M[f] : null; }, Number(t));
  const f = path.join(outDir, `t${Number(t).toFixed(2)}.png`);
  await page.screenshot({ path: f, clip });
  console.log(f, "mouth", o);
}
await browser.close();
