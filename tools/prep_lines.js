// <project>/film/script.js -> <project>/voice/lines.json (spoken text + pauses) and voice/tokens.json (caption tokens)
// usage: node tools/prep_lines.js <project_dir>
const fs = require("fs"), path = require("path");
const dir = process.argv[2] || ".";
global.window = {};
eval(fs.readFileSync(path.join(dir, "film/script.js"), "utf8"));
const SAY = window.SAY || [];
const spoken = window.LINES.map((s, i) => {
  let x = s.replace(/\*/g, "");
  for (const [re, rep] of SAY) x = x.replace(re, rep);
  return { text: x, pause: (window.PAUSE_BEFORE || {})[i] || 0 };
});
fs.mkdirSync(path.join(dir, "voice"), { recursive: true });
fs.writeFileSync(path.join(dir, "voice/lines.json"), JSON.stringify(spoken, null, 1));
fs.writeFileSync(path.join(dir, "voice/tokens.json"), JSON.stringify(window.LINES.map((s) => s.split(/\s+/))));
console.log(spoken.map((s) => s.text).join("\n"));
