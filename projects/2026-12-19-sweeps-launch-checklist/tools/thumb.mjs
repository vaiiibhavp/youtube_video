// Render cover/" + (process.env.THUMB || "thumb.html") + " (1280x720) to a PNG. usage: node thumb.mjs <project_dir> <out.png> [variant 1|2|3]
import path from "node:path";
import { pathToFileURL } from "node:url";
import { launch } from "../../../tools/env.mjs";
const [dir, out, v = "1"] = process.argv.slice(2);
const browser = await launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
page.on("pageerror", (e) => console.error("PAGE ERROR", e.message));
await page.goto(pathToFileURL(path.resolve(dir, "cover/" + (process.env.THUMB || "thumb.html") + "")).href + "?v=" + v);
await page.waitForFunction(() => window.READY === true, null, { timeout: 30000 });
await page.screenshot({ path: out, clip: { x: 0, y: 0, width: 1280, height: 720 } });
await browser.close();
console.log("thumbnail:", out);
