// Render film/index.html frame by frame in headless Chrome, pipe JPEGs to ffmpeg, mux the voiceover.
// usage: node render.mjs <film_dir> <voice.wav> <out.mp4> [fps=30] [from=0] [to=DUR]
import { spawn } from "node:child_process";
import path from "node:path";
import { pathToFileURL } from "node:url";

import { launch, FFMPEG } from "../../../tools/env.mjs";

const [filmDir, voice, out, fpsArg, fromArg, toArg] = process.argv.slice(2);
const fps = Number(fpsArg || 30);

const browser = await launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
page.on("pageerror", (e) => console.error("PAGE ERROR", e.message));
await page.goto(pathToFileURL(path.resolve(filmDir, "index.html")).href + "?still=1");
await page.waitForFunction(() => window.READY === true, null, { timeout: 30000 });
const info = await page.evaluate(async () => {
  await document.fonts.ready;
  for (const f of ["600 50px Inter", "600 300px 'Inter Tight'", "500 24px 'JetBrains Mono'"]) await document.fonts.load(f);
  return { dur: window.DUR, fonts: ["Inter", "Inter Tight", "JetBrains Mono"].map((n) => n + ":" + document.fonts.check(`16px "${n}"`)) };
});
console.log("DUR", info.dur.toFixed(2), info.fonts.join(" "));
const from = Number(fromArg || 0), to = Number(toArg || info.dur);
const n = Math.round((to - from) * fps);

const ff = spawn(FFMPEG, [
  "-y", "-loglevel", "error",
  "-f", "image2pipe", "-framerate", String(fps), "-c:v", "mjpeg", "-i", "-",
  "-ss", String(from), "-t", String(to - from), "-i", voice,
  "-map", "0:v", "-map", "1:a",
  "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
  "-af", "loudnorm=I=-14:TP=-1.0:LRA=11,aresample=48000", "-c:a", "aac", "-b:a", "192k",
  "-shortest", out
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
