// Shared environment for the render tools: works on the Mac (Google Chrome) and on a cloud Linux box
// (Playwright's Chromium, installed by setup.sh). Override with REEL_TOOLS, CHROME, FFMPEG.
import { createRequire } from "node:module";
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

export const TOOLS = process.env.REEL_TOOLS || path.join(process.env.HOME, ".local/share/reel-tools");
const require = createRequire(path.join(TOOLS, "package.json"));
export const { chromium } = require("playwright-core");

const MAC_CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
export const CHROME = process.env.CHROME || (fs.existsSync(MAC_CHROME) ? MAC_CHROME : undefined);

export const FFMPEG = process.env.FFMPEG ||
  execSync(`"${path.join(TOOLS, ".venv/bin/python")}" -c "import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())"`).toString().trim();

export const launch = () => chromium.launch({
  executablePath: CHROME, headless: true,
  args: ["--allow-file-access-from-files", "--no-sandbox", ...(process.env.CPU_RASTER ? ["--disable-gpu", "--disable-accelerated-2d-canvas"] : ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])]
});
