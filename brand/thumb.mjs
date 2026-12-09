// Render a project's thumbnail/story page to a PNG.
// usage: node brand/thumb.mjs <page.html> <out.png> [width height]   (default 1280 720; story: 1080 1920)
import path from "node:path";
import { pathToFileURL } from "node:url";
import { launch } from "../tools/env.mjs";

const [src, out, w = "1280", h = "720"] = process.argv.slice(2);
const width = +w, height = +h;
if (!src || !out) { console.error("usage: node brand/thumb.mjs <thumb.html> <out.png>"); process.exit(1); }
const browser = await launch();
const page = await browser.newPage({ viewport: { width, height } });
page.on("pageerror", (e) => console.error("PAGE ERROR", e.message));
await page.goto(pathToFileURL(path.resolve(src)).href);
await page.waitForFunction(() => window.READY === true, null, { timeout: 30000 });
await page.screenshot({ path: out, clip: { x: 0, y: 0, width, height } });
await browser.close();
console.log("wrote", out);
