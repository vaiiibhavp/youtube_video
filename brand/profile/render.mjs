// Render the profile-picture variants: node brand/profile/render.mjs
// Writes brand/profile/profile-<v>.png (1080x1080) and profile-preview.png (each variant in its circle crop).
import path from "node:path";
import { execFileSync } from "node:child_process";
import { pathToFileURL, fileURLToPath } from "node:url";
import { launch, FFMPEG } from "../../tools/env.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const browser = await launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1080 } });
page.on("pageerror", (e) => console.error("PAGE ERROR", e.message));
const outs = [];
for (const v of [1, 2, 3]) {
  await page.goto(pathToFileURL(path.join(here, "index.html")).href + "?v=" + v);
  await page.waitForFunction(() => window.READY === true, null, { timeout: 30000 });
  const out = path.join(here, `profile-${v}.png`);
  await page.screenshot({ path: out, clip: { x: 0, y: 0, width: 1080, height: 1080 } });
  outs.push(out);
  console.log("wrote", out);
}
await browser.close();
// preview: each variant masked to a circle, side by side, on white
const inputs = outs.flatMap((o) => ["-i", o]);
const masks = outs.map((_, i) => `[${i}]scale=360:360,format=rgba,geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='if(lte(hypot(X-180,Y-180),180),255,0)'[c${i}]`).join(";");
execFileSync(FFMPEG, ["-y", "-loglevel", "error", ...inputs, "-f", "lavfi", "-i", "color=white:s=1200x420",
  "-filter_complex", `${masks};[3][c0]overlay=30:30[b0];[b0][c1]overlay=420:30[b1];[b1][c2]overlay=810:30`, "-frames:v", "1", path.join(here, "profile-preview.png")]);
console.log("wrote", path.join(here, "profile-preview.png"));
