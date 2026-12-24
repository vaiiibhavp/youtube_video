// 1080x1920 frames for the YouTube Short: each carousel slide with a progress bar on top.
// usage: node short.mjs <carousel dir> <out dir>
import fs from "node:fs"; import path from "node:path"; import { launch } from "../../tools/env.mjs";
const [dir, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const f = fs.readdirSync(dir).filter((x) => /^slide-\d+\.png$/.test(x)).sort(); const b = await launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
for (let i = 0; i < f.length; i++) {
  const d = fs.readFileSync(path.join(dir, f[i])).toString("base64"), c = i === 0;
  await p.setContent(`<body style="margin:0;width:1080px;height:1920px;background:${c ? "linear-gradient(#8f0e15,#8f0e15 170px,#2e0205 1500px)" : "#F5F0E6"}"><div style="position:absolute;top:110px;left:80px;right:80px;display:flex;gap:10px">${f.map((_, j) => `<i style="flex:1;height:10px;border-radius:5px;background:${j <= i ? (c ? "#fff" : "#D2232A") : c ? "rgba(255,255,255,.3)" : "rgba(110,15,20,.18)"}"></i>`).join("")}</div><img style="position:absolute;top:170px;left:0;${c ? "-webkit-mask-image:linear-gradient(transparent,#000 60px,#000 1290px,transparent)" : ""}" src="data:image/png;base64,${d}"></body>`);
  await p.waitForTimeout(150); await p.screenshot({ path: path.join(out, f[i]) });
}
await b.close();
