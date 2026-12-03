// Render a project's Instagram Reel cover from <project>/cover.json.
// usage: node tools/cover.mjs <project_dir> <out_dir>
// Writes <out_dir>/cover.png (1080x1920, the Reel cover) and <out_dir>/cover-grid-3x4.png (profile-grid crop preview).
// If <project>/cover/index.html exists (a hand-made, story-specific cover), that page is rendered instead;
// it must set window.READY after drawing, like the films.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { pathToFileURL, fileURLToPath } from "node:url";
import { launch, FFMPEG } from "./env.mjs";

const [projDir, outDir] = process.argv.slice(2);
if (!projDir || !outDir) { console.error("usage: node tools/cover.mjs <project_dir> <out_dir>"); process.exit(1); }
const here = path.dirname(fileURLToPath(import.meta.url));
const custom = path.join(projDir, "cover/index.html");
const json = path.join(projDir, "cover.json");
if (!fs.existsSync(custom) && !fs.existsSync(json)) { console.error(`no cover.json in ${projDir}; skipping cover`); process.exit(0); }
fs.mkdirSync(outDir, { recursive: true });

const browser = await launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
page.on("pageerror", (e) => console.error("PAGE ERROR", e.message));
if (fs.existsSync(custom)) {
  // file:// pages cannot fetch() ../cover.json in Chromium, so hand it over before the page loads
  if (fs.existsSync(json)) await page.addInitScript((j) => { window.COVER_JSON = j; }, JSON.parse(fs.readFileSync(json, "utf8")));
  await page.goto(pathToFileURL(path.resolve(custom)).href);
} else {
  await page.goto(pathToFileURL(path.join(here, "cover/index.html")).href);
  await page.evaluate((j) => { window.COVER = j; }, JSON.parse(fs.readFileSync(json, "utf8")));
  await page.addScriptTag({ path: path.resolve(projDir, "film/presenter.js") });
  await page.evaluate(() => window.startCover());
}
await page.waitForFunction(() => window.READY === true, null, { timeout: 30000 });
await page.evaluate(() => document.fonts.ready);
const out = path.join(outDir, "cover.png");
await page.screenshot({ path: out, clip: { x: 0, y: 0, width: 1080, height: 1920 } });
await browser.close();
execFileSync(FFMPEG, ["-y", "-loglevel", "error", "-i", out, "-vf", "crop=1080:1440:0:240", path.join(outDir, "cover-grid-3x4.png")]);
console.log("cover:", out);
