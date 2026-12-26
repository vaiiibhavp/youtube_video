// Subtitles from a project's own script and word timings, so they never contain speech-recognition mistakes.
//   node tools/make_srt.mjs projects/<name> longform/<name>/<name>.en.srt
import fs from "node:fs";
import vm from "node:vm";
const [proj, out] = process.argv.slice(2);
const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(`${proj}/film/script.js`, "utf8"), ctx); const LINES = ctx.window.LINES;
vm.runInContext(fs.readFileSync(`${proj}/film/words.js`, "utf8"), ctx); const W = ctx.window.WORDS;
const cues = [];
LINES.forEach((l, li) => {
  const words = l.replace(/\*/g, "").split(/\s+/).filter(Boolean);
  if (words.length !== W[li].length) throw new Error(`line ${li}: ${words.length} words, ${W[li].length} timings`);
  const len = (a) => a.map((x) => x.w).join(" ").length;
  let cur = [];
  const flush = () => { if (cur.length) cues.push({ t0: cur[0].t0, t1: cur[cur.length - 1].t1, text: cur.map((x) => x.w).join(" ") }); cur = []; };
  words.forEach((w, i) => {
    if (cur.length && len([...cur, { w }]) > 76) flush();
    cur.push({ w, ...W[li][i] });
    const rest = words.slice(i + 1).join(" ").length;
    if (/[.?!]["”]?$/.test(w) && len(cur) >= 22 && rest > 14) flush();
  });
  flush();
});
cues.forEach((c, i) => { const next = cues[i + 1]; c.t1 = Math.max(c.t1 + 0.25, c.t0 + 1); if (next && c.t1 > next.t0 - 0.04) c.t1 = Math.max(c.t0 + 0.3, next.t0 - 0.04); });
const ts = (s) => { const ms = Math.round(s * 1000), p = (n, k = 2) => String(n).padStart(k, "0"); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`; };
const wrap = (t) => { if (t.length <= 42) return t; const w = t.split(" "); let best = 1, d = 1e9; for (let i = 1; i < w.length; i++) { const a = w.slice(0, i).join(" ").length, b = w.slice(i).join(" ").length; if (Math.abs(a - b) < d) { d = Math.abs(a - b); best = i; } } return w.slice(0, best).join(" ") + "\n" + w.slice(best).join(" "); };
fs.writeFileSync(out, cues.map((c, i) => `${i + 1}\n${ts(c.t0)} --> ${ts(c.t1)}\n${wrap(c.text)}\n`).join("\n"));
let bad = 0; cues.forEach((c, i) => { if (c.t1 <= c.t0 || (cues[i + 1] && c.t1 > cues[i + 1].t0)) bad++; });
console.log(`${out}: ${cues.length} subtitles, last ends ${ts(cues[cues.length - 1].t1)}, longest line ${Math.max(...cues.flatMap((c) => wrap(c.text).split("\n").map((x) => x.length)))}, bad timings ${bad}, words ${cues.reduce((n, c) => n + c.text.split(" ").length, 0)}`);
