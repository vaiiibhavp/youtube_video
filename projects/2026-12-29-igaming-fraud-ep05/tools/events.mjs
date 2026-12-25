// Dump the film's sound events + scene windows to JSON (input for tools/mix.py).
// usage: node events.mjs <film_dir> <out.json>
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

import { launch, FFMPEG } from "../../../tools/env.mjs";
const [filmDir, out] = process.argv.slice(2);
const browser = await launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
page.on("pageerror", (e) => console.error("PAGE ERROR", e.message));
page.on("console", (m) => { if (m.type() === "error" && /CUE/.test(m.text())) console.error(m.text()); });
await page.goto(pathToFileURL(path.resolve(filmDir, "index.html")).href + "?still=1");
await page.waitForFunction(() => window.READY === true, null, { timeout: 30000 });
const data = await page.evaluate(() => ({ dur: window.DUR, scenes: window.SCENES, events: window.EV, lines: window.LINE_T }));
fs.writeFileSync(out, JSON.stringify(data, null, 1));
console.log(`dur ${data.dur.toFixed(2)}s · ${data.scenes.length} scenes · ${data.events.length} events -> ${out}`);
console.log(data.scenes.map((s) => `${s.k}:${s.t0.toFixed(1)}-${s.t1.toFixed(1)}`).join("  "));
await browser.close();
