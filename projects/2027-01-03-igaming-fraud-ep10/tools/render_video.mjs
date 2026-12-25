// Render film/index.html frame by frame in headless Chrome, pipe JPEGs to ffmpeg, mux the voiceover.
// Video-only chunk renderer (long-form): node render_video.mjs <film_dir> <out.mp4> [fps=30] [from=0] [to=DUR]
import { spawn } from "node:child_process";
import path from "node:path";
import { pathToFileURL } from "node:url";

import { launch, FFMPEG } from "../../../tools/env.mjs";

const [filmDir, out, fpsArg, fromArg, toArg] = process.argv.slice(2);
const fps = Number(fpsArg || 30);

const browser = await launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
page.on("pageerror", (e) => console.error("PAGE ERROR", e.message));
await page.goto(pathToFileURL(path.resolve(filmDir, "index.html")).href + "?still=1");
await page.waitForFunction(() => window.READY === true, null, { timeout: 30000 });
const info = await page.evaluate(async () => {
  await document.fonts.ready;
  for (const f of ["400 100px Anton", "600 50px Fredoka", "700 50px Fredoka", "500 50px Inter"]) await document.fonts.load(f);
  return { dur: window.DUR, fonts: ["Anton", "Fredoka", "Inter"].map((n) => n + ":" + document.fonts.check(`16px "${n}"`)) };
});
console.log("DUR", info.dur.toFixed(2), info.fonts.join(" "));
const from = Number(fromArg || 0), to = Number(toArg || info.dur);
const n = Math.round((to - from) * fps);

const ff = spawn(FFMPEG, [
  "-y", "-loglevel", "error",
  "-f", "image2pipe", "-framerate", String(fps), "-c:v", "mjpeg", "-i", "-",
  "-map", "0:v",
  "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
  out
], { stdio: ["pipe", "inherit", "inherit"] });

const t0 = Date.now();
for (let i = 0; i < n; i++) {
  const b64 = await page.evaluate((t) => { window.render(t); return document.getElementById("c").toDataURL("image/jpeg", 0.93).split(",")[1]; }, from + i / fps);
  if (!ff.stdin.write(Buffer.from(b64, "base64"))) await new Promise((r) => ff.stdin.once("drain", r));
  if (i % 300 === 0) console.log(`frame ${i}/${n}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}
ff.stdin.end();
await new Promise((r) => ff.on("close", r));
await browser.close();
console.log("done", out, ((Date.now() - t0) / 1000).toFixed(0) + "s");
