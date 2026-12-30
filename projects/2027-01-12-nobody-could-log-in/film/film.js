// Paper Cut explainer (vertical 1080x1920). Pure Canvas 2D. A cut-paper, stop-motion collage look. No character or presenter: the diagrams and props carry the story.
// Contract: window.render(t), window.DUR, window.READY, window.EV (sound events for tools/mix.py), window.SCENES.
// Layout: paper badge + kicker strip (y 40-110) · two-line Anton headline (y 150-330; line 1 white, line 2 yellow, black outline)
// · stage (y 350-1400): the diagrams and props · paper-strip captions (y ~1510) · y 1600-1920 stays clear for the app's own buttons.
// Backgrounds per scene: "cream", "rose" (turn + verdict), "terra" (end card).
// This reel: why platform migrations fail (topic sheet row 18): map, copy, login, platform; the way back; parallel run and slices.
(function () {
  const W = 1080, H = 1920;
  const cv = document.getElementById("c");
  const ctx = cv.getContext("2d");
  // ---------- palette: paper ----------
  const C = {
    cream: "#E7E1D6", creamDk: "#CBC3B6", card: "#FAF6EE", card2: "#F1EBDF", ink: "#1E1A18", ink2: "#5B534C", ink3: "#958B80",
    rose: "#C98385", roseDk: "#B56E71", terra: "#C86A4C", terraDk: "#2A140F",
    red: "#D9472B", yellow: "#FFD21F", amber: "#F2A23A", green: "#3E9B6A", blue: "#6E8FE8", lilac: "#B9A3F0", teal: "#2E8B86"
  };
  const F = {
    title: (px) => `400 ${px}px Anton, "Bebas Neue", Impact, sans-serif`,
    ui: (w, px) => `${w} ${px}px Fredoka, Inter, "Helvetica Neue", Arial, sans-serif`
  };
  // ---------- per-reel framing content ----------
  const BRAND = "Inside iGaming Tech";
  const KICKER = "PLATFORM MOVE";
  const HEAD = [
    ["EVERY BALANCE MOVED.", "NOBODY COULD LOG IN."], ["4 PLACES", "A MOVE BREAKS"], ["1: THE MAP", "SAME CODE, NEW MEANING"],
    ["2: THE COPY", "OLD BEFORE IT LANDS"], ["3: THE LOGIN", "SAME SCRAMBLE?"], ["4: THE PLATFORM", "GOOD DATA, BAD LANDING"],
    ["JUST SWITCH BACK?", "HERE'S THE TRAP"], ["THE FIX:", "RUN BOTH TOGETHER"], ["MOVE IN SLICES", "KEEP A WAY HOME"],
    ["BALANCES: EASY.", "A WAY BACK: HARD."], ["PLANNING A MOVE?", "CHECK THESE 4"], ["EVERY BALANCE MOVED.", "EVERYONE LOCKED OUT."]
  ];
  const BGS = ["cream", "cream", "cream", "cream", "cream", "cream", "rose", "cream", "cream", "rose", "cream", "terra"];
  // ---------- math ----------
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const backOut = (x, s = 1.3) => { x = clamp(x); const c = s + 1; return 1 + c * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); };
  const expOut = (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(x)));
  const inOut = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const rnd = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  // ---------- timeline from script + real word timings ----------
  const WPS = 2.4, GAP = 0.8, LEAD = 0.6;
  const lines = window.LINES.map((raw, i) => {
    let inKey = false;
    const words = raw.split(/\s+/).map((tk) => {
      const open = tk.startsWith("*"), close = /\*[.,:?!]*$/.test(tk) && tk.includes("*", open ? 1 : 0);
      if (open) inKey = true;
      const w = { w: tk.replace(/\*/g, ""), key: inKey };
      if (close) inKey = false;
      return w;
    });
    return { i, words };
  });
  let tt0 = LEAD;
  lines.forEach((L, li) => {
    const real = window.WORDS && window.WORDS[li];
    if (real) {
      L.words.forEach((w, k) => { w.t0 = real[k].t0; w.t1 = real[k].t1; });
      L.t0 = L.words[0].t0; L.t1 = L.words[L.words.length - 1].t1;
    } else {
      L.t0 = tt0;
      const weights = L.words.map((w) => 0.55 + w.w.length * 0.075 + (/[.,:?!]$/.test(w.w) ? 0.25 : 0));
      const total = L.words.length / WPS, sum = weights.reduce((a, b) => a + b, 0);
      let c = tt0;
      L.words.forEach((w, k) => { w.t0 = c; c += (weights[k] / sum) * total; w.t1 = c - 0.04; });
      L.t1 = c; tt0 = c + GAP;
    }
    L.d = L.t1 - L.t0;
  });
  const DUR = window.VO_DUR || lines[lines.length - 1].t1 + 2.6;
  window.DUR = DUR;
  window.LINE_T = lines.map((l) => [l.t0, l.t1]);
  // time of the first word in line i matching a prefix (falls back to a fraction of the line)
  const wt = (i, word, frac = 0.5) => { const w = lines[i].words.find((x) => x.w.toLowerCase().startsWith(word.toLowerCase())); return w ? w.t0 : lines[i].t0 + lines[i].d * frac; };

  // caption chunks: <= 2 words / 16 chars, break after punctuation (the reference shows two words at a time)
  lines.forEach((L) => {
    L.chunks = []; let cur = [];
    L.words.forEach((w, k) => {
      cur.push(w);
      const chars = cur.map((x) => x.w).join(" ").length;
      if (/[.,:?!]$/.test(w.w) || cur.length >= 2 || chars >= 16 || k === L.words.length - 1) { L.chunks.push(cur); cur = []; }
    });
  });
  window.CUES = () => lines.flatMap((l) => l.chunks.map((c, k) => ({ t0: c[0].t0, t1: k < l.chunks.length - 1 ? l.chunks[k + 1][0].t0 : l.t1 + 0.6, text: c.map((w) => w.w).join(" ") })));



  // scene k covers line k
  const SCN = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  const sceneStart = (k) => (k === 0 ? 0 : lines[k].t0 - 0.3);
  const sceneEnd = (k) => { const n = SCN.indexOf(k); return n < SCN.length - 1 ? sceneStart(SCN[n + 1]) : DUR; };

  // ---------- cue times (shared by picture and sound) ----------
  const Q = {};
  // time of the n-th word in line i that starts with `word`
  const wn = (i, word, n = 1) => { const w = lines[i].words.filter((x) => x.w.toLowerCase().startsWith(word.toLowerCase()))[n - 1]; return w ? w.t0 : lines[i].t0 + lines[i].d * 0.5; };
  Q.moved0 = wn(0, "moved"); Q.nobody0 = wn(0, "nobody"); Q.in0 = wn(0, "log");
  Q.four1 = wn(1, "four"); Q.breaks1 = wn(1, "breaks"); Q.build1 = wn(1, "build"); Q.switch1 = wn(1, "switch");
  Q.field2 = wn(2, "field"); Q.match2 = wn(2, "match"); Q.say2 = wn(2, "Say"); Q.three2 = wn(2, "three"); Q.excl2 = wn(2, "excluded"); Q.new2 = wn(2, "three", 2); Q.act2 = wn(2, "active"); Q.now2 = wn(2, "Now"); Q.dep2 = wn(2, "deposit");
  Q.keep3 = wn(3, "keep"); Q.runs3 = wn(3, "runs"); Q.ends3 = wn(3, "ends"); Q.date3 = wn(3, "out"); Q.every3 = wn(3, "Every"); Q.follow3 = wn(3, "follow");
  Q.pass4 = wn(4, "Passwords"); Q.scr4 = wn(4, "scrambled"); Q.if4 = wn(4, "If"); Q.cant4 = wn(4, "can't"); Q.every4 = wn(4, "everyone"); Q.reset4 = wn(4, "reset");
  Q.y5 = wn(5, "2018"); Q.tsb5 = wn(5, "TSB"); Q.ok5 = wn(5, "successfully"); Q.but5 = wn(5, "But"); Q.fail5 = wn(5, "failing"); Q.reg5 = wn(5, "Regulators"); Q.fine5 = wn(5, "48");
  Q.back6 = wn(6, "back"); Q.trap6 = wn(6, "trap"); Q.bet6 = wn(6, "bet"); Q.old6 = wn(6, "old"); Q.seen6 = wn(6, "seen"); Q.go6 = wn(6, "Go"); Q.van6 = wn(6, "vanish");
  Q.both7 = wn(7, "both"); Q.chg7 = wn(7, "charge"); Q.new7 = wn(7, "new"); Q.traf7 = wn(7, "traffic"); Q.cmp7 = wn(7, "compare"); Q.off7 = wn(7, "off"); Q.dont7 = wn(7, "don't");
  Q.sl8 = wn(8, "slices"); Q.one8 = wn(8, "One"); Q.ten8 = wn(8, "ten"); Q.all8 = wn(8, "everyone"); Q.copy8 = wn(8, "copy"); Q.back8 = wn(8, "back"); Q.home8 = wn(8, "home"); Q.open8 = wn(8, "open");
  Q.easy9 = wn(9, "easy"); Q.hard9 = wn(9, "hard"); Q.way9 = wn(9, "way"); Q.back9 = wn(9, "back");
  Q.save10 = wn(10, "Save"); Q.which10 = wn(10, "Which"); Q.break10 = wn(10, "break");
  Q.last = lines[11].t0; Q.lock11 = wn(11, "locked");

  // ---------- sound events for the mix ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  SCN.forEach((k) => { if (k && ![6, 9, 11].includes(k)) ev(sceneStart(k), "whoosh"); });
  ev(0.02, "grains", { dur: 0.8 }); ev(Q.moved0, "chime"); ev(Q.in0, "stamp");
  ev(Q.four1, "grains", { dur: 0.6 }); ev(Q.breaks1, "hit"); ev(Q.build1, "pop"); ev(Q.switch1, "lock");
  ev(Q.field2, "drawer"); ev(Q.match2, "tick"); ev(Q.three2, "pop"); ev(Q.excl2, "lock"); ev(Q.act2, "alert"); ev(Q.dep2, "stamp");
  ev(Q.keep3, "pop"); ev(Q.ends3, "tick"); ev(Q.date3, "alert"); ev(Q.follow3, "chime");
  ev(Q.pass4, "tick"); ev(Q.scr4, "grains", { dur: 0.5 }); ev(Q.cant4, "alert"); ev(Q.reset4, "stamp");
  ev(Q.y5, "stamp"); ev(Q.ok5, "chime"); ev(Q.fail5, "drain"); ev(Q.fine5, "stamp");
  ev(lines[6].t0 - 0.7, "freeze", { dur: 0.7 }); ev(lines[6].t0, "hit"); ev(Q.trap6, "stamp"); ev(Q.bet6, "pop"); ev(Q.seen6, "tick"); ev(Q.van6, "drain");
  ev(Q.both7, "snap"); ev(Q.chg7, "lock"); ev(Q.traf7, "tick"); ev(Q.cmp7, "drawer"); ev(Q.off7, "alert"); ev(Q.dont7, "stamp");
  ev(Q.one8, "pop"); ev(Q.ten8, "pop"); ev(Q.all8, "grains", { dur: 0.6 }); ev(Q.copy8, "drawer"); ev(Q.open8, "chime");
  ev(lines[9].t0 - 0.7, "freeze", { dur: 0.7 }); ev(lines[9].t0, "hit"); ev(Q.easy9, "tick"); ev(Q.hard9, "snap"); ev(Q.back9, "chime");
  ev(Q.save10, "snap"); ev(Q.which10, "pop"); ev(Q.break10, "tick");
  ev(Q.last, "whoosh"); ev(Q.lock11, "chord");
  window.EV = EV.sort((a, b) => a.t - b.t);
  window.SCENES = SCN.map((k) => ({ k, t0: +sceneStart(k).toFixed(3), t1: +sceneEnd(k).toFixed(3) }));

  // ---------- paper kit ----------
  const GRAIN_C = (function () {
    const g = document.createElement("canvas"); g.width = g.height = 256;
    const x = g.getContext("2d"); const img = x.createImageData(256, 256);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 128 + (rnd(i * 0.37) - 0.5) * 255 * 0.9 + (rnd(Math.floor(i / 1024) * 3.3) - 0.5) * 40;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255;
    }
    x.putImageData(img, 0, 0);
    return g;
  })();
  const GRAIN = ctx.createPattern(GRAIN_C, "repeat");
  // long paper fibres, drawn once
  const FIBRE_C = (function () {
    const g = document.createElement("canvas"); g.width = W; g.height = H; const x = g.getContext("2d");
    for (let i = 0; i < 520; i++) {
      const px = rnd(i * 1.3) * W, py = rnd(i * 2.7 + 5) * H, L = 8 + rnd(i * 3.1) * 26, an = rnd(i * 4.9) * Math.PI * 2;
      x.strokeStyle = rnd(i * 6.1) > 0.5 ? "rgba(110,90,70,0.06)" : "rgba(255,252,244,0.14)"; x.lineWidth = 1 + rnd(i * 7.3);
      x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(an + 0.2) * L * 0.5, py + Math.sin(an + 0.2) * L * 0.5, px + Math.cos(an) * L, py + Math.sin(an) * L); x.stroke();
    }
    return g;
  })();
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
  function poly(pts) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); }
  // fill the current path as paper: drop shadow + flat colour + grain
  function pfill(color, sh = 1, grain = 0.10) {
    ctx.save();
    if (sh) { ctx.shadowColor = "rgba(45,22,10,0.30)"; ctx.shadowBlur = 12 * sh; ctx.shadowOffsetY = 6 * sh; ctx.shadowOffsetX = 2 * sh; }
    ctx.fillStyle = color; ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.globalAlpha *= grain; ctx.globalCompositeOperation = "overlay"; ctx.fillStyle = GRAIN; ctx.fill();
    ctx.restore();
  }
  function txt(s, x, y, font, color, align = "left", a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = "alphabetic"; ctx.fillText(s, x, y); ctx.restore();
  }
  // a torn edge polyline from (x0,y0) to (x1,y1) with jitter perpendicular to it
  function tornPts(x0, y0, x1, y1, n, amp, seed) {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const k = i / n, j = (rnd(seed + i * 1.7) - 0.5) * 2 * amp;
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy);
      pts.push([x0 + dx * k + (-dy / L) * j, y0 + dy * k + (dx / L) * j]);
    }
    return pts;
  }
  // a paper card: rounded, slightly rotated, shadowed
  function pcard(cx, cy, w, h, rot = 0, color = C.card, r = 18, a = 1, sh = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, r); pfill(color, sh);
    ctx.restore();
  }
  // a word on its own paper strip; returns its width
  function strip(s, cx, cy, px, color = C.ink, bg = C.card, rot = 0, a = 1, font = null) {
    ctx.save(); ctx.font = font || F.ui(600, px); const w = ctx.measureText(s).width + px * 0.5, h = px * 1.22;
    if (a > 0) {
      ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot);
      ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); pfill(bg, 0.6, 0.08);
      ctx.fillStyle = color; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(s, 0, px * 0.06);
    }
    ctx.restore(); return w;
  }
  const measure = (s, font) => { ctx.save(); ctx.font = font; const w = ctx.measureText(s).width; ctx.restore(); return w; };
  // heavy condensed title: fill + thick black outline + drop shadow
  function title(s, x, y, px, fill = "#FFFFFF", align = "center", a = 1, maxW = 960) {
    if (a <= 0 || !s) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    let p = px; ctx.font = F.title(p); while (ctx.measureText(s).width > maxW && p > 40) { p -= 2; ctx.font = F.title(p); }
    ctx.textAlign = align; ctx.textBaseline = "alphabetic"; ctx.lineJoin = "round";
    ctx.shadowColor = "rgba(0,0,0,0.45)"; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
    ctx.lineWidth = p * 0.16; ctx.strokeStyle = "#141010"; ctx.strokeText(s, x, y);
    ctx.shadowColor = "transparent"; ctx.fillStyle = fill; ctx.fillText(s, x, y);
    ctx.restore();
  }
  const pop = (t, at, dur = 0.3) => (t <= at ? 0 : backOut(seg(t, at, at + dur)));
  // a strip of translucent paper tape
  function tape(x, y, w, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath(); ctx.rect(-w / 2, -15, w, 30); ctx.fillStyle = "rgba(250,244,226,0.72)"; ctx.fill(); ctx.globalAlpha *= 0.08; ctx.globalCompositeOperation = "overlay"; ctx.fillStyle = GRAIN; ctx.fill(); ctx.restore(); }
  // arrival: a prop grows in from 60% and squashes as it lands (a = its pop value, which overshoots past 1)
  function arrive(a, cx, cy) {
    const o = Math.max(0, Math.min(0.2, a - 1)), s = lerp(0.6, 1, clamp(a * 1.8));
    ctx.translate(cx, cy); ctx.scale(s * (1 + o * 0.8), s * (1 - o * 0.8)); ctx.translate(-cx, -cy);
  }
  // stop-motion "boil": positions snap at 12 fps with a tiny jitter, like hand-moved paper
  const boil = (t, seed, amp = 1.5) => { const f = Math.floor(t * 12); return [(rnd(f * 3.1 + seed) - 0.5) * amp, (rnd(f * 7.7 + seed) - 0.5) * amp]; };
  // a small paper starburst (asterisk) that turns slowly
  function spark(cx, cy, r, t, color = C.red, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(Math.floor(t * 6) * 0.12);
    for (let i = 0; i < 8; i++) { ctx.rotate(Math.PI / 4); rr(-5, -r, 10, r, 5); pfill(color, 0.4, 0.06); }
    ctx.restore();
  }
  // check mark cut from paper
  function check(cx, cy, s, color = C.red, k = 1) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s * lerp(1.6, 1, clamp(k)), s * lerp(1.6, 1, clamp(k))); ctx.globalAlpha *= clamp(k * 2);
    poly([[-30, 0], [-12, 20], [32, -26], [38, -18], [-12, 34], [-38, 8]]); pfill(color, 0.5, 0.08);
    ctx.restore();
  }
  // phone mockup made of paper
  function phone(cx, cy, w, h, rot, a, drawScreen) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, w * 0.14); pfill("#1F1C1B", 1, 0.06);
    rr(-w / 2 + 12, -h / 2 + 12, w - 24, h - 24, w * 0.11); pfill(C.card2, 0, 0.1);
    rr(-w * 0.18, -h / 2 + 22, w * 0.36, 22, 11); ctx.fillStyle = "#1F1C1B"; ctx.fill();
    ctx.save(); rr(-w / 2 + 12, -h / 2 + 12, w - 24, h - 24, w * 0.11); ctx.clip(); drawScreen(w - 24, h - 24); ctx.restore();
    ctx.restore();
  }
  // a foil card pack (paper), tear 0..1
  function pack(cx, cy, w, h, price, tear, t, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy);
    const g = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); const sh = 0.4 + 0.25 * Math.sin(Math.floor(t * 12) * 0.4);
    g.addColorStop(0, C.blue); g.addColorStop(sh, C.lilac); g.addColorStop(1, "#F09A8E");
    rr(-w / 2, -h / 2 + tear * h * 0.12, w, h - tear * h * 0.12, 12); pfill(g, 0.8);
    if (tear < 0.5) { for (let i = 0; i < 9; i++) { ctx.fillStyle = "rgba(255,255,255,0.4)"; ctx.fillRect(-w / 2 + 8 + i * (w - 16) / 9, -h / 2 + 6, (w - 16) / 18, h * 0.06); } }
    else { ctx.save(); ctx.translate(-w / 2 + 10, -h / 2 - tear * 30); ctx.rotate(-0.35 * tear); rr(0, 0, w - 20, h * 0.1, 6); pfill(C.lilac, 0.6); ctx.restore(); }
    txt("CARD PACK", 0, h / 2 - h * 0.1, F.ui(700, Math.round(w * 0.12)), "rgba(255,255,255,0.92)", "center");
    ctx.save(); ctx.translate(w / 2 - w * 0.12, -h / 2 + h * 0.22); ctx.rotate(0.14);
    rr(-w * 0.2, -w * 0.12, w * 0.4, w * 0.24, 8); pfill(C.yellow, 0.5);
    txt(price, 0, w * 0.075, F.title(Math.round(w * 0.17)), C.ink, "center");
    ctx.restore(); ctx.restore();
  }
  // a graded card in a clear case (generic, no brand)
  function slab(cx, cy, w, h, rot, a = 1, label = "GRADED") {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, 12); pfill("#FFFFFF", 0.9);
    rr(-w / 2 + 10, -h / 2 + 10, w - 20, h * 0.16, 6); pfill(C.red, 0, 0.08);
    txt(label, 0, -h / 2 + 10 + h * 0.11, F.ui(700, Math.round(w * 0.1)), "#FFFFFF", "center");
    rr(-w / 2 + 16, -h / 2 + h * 0.22, w - 32, h * 0.7, 8); pfill(C.blue, 0, 0.1);
    ctx.beginPath(); ctx.arc(0, h * 0.08, w * 0.2, 0, 7); pfill(C.yellow, 0.4);
    ctx.restore();
  }
  // round push-pin
  function pin(x, y, color = C.red) { ctx.beginPath(); ctx.arc(x, y, 13, 0, 7); pfill(color, 0.6, 0.05); ctx.beginPath(); ctx.arc(x - 4, y - 4, 4, 0, 7); ctx.fillStyle = "rgba(255,255,255,0.6)"; ctx.fill(); }
  // ink stamp (rough rectangle outline + text)
  function stamp(s, x, y, color, k, rot = -0.1, px = 44) {
    if (k <= 0) return;
    const sc = lerp(1.7, 1, backOut(k));
    ctx.save(); ctx.globalAlpha *= clamp(k * 2) * 0.92; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
    ctx.font = F.title(px); const w = ctx.measureText(s).width + 44;
    ctx.lineWidth = 6; ctx.strokeStyle = color; ctx.strokeRect(-w / 2, -px * 0.8, w, px * 1.6);
    ctx.fillStyle = color; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(s, 0, 3);
    ctx.restore();
  }
  // SOURCE strip (every factual number)
  const SRC = (s, x, y, a = 1) => strip("Source: " + s, x, y, 22, C.ink2, C.card, -0.01, a, F.ui(500, 22));

  // ---------- backgrounds ----------
  function bgMode(mode, t) {
    if (mode === "terra") {
      const g = ctx.createRadialGradient(540, 900, 60, 540, 960, 1250);
      g.addColorStop(0, "#D27A57"); g.addColorStop(0.45, "#A44E35"); g.addColorStop(1, C.terraDk);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    } else if (mode === "rose") {
      ctx.fillStyle = C.cream; ctx.fillRect(0, 0, W, H);
      const pts = [[0, 0], [W, 0], ...tornPts(W, 1690, 0, 1690, 40, 14, 5)];
      poly(pts); pfill(C.rose, 1.4, 0.12);
    } else {
      ctx.fillStyle = C.cream; ctx.fillRect(0, 0, W, H);
      poly([[0, 0], ...tornPts(70, 0, 70, H, 60, 16, 11), [0, H]]); pfill(C.creamDk, 1, 0.12);
      poly([[W, 0], ...tornPts(W - 70, 0, W - 70, H, 60, 16, 23), [W, H]]); pfill(C.creamDk, 1, 0.12);
    }
    ctx.save(); ctx.globalAlpha = 0.16; ctx.globalCompositeOperation = "overlay"; ctx.fillStyle = GRAIN; ctx.fillRect(0, 0, W, H); ctx.restore();
    ctx.drawImage(FIBRE_C, 0, 0);
  }
  function bg(t, n) {
    const t0 = sceneStart(SCN[n]);
    bgMode(BGS[n], t);
    if (n > 0 && BGS[n] !== BGS[n - 1]) {   // paper wipe: the old sheet slides away for 0.35 s
      const k = inOut(seg(t, t0, t0 + 0.35));
      if (k < 1) { ctx.save(); ctx.translate(-W * k, 0); ctx.rotate(-0.04 * k); bgMode(BGS[n - 1], t); ctx.restore(); }
    }
  }

  // ---------- header + headline ----------
  function header(t) {
    ctx.save();
    const bw = strip(BRAND, 0, -999, 28, C.ink, C.card, 0, 0, F.ui(700, 28));
    const x = 60 + bw / 2 + 30;
    ctx.save(); ctx.translate(...boil(t, 1, 1)); strip(BRAND, x, 80, 28, C.ink, C.card, -0.015, 1, F.ui(700, 28)); ctx.restore();
    rr(60, 64, 30, 30, 6); pfill(C.amber, 0.5);
    const kw = measure(KICKER, F.ui(600, 24)) + 12;
    strip(KICKER, W - 60 - kw / 2 - 10, 82, 24, "#FFFFFF", C.red, 0.02, 1, F.ui(600, 24));
    ctx.restore();
  }
  function headline(t, n, t0) {
    const hd = HEAD[n] || ["", ""];
    [0, 1].forEach((li) => {
      const line = hd[li]; if (!line) return;
      const px0 = 96, y = 225 + li * 100, maxW = 980;
      let p = px0; while (measure(line, F.title(p)) > maxW && p > 40) p -= 2;
      const words = line.split(" "), sp = measure(" ", F.title(p)), ws = words.map((w) => measure(w, F.title(p)));
      let x = 540 - (ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1)) / 2;
      words.forEach((w, wi) => {
        const k = n === 0 ? 1 : backOut(seg(t, t0 + li * 0.18 + wi * 0.07, t0 + li * 0.18 + wi * 0.07 + 0.32), 1.8);
        const cx = x + ws[wi] / 2;
        ctx.save(); ctx.translate(cx, y - p * 0.35); ctx.scale(lerp(0.4, 1, Math.min(1.2, k)), lerp(0.4, 1, Math.min(1.2, k))); ctx.rotate((1 - clamp(k)) * (wi % 2 ? 0.2 : -0.2)); ctx.translate(-cx, -(y - p * 0.35));
        title(w, cx, y, p, li ? C.yellow : "#FFFFFF", "center", clamp(k * 2), 2000);
        ctx.restore();
        x += ws[wi] + sp;
      });
    });
  }


  // ---------- captions: each word on its own paper strip, popping in when spoken; one red keyword ----------
  const CAP = { y: 1510, maxW: 940 };
  function captions(t) {
    let L = null;
    for (const l of lines) if (t >= l.t0 - 0.12 && t <= l.t1 + 0.5) L = l;
    if (!L) return;
    let ch = null;
    for (const c of L.chunks) if (t >= c[0].t0 - 0.08) ch = c;
    if (!ch) return;
    const exit = ch === L.chunks[L.chunks.length - 1] ? seg(t, L.t1 + 0.3, L.t1 + 0.5) : 0;
    const px = 60, font = F.ui(600, px), gap = 12;
    const ws = ch.map((w) => measure(w.w, font) + px * 0.5);
    const rows = [[]]; let cw = 0;
    ch.forEach((w, i) => { if (cw && cw + gap + ws[i] > CAP.maxW) { rows.push([]); cw = 0; } rows[rows.length - 1].push(i); cw += (cw ? gap : 0) + ws[i]; });
    rows.forEach((row, ri) => {
      const rw = row.reduce((s, i, j) => s + ws[i] + (j ? gap : 0), 0);
      let x = 540 - rw / 2;
      row.forEach((i) => {
        const w = ch[i], k = backOut(seg(t, w.t0 - 0.06, w.t0 + 0.14));
        const seed = L.i * 31 + i * 7;
        ctx.save(); ctx.translate(x + ws[i] / 2, CAP.y + ri * 84 + (1 - k) * 18); ctx.scale(lerp(0.7, 1, clamp(k)), lerp(0.7, 1, clamp(k)));
        strip(w.w, 0, 0, px, w.key ? C.red : C.ink, C.card, (rnd(seed) - 0.5) * 0.07, clamp(k * 1.5) * (1 - exit), font);
        ctx.restore();
        x += ws[i] + gap;
      });
    });
  }

  // ---------- story props ----------
  // red seal badge (like a sticker): big text + small text
  function seal(cx, cy, r, big, small, t, a = 1, px = null) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.rotate(Math.sin(Math.floor(t * 12) * 0.7) * 0.02);
    ctx.beginPath(); for (let i = 0; i < 32; i++) { const an = (i / 32) * Math.PI * 2, rr2 = i % 2 ? r : r * 0.92; ctx.lineTo(Math.cos(an) * rr2, Math.sin(an) * rr2); } ctx.closePath(); pfill(C.red, 1);
    ctx.beginPath(); ctx.arc(0, 0, r * 0.8, 0, 7); ctx.lineWidth = 4; ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.stroke();
    title(big, 0, small ? r * 0.18 : r * 0.25, px || r * 0.62, "#FFFFFF", "center", 1, r * 1.6);
    if (small) { rr(-r * 0.75, r * 0.32, r * 1.5, r * 0.34, 6); pfill(C.yellow, 0.4); let sp = Math.round(r * 0.2); while (sp > 14 && measure(small, F.ui(700, sp)) > r * 1.4) sp -= 1; txt(small, 0, r * 0.57, F.ui(700, sp), C.ink, "center"); }
    ctx.restore();
  }
  function stepBadge(nm, x, y, on, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.beginPath(); ctx.arc(x, y, 30, 0, 7); pfill(on ? C.red : C.creamDk, 0.5);
    txt(String(nm), x, y + 12, F.ui(700, 34), "#FFFFFF", "center"); ctx.restore();
  }
  function coin(cx, cy, r, label, color, ink = C.ink, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy);
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); pfill(color, 0.7);
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.78, 0, 7); ctx.lineWidth = 4; ctx.strokeStyle = "rgba(0,0,0,0.15)"; ctx.stroke();
    txt(label, cx, cy + r * 0.25, F.ui(700, Math.round(r * 0.7)), ink, "center");
    ctx.restore();
  }
  function tile(s, cx, cy, sz, rot, a = 1, xk = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-sz / 2, -sz / 2, sz, sz, 10); pfill("#F3E7CF", 0.8);
    if (xk > 0) { ctx.strokeStyle = "rgba(217,71,43,0.55)"; ctx.lineWidth = 9; ctx.lineCap = "round"; const e = sz * 0.42 * clamp(xk);
      ctx.beginPath(); ctx.moveTo(-e, -e); ctx.lineTo(e, e); ctx.moveTo(e, -e); ctx.lineTo(-e, e); ctx.stroke(); }
    txt(s, 0, sz * 0.18, F.ui(700, Math.round(sz * 0.42)), C.ink, "center");
    ctx.restore();
  }
  function doc(cx, cy, w, h, rot, head, a = 1, hl = false) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, 6); pfill(hl ? "#FFF7D6" : C.card, 0.9);
    tape(0, -h / 2, Math.min(110, w * 0.45), 0.05);
    txt(head, 0, -h / 2 + 44, F.ui(700, 26), hl ? C.red : C.ink, "center");
    ctx.fillStyle = C.creamDk; for (let i = 0; i < 5; i++) ctx.fillRect(-w / 2 + 24, -h / 2 + 76 + i * 26, w - 48 - (i % 2) * 40, 8);
    ctx.restore();
  }
  function cross(cx, cy, s, k) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(lerp(1.5, 1, clamp(k)), lerp(1.5, 1, clamp(k))); ctx.globalAlpha *= clamp(k * 2);
    [0.785, -0.785].forEach((r) => { ctx.save(); ctx.rotate(r); rr(-s, -14, s * 2, 28, 10); pfill(C.red, 0.6, 0.06); ctx.restore(); });
    ctx.restore();
  }



  // ---------- machine-diagram props for this story ----------
  const REQS = ["login", "deposit", "launch", "spin", "payout", "login", "deposit", "spin"];
  const chip = (s, x, y, a = 1, bg = C.card, ink = C.ink, rot = 0, px = 22) => strip(s, x, y, px, ink, bg, rot, a, F.ui(700, px));
  // a dashed arrow with a packet riding it
  function arrow(x0, y0, x1, y1, t, a = 1, color = C.ink2, packet = true, spd = 1.2) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.strokeStyle = color; ctx.lineWidth = 7; ctx.lineCap = "round"; ctx.setLineDash([4, 16]);
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.setLineDash([]);
    const an = Math.atan2(y1 - y0, x1 - x0);
    ctx.translate(x1, y1); ctx.rotate(an); poly([[6, 0], [-20, -14], [-20, 14]]); pfill(color, 0.3, 0.04);
    ctx.restore();
    if (packet) {
      const ph = (t * spd) % 1;
      ctx.save(); ctx.globalAlpha *= clamp(a) * clamp(Math.sin(ph * Math.PI) * 3);
      rr(lerp(x0, x1, ph) - 14, lerp(y0, y1, ph) - 10, 28, 20, 5); pfill(C.yellow, 0.4, 0.05); ctx.restore();
    }
  }
  // a paper card with a header band
  function panel(cx, cy, w, h, head, rot = 0, a = 1, band = C.ink, bg = C.card) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, 16); pfill(bg, 1);
    tape(-w / 2 + 18, -h / 2 + 10, 90, -0.7);
    if (head) { ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, 56, [16, 16, 0, 0]); pfill(band, 0, 0.06);
      txt(head, 0, -h / 2 + 36, F.ui(700, 24), band === C.ink ? C.yellow : "#FFFFFF", "center"); }
    ctx.restore();
  }
  function exampleTag(x, y, a = 1) { strip("example", x, y, 20, C.ink2, "#FFF7D6", 0.04, a, F.ui(600, 20)); }
  // a small server box; heat 0..1 tints it red
  function server(cx, cy, w, t, i, a = 1, heat = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    rr(cx - w / 2, cy - 26, w, 52, 10); pfill(heat > 0.5 ? "#7A3A2E" : C.ink2, 0.7, 0.06);
    for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.arc(cx - w / 2 + 24 + j * 22, cy, 7, 0, 7); ctx.fillStyle = heat > 0.5 ? ((Math.floor(t * 10) + i + j) % 2 ? C.red : C.yellow) : (Math.floor(t * 6) + i + j) % 3 ? C.green : C.yellow; ctx.fill(); }
    ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.fillRect(cx, cy - 4, w / 2 - 20, 8);
    ctx.restore();
  }
  // a paper on/off switch; on = 0..1
  function toggle(cx, cy, label, on, a = 1, w = 140, lpx = 28) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    rr(cx - w / 2, cy - 30, w, 60, 30); pfill(on > 0.5 ? C.green : C.ink3, 0.5, 0.06);
    txt(on > 0.5 ? "ON" : "OFF", on > 0.5 ? cx - w * 0.16 : cx + w * 0.16, cy + 9, F.ui(700, 24), "#FFFFFF", "center");
    ctx.beginPath(); ctx.arc(lerp(cx + w / 2 - 30, cx - w / 2 + 30, 1 - on), cy, 24, 0, 7); pfill(C.card, 0.6, 0.05);
    if (label) txt(label, cx - w / 2 - 18, cy + 10, F.ui(700, lpx), on > 0.5 ? C.ink : C.ink3, "right");
    ctx.restore();
  }
  // a traffic line chart with a match-day spike, drawn up to prog (0..1)
  function traffic(x0, y0, w, h, t, prog, color = C.red, a = 1, spikeAt = 0.55, peak = 0.8) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    ctx.fillStyle = C.creamDk; ctx.fillRect(x0, y0 + h, w, 4);
    ctx.strokeStyle = color; ctx.lineWidth = 7; ctx.lineJoin = "round"; ctx.beginPath();
    const N = 48, f = Math.floor(t * 12);
    for (let i = 0; i <= N * clamp(prog); i++) {
      const u = i / N, sp = u > spikeAt ? peak * (1 - Math.exp(-(u - spikeAt) * 16)) : 0;
      const v = 0.14 + 0.04 * Math.sin(u * 23) + sp + (rnd(i * 3.3 + (u > spikeAt ? f : 0)) - 0.5) * (u > spikeAt ? 0.07 : 0.03);
      const x = x0 + u * w, y = y0 + h - v * h;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.stroke(); ctx.restore();
  }
  // a paper clock face; hand turns
  function clock(cx, cy, r, t, a = 1, color = C.ink, spd = 4) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); pfill(C.card, 0.6);
    ctx.lineWidth = r * 0.12; ctx.strokeStyle = color; ctx.stroke();
    ctx.translate(cx, cy); ctx.rotate(Math.floor(t * 12) / 12 * spd); ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -r * 0.7); ctx.stroke();
    ctx.restore();
  }
  // a service box: mode "on" (green dot), "off" (dim), "hot" (red, shaking)
  function svc(cx, cy, w, h, label, sub, mode, t, a = 1, seed = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a) * (mode === "off" ? 0.72 : 1); arrive(a, cx, cy);
    ctx.translate(...boil(t, 500 + seed, mode === "hot" ? 6 : 1.5));
    rr(cx - w / 2, cy - h / 2, w, h, 14); pfill(mode === "hot" ? "#FBE0D8" : mode === "off" ? C.card2 : C.card, 0.8);
    if (mode === "hot") { ctx.lineWidth = 5; ctx.strokeStyle = C.red; rr(cx - w / 2, cy - h / 2, w, h, 14); ctx.stroke(); }
    txt(label, cx, cy + (sub ? -4 : 12), F.title(Math.min(36, w * 0.2)), mode === "hot" ? C.red : C.ink, "center");
    if (sub) txt(sub, cx, cy + 30, F.ui(600, 22), C.ink2, "center");
    ctx.beginPath(); ctx.arc(cx + w / 2 - 18, cy - h / 2 + 18, 8, 0, 7); ctx.fillStyle = mode === "on" ? C.green : mode === "hot" ? C.red : C.ink3; ctx.fill();
    ctx.restore();
  }
  // a bookmark glyph
  function bookmark(cx, cy, s, color = C.red) { ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); poly([[-14, -20], [14, -20], [14, 20], [0, 9], [-14, 20]]); pfill(color, 0.3, 0.04); ctx.restore(); }
  // a looping circular arrow (spinning)
  function loopArrow(cx, cy, r, t, color = C.green, a = 1, spd = 2) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(t * spd);
    ctx.lineWidth = r * 0.22; ctx.strokeStyle = color; ctx.lineCap = "round"; ctx.beginPath(); ctx.arc(0, 0, r, 0.3, Math.PI * 1.75); ctx.stroke();
    ctx.rotate(Math.PI * 1.75); poly([[r - r * 0.32, 0], [r + r * 0.32, 0], [r, r * 0.38]]); pfill(color, 0.2, 0.04);
    ctx.restore();
  }
  // request chips flowing along a straight path; bursty = clustered arrivals
  function flow(x0, y0, x1, y1, t, n, spd, a = 1, bursty = false, seed = 0) {
    if (a <= 0) return;
    for (let i = 0; i < n; i++) {
      let ph = (t * spd + i / n) % 1;
      if (bursty) ph = (t * spd + Math.floor(i / 3) / Math.ceil(n / 3) + (i % 3) * 0.12) % 1;
      const al = clamp(Math.sin(ph * Math.PI) * 4);
      chip(REQS[(i + seed) % REQS.length], lerp(x0, x1, ph), lerp(y0, y1, ph), a * al, i % 3 === 1 ? C.yellow : C.card, C.ink, (rnd(i + seed) - 0.5) * 0.1);
    }
  }
  // a success-rate line: flat high, then a drop at dropAt (0..1) by depth; drawn up to prog
  function rateLine(x0, y0, w, h, t, prog, dropAt = 0.6, depth = 0.4, color = C.green, a = 1, base = 0.9) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    ctx.fillStyle = C.creamDk; ctx.fillRect(x0, y0 + h, w, 4);
    ctx.lineWidth = 7; ctx.lineJoin = "round"; ctx.lineCap = "round";
    const N = 40, f = Math.floor(t * 12); let px = null, py = null;
    for (let i = 0; i <= N * clamp(prog); i++) {
      const u = i / N, d = u > dropAt ? depth * (1 - Math.exp(-(u - dropAt) * 22)) : 0;
      const v = base - d + (rnd(i * 2.3 + (u > dropAt ? f : 0)) - 0.5) * 0.03;
      const x = x0 + u * w, y = y0 + h - v * h;
      if (px !== null) { ctx.strokeStyle = u > dropAt + 0.02 ? C.red : color; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y); ctx.stroke(); }
      px = x; py = y;
    }
    ctx.restore();
  }
  // a horizontal bar with a label and value
  function hbar(x, y, w, frac, label, val, color, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    rr(x, y - 22, w, 44, 10); pfill(C.card2, 0, 0.04);
    if (frac > 0) { rr(x, y - 22, Math.max(20, w * frac), 44, 10); pfill(color, 0.3, 0.05); }
    ctx.restore();
    txt(label, x - 16, y + 10, F.ui(700, 28), C.ink, "right", a);
    txt(val, x + w * frac - 14, y + 10, F.ui(700, 26), "#FFFFFF", "right", a * clamp(frac * 4));
  }
  // a pager / phone alert bubble
  function bell(cx, cy, s, t, color = C.red, a = 1, shake = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(Math.sin(t * 40) * 0.18 * shake); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(-30, 18); ctx.quadraticCurveTo(-28, -34, 0, -36); ctx.quadraticCurveTo(28, -34, 30, 18); ctx.lineTo(38, 26); ctx.lineTo(-38, 26); ctx.closePath(); pfill(color, 0.5, 0.05);
    ctx.beginPath(); ctx.arc(0, 32, 9, 0, 7); pfill(color, 0.3, 0.05);
    ctx.restore();
  }
  // a gauge dial (CPU/MEMORY), value 0..1, green
  function gauge(cx, cy, r, v, label, t, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    ctx.lineWidth = r * 0.28; ctx.lineCap = "round";
    ctx.strokeStyle = C.card2; ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI, 2 * Math.PI); ctx.stroke();
    const vv = v + 0.02 * Math.sin(Math.floor(t * 12) * 1.3);
    ctx.strokeStyle = C.green; ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI, Math.PI + Math.PI * vv); ctx.stroke();
    ctx.restore();
    txt(Math.round(vv * 100) + "%", cx, cy - 6, F.title(40), C.ink, "center", a);
    txt(label, cx, cy + 36, F.ui(700, 24), C.ink2, "center", a);
  }
  const xmark = (cx, cy, s, k) => cross(cx, cy, s, k);
  // ---------- props for this reel: hour dial, labelled rack, test icons, sealed envelope, key ----------
  // an hour dial with `m` minutes filled in red
  function dial(cx, cy, r, m, t, a = 1, label = "MIN OFFLINE") {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, 700 + r, 1.4));
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); pfill(C.ink, 1.3); ctx.beginPath(); ctx.arc(0, 0, r * 0.93, 0, 7); pfill(C.card, 0.2);
    const e = -Math.PI / 2 + (m / 60) * Math.PI * 2;
    if (m > 0.2) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r * 0.9, -Math.PI / 2, e); ctx.closePath(); pfill(C.red, 0.3, 0.12); }
    for (let i = 0; i < 60; i++) { const an = (i / 60) * Math.PI * 2 - Math.PI / 2, l = i % 5 ? 0.86 : 0.8; ctx.strokeStyle = i <= m ? "rgba(255,255,255,0.75)" : C.ink2; ctx.lineWidth = i % 5 ? 4 : 8; ctx.beginPath(); ctx.moveTo(Math.cos(an) * r * l, Math.sin(an) * r * l); ctx.lineTo(Math.cos(an) * r * 0.9, Math.sin(an) * r * 0.9); ctx.stroke(); }
    ctx.save(); ctx.rotate(Math.floor(t * 12) / 12 * 2.2); rr(-4, -r * 0.88, 8, r * 0.88, 4); pfill(C.yellow, 0.4, 0.04); ctx.restore();
    ctx.save(); ctx.rotate(e + Math.PI / 2); rr(-8, -r * 0.8, 16, r * 0.8, 8); pfill(C.ink, 0.5, 0.04); ctx.restore();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.52, 0, 7); pfill(C.card, 0.8);
    txt(String(Math.round(m)), 0, r * 0.14, F.title(Math.round(r * 0.6)), C.red, "center"); txt(label, 0, r * 0.32, F.title(Math.round(r * 0.135)), C.ink, "center");
    ctx.restore();
  }
  // a server rack with its own label; hot = 1 means it's down
  function rack(cx, cy, w, h, label, t, a = 1, hot = 0, body = C.ink) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, 950 + cx, hot ? 5 : 1.4));
    rr(-w / 2, -h / 2, w, h, 16); pfill(hot ? "#5A2A22" : body === C.blue ? "#3E569C" : body, 1.1, 0.06);
    let p = Math.min(40, Math.round(w * 0.2)); while (p > 18 && measure(label, F.title(p)) > w - 30) p -= 1;
    txt(hot ? "OFFLINE" : label, 0, -h / 2 + 50, F.title(p), hot ? "#FFB3A3" : body === C.blue ? "#FFFFFF" : C.yellow, "center");
    ctx.translate(-cx, -cy); const n = Math.max(1, Math.floor((h - 74) / 62)); for (let i = 0; i < n; i++) server(cx, cy - h / 2 + 100 + i * 62, w - 36, t, i + Math.round(cx), 1, hot);
    ctx.restore();
  }
  // a payment message in an envelope; signed = wax seal
  function envelope(cx, cy, w, label, t, a = 1, signed = true) {
    if (a <= 0) return;
    const h = w * 0.62;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.translate(...boil(t, 720 + w, 2));
    rr(-w / 2, -h / 2, w, h, 8); pfill(signed ? C.card : "#E9DFD0", 0.9);
    ctx.lineWidth = 4; ctx.strokeStyle = C.creamDk; ctx.beginPath(); ctx.moveTo(-w / 2 + 4, -h / 2 + 4); ctx.lineTo(0, -h * 0.02); ctx.lineTo(w / 2 - 4, -h / 2 + 4); ctx.stroke();
    txt(label, 0, h * 0.38, F.title(Math.round(w * 0.17)), signed ? C.ink : C.red, "center");
    if (signed) { ctx.beginPath(); ctx.arc(0, -h * 0.1, w * 0.12, 0, 7); pfill(G, 0.5); check(0, -h * 0.1, w * 0.0026, "#FFFFFF", 1); }
    ctx.restore();
  }
  // a paper key
  function keyg(cx, cy, s, color, t, a = 1, rot = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(Math.min(a, 1.2), cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, 740 + s, 2)); ctx.rotate(rot); ctx.scale(s, s);
    ctx.beginPath(); ctx.roundRect(-30, -13, 135, 26, 6); ctx.rect(62, 8, 16, 30); ctx.rect(86, 8, 16, 38); ctx.moveTo(-16, 0); ctx.arc(-66, 0, 50, 0, 7); ctx.moveTo(-48, 0); ctx.arc(-66, 0, 18, 0, 7, true); pfill(color, 0.9);
    ctx.beginPath(); ctx.arc(-66, 0, 18, 0, 7); ctx.fillStyle = C.card; ctx.fill();
    ctx.restore();
  }
  // small icon for each of the six tests
  function glyph(i, cx, cy, s, t, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.scale(s, s);
    if (i === 0) { ctx.scale(1, 1); clock(0, 0, 42, t, 1, C.red, 4); }
    else if (i === 1) { arrow(-60, -16, 60, -16, t, 1, C.teal, true, 1.8); arrow(60, 22, -60, 22, t, 1, C.red, true, 1.8); }
    else if (i === 2) lens(-6, -6, 32, 1);
    else if (i === 3) { for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.ellipse(0, 28 - j * 26, 46, 15, 0, 0, 7); pfill(j % 2 ? C.lilac : C.blue, 0.4); } }
    else if (i === 4) keyg(4, 0, 0.62, C.yellow, t, 1, -0.2);
    else bell(0, 0, 1, t, C.red, 1, 0.6);
    ctx.restore();
  }
  const smallX = (x, y, k) => { ctx.save(); ctx.translate(x, y); ctx.scale(0.42, 0.42); cross(0, 0, 66, k); ctx.restore(); };
  // ---------- props kept from earlier reels: slot reels, round record, wallet, bet / undo slips ----------
  const SYM = [["7", C.red], ["BAR", C.ink], ["★", C.amber], ["◆", C.blue], ["♣", C.green], ["7", C.red]];
  // three slot reels in a paper frame. spin = 1 rolling, 0 stopped on `res`; ice = 0..1 frozen tint
  function reels(cx, cy, w, t, a = 1, spin = 1, res = [0, 0, 0], ice = 0) {
    if (a <= 0) return;
    const h = w * 0.52, cw = w * 0.27;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy);
    rr(-w / 2, -h / 2, w, h, 20); pfill(C.red, 1);
    for (let r = 0; r < 3; r++) {
      const x = (r - 1) * w * 0.305;
      ctx.save(); rr(x - cw / 2, -h * 0.4, cw, h * 0.8, 12); ctx.fillStyle = C.card; ctx.fill(); ctx.clip();
      const pos = spin > 0 ? (Math.floor(t * 24) / 24 * (7 + r * 1.3)) % 6 : 0, ch = h * 0.62;
      for (let j = -2; j < 3; j++) {
        const f = spin > 0 ? pos % 1 : 0, id = spin > 0 ? (((Math.floor(pos) - j + r * 2) % 6) + 6) % 6 : (((res[r] - j) % 6) + 6) % 6;
        const [s, col] = SYM[id]; txt(s, x, (j + f) * ch + cw * 0.27, F.title(Math.round(s === "BAR" ? cw * 0.46 : cw * 0.78)), col, "center");
      }
      if (ice > 0) { ctx.fillStyle = `rgba(150,190,225,${0.5 * ice})`; ctx.fillRect(x - cw / 2, -h / 2, cw, h); }
      ctx.restore();
    }
    ctx.fillStyle = "rgba(255,210,31,0.9)"; ctx.fillRect(-w / 2 + 8, -3, w - 16, 5);
    if (ice > 0) { ctx.strokeStyle = `rgba(255,255,255,${0.85 * ice})`; ctx.lineWidth = 4; [[-0.42, -0.4, -0.2, -0.1, -0.3, 0.2], [0.1, -0.42, 0.02, 0, 0.14, 0.38], [0.44, -0.2, 0.3, 0.05, 0.4, 0.4]].forEach((p) => { ctx.beginPath(); ctx.moveTo(p[0] * w, p[1] * h); ctx.lineTo(p[2] * w, p[3] * h); ctx.lineTo(p[4] * w, p[5] * h); ctx.stroke(); }); }
    ctx.restore();
  }
  // a bet or undo slip. state: "" | "ghost" (dashed, see-through)
  function slip(cx, cy, w, kind, id, t, a = 1, state = "", rot = 0) {
    if (a <= 0) return;
    const h = w * 0.56, col = kind === "UNDO" ? C.blue : C.yellow, gh = state === "ghost";
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, 900 + w, gh ? 4 : 1.5)); ctx.rotate(rot);
    if (gh) ctx.globalAlpha *= 0.72;
    rr(-w / 2, -h / 2, w, h, 12); pfill(gh ? "#EDE9FA" : col, gh ? 0.4 : 1);
    if (gh) { ctx.setLineDash([14, 10]); ctx.lineWidth = 5; ctx.strokeStyle = C.ink2; rr(-w / 2, -h / 2, w, h, 12); ctx.stroke(); ctx.setLineDash([]); }
    const ink = kind === "UNDO" && !gh ? "#FFFFFF" : C.ink;
    txt(kind, 0, -h * 0.02, F.title(Math.round(w * 0.27)), ink, "center"); txt(id, 0, h * 0.33, F.ui(700, Math.round(w * 0.14)), ink, "center");
    ctx.restore();
  }
  // the player's wallet: balance card; bad tints it red
  function wallet(cx, cy, w, val, t, a = 1, bad = 0, sub = "the player's balance") {
    if (a <= 0) return;
    const h = w * 0.68;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, 940, bad > 0.5 ? 5 : 1.5));
    rr(-w / 2, -h / 2, w, h, 22); pfill(C.teal, 1.1);
    rr(-w / 2 + 14, -h / 2 + h * 0.3, w - 28, h * 0.62, 14); pfill(bad > 0.5 ? "#FBE0D8" : C.card, 0.2, 0.05);
    txt("WALLET", 0, -h / 2 + h * 0.21, F.title(Math.round(w * 0.13)), "#FFFFFF", "center");
    txt(val, 0, h * 0.21, F.title(Math.round(w * 0.24)), bad > 0.5 ? C.red : C.ink, "center");
    txt(sub, 0, h * 0.355, F.ui(600, Math.max(19, Math.round(w * 0.062))), C.ink2, "center");
    ctx.restore();
  }
  // game server: tall rack box with blinking lights
  function gserver(cx, cy, w, h, t, a = 1, hot = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, 950, 1.4)); 
    rr(-w / 2, -h / 2, w, h, 18); pfill(C.ink, 1.1, 0.06);
    txt("GAME SERVER", 0, -h / 2 + 52, F.title(Math.min(40, w * 0.15)), C.yellow, "center");
    ctx.translate(-cx, -cy); const n = Math.max(1, Math.floor((h - 86) / 64)); for (let i = 0; i < n; i++) server(cx, cy - h / 2 + 104 + i * 64, w - 44, t, i, 1, hot);
    ctx.restore();
  }
  // round record: ticket with rows; ks = progress of each row (0 hidden .. 1)
  function record(cx, cy, w, t, rows, ks, a = 1, rot = 0, head = "ROUND #77", band = C.ink) {
    if (a <= 0) return;
    const rh = 92, h = 76 + rows.length * rh + 14;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, 960 + w, 1.2)); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, 14); pfill(C.card, 1.1); tape(0, -h / 2 - 2, 120, 0.04);
    ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, 68, [14, 14, 0, 0]); pfill(band, 0, 0.05); txt(head, 0, -h / 2 + 49, F.title(40), band === C.ink ? C.yellow : "#FFFFFF", "center");
    rows.forEach(([l, v, col], i) => {
      const y = -h / 2 + 76 + rh * (i + 0.5), k = clamp(ks[i]);
      ctx.fillStyle = C.creamDk; if (i) ctx.fillRect(-w / 2 + 24, y - rh / 2, w - 48, 3);
      txt(l, -w / 2 + 34, y + 14, F.ui(700, 36), C.ink2, "left");
      if (k > 0) { ctx.save(); ctx.translate(w / 2 - 34, y + 15); const s = lerp(1.6, 1, backOut(k)); ctx.scale(s, s); txt(v, 0, 0, F.title(44), col || C.ink, "right", k * 2); ctx.restore(); }
      else { ctx.setLineDash([8, 10]); ctx.lineWidth = 4; ctx.strokeStyle = C.creamDk; ctx.beginPath(); ctx.moveTo(w / 2 - 170, y + 10); ctx.lineTo(w / 2 - 34, y + 10); ctx.stroke(); ctx.setLineDash([]); }
    });
    ctx.restore();
  }
  // wifi signal glyph; off = 0..1 greys it and adds a cross
  function wifi(cx, cy, s, t, off = 0, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.scale(s, s); ctx.lineCap = "round"; ctx.lineWidth = 15;
    const lit = off > 0.5 ? 0 : 1 + Math.floor(t * 4) % 3;
    [26, 54, 82].forEach((r, i) => { ctx.beginPath(); ctx.arc(0, 40, r, Math.PI * 1.25, Math.PI * 1.75); ctx.strokeStyle = i < lit ? C.green : C.ink3; ctx.stroke(); });
    ctx.beginPath(); ctx.arc(0, 40, 11, 0, 7); ctx.fillStyle = off > 0.5 ? C.ink3 : C.green; ctx.fill();
    ctx.restore(); cross(cx, cy, 56 * s, off);
  }
  // a playing card
  function pcardFace(cx, cy, w, r, s, t, a = 1, rot = 0, back = false) {
    if (a <= 0) return;
    const h = w * 1.4, red = s === "♥" || s === "♦";
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, 970 + cx, 1.3)); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, 14); pfill(back ? C.blue : "#FFFFFF", 1);
    if (back) { ctx.lineWidth = 5; ctx.strokeStyle = "rgba(255,255,255,0.7)"; rr(-w / 2 + 12, -h / 2 + 12, w - 24, h - 24, 8); ctx.stroke(); }
    else { txt(r, 0, 2, F.title(Math.round(w * 0.56)), red ? C.red : C.ink, "center"); txt(s, 0, h * 0.34, F.ui(700, Math.round(w * 0.4)), red ? C.red : C.ink, "center"); }
    ctx.restore();
  }
  function lens(cx, cy, r, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.save(); ctx.rotate(0.75); rr(r, -15, r * 1.2, 30, 12); pfill(C.ink2, 0.8); ctx.restore();
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = "rgba(255,255,255,0.22)"; ctx.fill(); ctx.lineWidth = 16; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
  }
  // slot phone: used in the hook, the show, the verdict
  function slotPhone(cx, cy, w, h, t, a, spin, ice, res, band, rot = 0) {
    phone(cx, cy, w, h, rot, a, (ww, hh) => {
      ctx.fillStyle = C.ink2; ctx.fillRect(-ww / 2, -hh / 2, ww, hh);
      txt("SLOT", 0, -hh * 0.3, F.title(Math.round(ww * 0.2)), C.yellow, "center");
      reels(0, -hh * 0.03, ww * 0.92, t, 1, spin, res, ice);
      ctx.save(); rr(-ww * 0.4, hh * 0.24, ww * 0.8, hh * 0.14, 20); pfill(ice > 0.5 ? C.ink3 : C.green, 0.4, 0.05); ctx.restore();
      if (ice > 0.5) loopArrow(-ww * 0.26, hh * 0.31, ww * 0.055, t, "#FFFFFF", 1, 5);
      txt(band, ice > 0.5 ? ww * 0.06 : 0, hh * 0.33, F.title(Math.round(ww * 0.11)), "#FFFFFF", "center");
    });
  }
  const mv = (k, x0, y0, x1, y1, arc = 0) => [lerp(x0, x1, inOut(k)), lerp(y0, y1, inOut(k)) - Math.sin(clamp(k) * Math.PI) * arc];
  const tk = (t, at, d = 0.3) => seg(t, at - 0.08, at - 0.08 + d);
  const G = C.green;

  // ---------- props for this reel: login phone, account rows, step glyphs, scrambled password ----------
  const BLU = "#4B68B8";
  // a phone showing the site's login form; err 0..1 = login refused
  function loginPhone(cx, cy, w, h, t, a, err, rot = 0) {
    phone(cx, cy, w, h, rot, a, (ww, hh) => {
      ctx.fillStyle = err > 0.4 ? "#FBE0D8" : C.card; ctx.fillRect(-ww / 2, -hh / 2, ww, hh);
      txt("LOG IN", 0, -hh * 0.3, F.title(Math.round(ww * 0.2)), C.ink, "center");
      const bw = ww * 0.8, bh = hh * 0.115;
      [["player77", -hh * 0.17], ["•".repeat(3 + Math.floor(t * 8) % 6), 0]].forEach(([s, y], i) => { rr(-bw / 2, y - bh / 2, bw, bh, 12); pfill("#FFFFFF", 0.3, 0.04); ctx.lineWidth = 4; ctx.strokeStyle = err > 0.4 && i ? C.red : C.creamDk; rr(-bw / 2, y - bh / 2, bw, bh, 12); ctx.stroke(); txt(s, -bw / 2 + 18, y + ww * 0.035, F.ui(700, Math.round(ww * 0.1)), C.ink, "left"); });
      rr(-bw / 2, hh * 0.115, bw, bh * 1.15, 40); pfill(err > 0.4 ? C.ink3 : G, 0.5); txt("LOG IN", 0, hh * 0.115 + bh * 0.8, F.title(Math.round(ww * 0.12)), "#FFFFFF", "center");
      if (err > 0) { const s = lerp(1.5, 1, backOut(err)); ctx.save(); ctx.globalAlpha *= clamp(err * 2); ctx.translate(0, hh * 0.36); ctx.scale(s, s); ctx.rotate(Math.sin(Math.floor(t * 12) * 1.1) * 0.015); rr(-ww * 0.44, -hh * 0.06, ww * 0.88, hh * 0.12, 8); pfill(C.red, 0.7); let p = Math.round(ww * 0.125); txt("LOGIN FAILED", 0, p * 0.38, F.title(p), "#FFFFFF", "center"); ctx.restore(); }
      else loopArrow(0, hh * 0.36, ww * 0.07, t, C.amber, 1, 5);
    });
  }
  // glyph for each of the four break points: map, copy, login, platform
  function g4(i, cx, cy, s, t, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.scale(s, s);
    if (i === 0) { [-24, 0, 24].forEach((y, j) => { rr(-58, y - 9, 34, 18, 4); pfill(C.ink2, 0.2); rr(24, [0, -24, 24][j] - 9, 34, 18, 4); pfill(C.blue, 0.2); ctx.strokeStyle = C.red; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-20, y); ctx.lineTo(20, [0, -24, 24][j]); ctx.stroke(); }); }
    else if (i === 1) { rr(-46, -34, 52, 66, 6); pfill(C.creamDk, 0.5); const o = 4 * Math.sin(t * 5); rr(-8 + o, -28, 52, 66, 6); pfill("#DDE5FA", 0.7); [0, 1, 2].forEach((j) => { ctx.fillStyle = C.blue; ctx.fillRect(2 + o, -12 + j * 14, 32, 6); }); }
    else if (i === 2) keyg(4, 0, 0.62, C.yellow, t, 1, -0.2);
    else { rr(-50, -40, 100, 80, 10); pfill(C.ink, 0.6); server(0, -16, 84, t, 1); ctx.save(); ctx.translate(0, 34); ctx.translate(0, -12); ctx.scale(0.9, 0.9); server(0, 0, 92, t, 4); ctx.restore(); }
    ctx.restore();
  }
  const STEP4 = ["THE MAP", "THE COPY", "THE LOGIN", "THE PLATFORM"];
  const big = (s, x, y, px, bg, col, rot, k) => strip(s, x, y, px, col || "#FFFFFF", bg, rot, k, F.title(px));

  // ---------- scenes (one per voice line, drawn for the full stage y 350-1400) ----------
  const scenes = [
    // 0: hook — balances slide from the old platform to the new one, all matched; the login phone refuses
    (t, S) => {
      const er = tk(t, Q.in0 - 0.1, 0.25), mk = tk(t, Q.moved0, 0.25);
      rack(220, 500, 300, 250, "OLD PLATFORM", t, 1); rack(820, 500, 300, 250, "NEW PLATFORM", t, 1, 0, C.blue);
      arrow(385, 500, 655, 500, t, 1, G, false);
      ["€20", "€135", "€8"].forEach((s, i) => { const ph = (t * 0.7 + i / 3) % 1; coin(lerp(400, 640, ph), 500 - Math.sin(ph * Math.PI) * 46, 46, s, C.yellow, C.ink, clamp(Math.sin(ph * Math.PI) * 4)); });
      loginPhone(330, 1010, 410, 700, t, 1, er, -0.03);
      panel(760, 850, 390, 360, "BALANCES", 0.012, 1, C.ink);
      ["€20", "€135", "€8"].forEach((s, i) => { const y = 800 + i * 66; txt(s, 610, y, F.title(54), C.ink, "left"); check(890, y - 20, 0.75, G, i < 2 ? 1 : mk); });
      stamp("ALL MOVED", 760, 988, G, mk, -0.04, 46);
      const nb = pop(t, Q.nobody0 - 0.08, 0.3); seal(760, 1215, 155, "0", "LOGGED IN", t, nb, 180); if (nb <= 0) clock(760, 1215, 100, t, 1, C.ink, 6);
      exampleTag(760, 1385, 1);
    },
    // 1: promise — old to new through four break points; a dashed slot for the thing to build
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), br = tk(t, Q.breaks1, 0.3), bd = Math.max(0, pop(t, Q.build1 - 0.12, 0.35));
      rack(215, 490, 290, 230, "OLD PLATFORM", t, a); rack(825, 490, 290, 230, "NEW PLATFORM", t, a, 0, C.blue); arrow(375, 490, 665, 490, t, a, C.ink2, true, 1.4);
      STEP4.forEach((s, i) => { const x = 295 + (i % 2) * 450, y = 745 + Math.floor(i / 2) * 235, k = pop(t, Q.four1 - 0.25 + i * 0.14, 0.3);
        ctx.save(); ctx.translate(...boil(t, 30 + i, br > 0.4 ? 5 : 2)); pcard(x, y, 420, 210, (rnd(i) - 0.5) * 0.04, br > 0.4 ? "#FBE0D8" : C.card, 16, k); stepBadge(i + 1, x - 160, y - 58, true, k); g4(i, x + 30, y - 34, 1.05, t, k); txt(s, x, y + 78, F.title(60), br > 0.4 ? C.red : C.ink, "center", k); smallX(x + 160, y - 55, tk(t, Q.breaks1 + i * 0.07, 0.2)); ctx.restore(); });
      if (bd > 0) { ctx.save(); ctx.globalAlpha = clamp(bd); arrive(bd, 520, 1255); rr(100, 1150, 840, 210, 20); pfill("#DDEBDD", 1); ctx.setLineDash([22, 14]); ctx.lineDashOffset = -Math.floor(t * 12) * 4; ctx.lineWidth = 8; ctx.strokeStyle = G; rr(118, 1168, 804, 174, 14); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
        txt("BUILD THIS FIRST", 170, 1285, F.title(82), G, "left", bd); seal(815, 1255, 88, "?", "", t, bd, 130); }
      else { big("OLD → NEW", 520, 1255, 110, C.ink, "#FFFFFF", -0.012, a); }
    },
    // 2: the map — fields line up, then status 3 changes meaning and a blocked player can deposit
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), nw = Math.max(0, pop(t, S.t0 + 0.35, 0.35)), cd = t > Q.say2 - 0.1, ex = tk(t, Q.excl2 - 0.3, 0.3), ac = tk(t, Q.act2, 0.3), dp = tk(t, Q.dep2, 0.3);
      panel(290, 645, 390, 540, cd ? "OLD: STATUS CODES" : "OLD PLATFORM", -0.008, a, C.ink); panel(760, 645, 390, 540, cd ? "NEW: STATUS CODES" : "NEW PLATFORM", 0.008, nw, BLU);
      const A = ["NAME", "BALANCE", "LIMITS", "STATUS"], cur = Math.floor(t * 4) % 4;
      const O = [["1", "ACTIVE"], ["2", "CLOSED"], ["3", "EXCLUDED"]], N = [["1", "NEW"], ["2", "CLOSED"], ["3", "ACTIVE"]];
      if (!cd) A.forEach((s, i) => { const y = 505 + i * 115, k = tk(t, Q.field2 - 0.15 + i * 0.1, 0.25), m = tk(t, Q.match2 - 0.5 + i * 0.13, 0.25); if (i === cur) { ctx.save(); ctx.globalAlpha = 0.7 * clamp(a); ctx.fillStyle = "#FFE9A8"; ctx.fillRect(115, y - 58, 350, 84); ctx.restore(); }
        txt(s, 130, y, F.title(56), C.ink, "left", a); txt(m > 0.2 ? s : "?", 600, y, F.title(56), m > 0.2 ? BLU : C.red, "left", nw); arrow(400, y - 20, 575, y - 20, t + i * 0.2, k * nw, m > 0.2 ? G : C.ink2, true, 1.8); });
      else O.forEach((r, i) => { const y = 545 + i * 145, hot = i === 2 ? 1 : 0.55, h3 = tk(t, Q.three2, 0.25), n3 = tk(t, Q.new2, 0.25);
        if (i === 2) { if (h3 > 0) { rr(108, y - 72, 364, 112, 12); pfill("#FFE9A8", 0.4); } if (n3 > 0) { rr(578, y - 72, 364, 112, 12); pfill(ac > 0.3 ? "#FBD0C4" : "#FFE9A8", 0.4); } }
        tile(r[0], 160, y - 16, 78, -0.03, a); txt(i === 2 && ex <= 0 ? "" : r[1], 215, y + 6, F.title(i === 2 ? 60 : 50), i === 2 ? C.ink : C.ink3, "left", a * (i === 2 ? ex : 1));
        tile(N[i][0], 630, y - 16, 78, 0.03, nw); txt(N[i][1], 690, y + 6, F.title(i === 2 ? 68 : 50), i === 2 ? C.red : C.ink3, "left", nw * (i === 2 ? ac : 1)); if (i === 2) arrow(480, y - 16, 572, y - 16, t, n3, C.red, true, 2); });
      // the player card
      const pc = Math.max(0, pop(t, S.t0 + 0.2, 0.35));
      pcard(520, 1130, 850, 330, -0.004, dp > 0.4 ? "#FBE0D8" : C.card, 20, pc); ctx.beginPath(); ctx.arc(190, 1070, 48, 0, 7); ctx.save(); ctx.globalAlpha = clamp(pc); pfill(C.ink3, 0.4); ctx.restore();
      txt("PLAYER 77", 260, 1090, F.title(64), C.ink, "left", pc); txt("status " + (cd ? "3" : "…"), 700, 1088, F.ui(700, 42), C.ink2, "left", pc);
      const st = ac > 0.3 ? "ACTIVE" : ex > 0.3 ? "BLOCKED" : "CHECKING"; big(st, 300, 1210, 72, ac > 0.3 ? C.red : ex > 0.3 ? C.ink : C.ink3, "#FFFFFF", -0.01, pc);
      ctx.save(); ctx.globalAlpha = clamp(pc); const bs = 1 + 0.03 * Math.sin(Math.floor(t * 12) * 0.8) * ac; ctx.translate(720, 1210); ctx.scale(bs, bs); rr(-165, -54, 330, 108, 54); pfill(ac > 0.3 ? G : C.creamDk, 0.8); txt("DEPOSIT", 0, 20, F.title(58), "#FFFFFF", "center"); ctx.restore();
      stamp("SHOULD BE BLOCKED", 520, 1335, C.red, dp, -0.03, 74); if (dp <= 0) exampleTag(520, 1340, a);
    },
    // 3: the copy — bets keep landing on the old side while the copy runs; the change feed catches it up
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), pr = clamp((t - S.t0 - 0.3) / (Q.ends3 - S.t0 - 0.3)), od = tk(t, Q.date3, 0.3), fo = tk(t, Q.follow3, 0.35), en = pr >= 1;
      const n = Math.floor(clamp((t - Q.keep3) / (Q.ends3 - Q.keep3)) * 5) * 3, oldV = 100 - n;
      wallet(260, 590, 390, "€" + oldV, t, a, 0, "old platform"); wallet(790, 590, 390, en ? "€" + (fo > 0.6 ? oldV : 100) : "…", t, a, od > 0.4 && fo < 0.6 ? 1 : 0, "new platform");
      if (od > 0 && fo < 0.6) { ctx.save(); ctx.globalAlpha = clamp(od * 2); ctx.beginPath(); ctx.arc(525, 600, 58, 0, 7); pfill(C.red, 0.8); txt("≠", 525, 628, F.ui(700, 84), "#FFFFFF", "center"); ctx.restore(); } else if (fo >= 0.6) check(525, 600, 1.5, G, 1); else arrow(470, 600, 585, 600, t, a, C.ink2, true, 2);
      panel(520, 885, 850, 210, en ? "COPY FINISHED" : "COPYING…", 0.004, a, en ? G : C.ink); rr(140, 895, 760, 64, 32); ctx.save(); ctx.globalAlpha = clamp(a); pfill(C.card2, 0.2); if (pr > 0.03) { rr(140, 895, Math.max(64, 760 * pr), 64, 32); pfill(en ? G : C.amber, 0.5); } txt(Math.round(pr * 100) + "%", 520, 945, F.title(50), C.ink, "center"); ctx.restore();
      // bets landing
      if (t < Q.every3 - 0.1) { for (let i = 0; i < 5; i++) { const at = Q.keep3 - 0.1 + i * (Q.ends3 - Q.keep3) / 5, k = Math.max(0, pop(t, at, 0.3)); slip(160 + i * 176, 1125 + (i % 2) * 30, 190, "BET", "€3", t, k, "", (rnd(i) - 0.5) * 0.12); } const id = clamp((Q.keep3 - 0.1 - t) / 0.15) * clamp(a); if (id > 0) { pcard(520, 1120, 850, 170, 0.004, C.card, 20, id); for (let i = 0; i < 4; i++) { const ph = (t * 0.35 + i / 4) % 1; chip(["spin", "bet", "deposit", "bet"][i], lerp(150, 890, ph), 1120, id * clamp(Math.sin(ph * Math.PI) * 5), i % 2 ? C.yellow : C.card2, C.ink, 0, 46); } big("THE SITE STAYS OPEN", 520, 1310, 84, C.teal, "#FFFFFF", -0.012, id); }
        big(od > 0.3 ? "ALREADY OUT OF DATE" : "STILL BETTING", 520, 1310, od > 0.3 ? 96 : 84, od > 0.3 ? C.red : C.ink, "#FFFFFF", -0.014, Math.max(0, od > 0 ? pop(t, Q.date3 - 0.05, 0.3) : pop(t, Q.keep3 + 0.2, 0.3))); }
      else { const k = pop(t, Q.every3 - 0.1, 0.35); panel(520, 1150, 850, 230, "CHANGE FEED", -0.005, k, C.teal); for (let i = 0; i < 4; i++) { const ph = (t * 0.45 + i / 4) % 1; chip("BET −€3", lerp(180, 860, ph), 1175, k * clamp(Math.sin(ph * Math.PI) * 5), i % 2 ? C.yellow : "#DDEBDD", C.ink, (rnd(i) - 0.5) * 0.06, 38); }
        arrow(140, 1235, 900, 1235, t, k, C.teal, false); big("EVERY CHANGE FOLLOWS", 520, 1335, 80, G, "#FFFFFF", -0.012, pop(t, Q.follow3 - 0.1, 0.3)); }
      exampleTag(900, 760, a);
    },
    // 4: the login — a stored password is a scramble; a new platform that scrambles differently can't match it
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), ps = Math.max(0, pop(t, Q.pass4 - 0.2, 0.35)), sc = tk(t, Q.scr4 - 0.15, 0.6), nk = Math.max(0, pop(t, Q.if4 - 0.1, 0.35)), no = tk(t, Q.cant4, 0.3), rs = tk(t, Q.every4, 0.3);
      loginPhone(265, 800, 370, 760, t, a, no, -0.02);
      const X = "abcdefghjkmnpqrstuvwxyz0123456789#$%", scr = (seed, k) => Array.from({ length: 8 }, (_, i) => (i / 8 < k ? X[Math.floor(rnd(seed + i) * X.length)] : X[Math.floor(rnd(seed + i + Math.floor(t * 14)) * X.length)])).join("");
      panel(720, 540, 460, 300, "OLD PLATFORM STORES", 0.01, ps > 0 ? ps : a, C.ink); txt(sc > 0 ? scr(3, sc) : "••••••••", 720, 575, F.title(78), sc > 0 ? C.ink : C.ink3, "center", a); txt(sc > 0.5 ? "a scramble, not the password" : "your password?", 720, 640, F.ui(600, 30), C.ink2, "center", a);
      if (nk > 0) { panel(720, 920, 460, 300, "NEW PLATFORM MAKES", -0.01, nk, BLU); txt(scr(41, tk(t, Q.if4, 0.7)), 720, 955, F.title(78), no > 0.4 ? C.red : C.ink, "center", nk); txt("same password, other scramble", 720, 1020, F.ui(600, 28), C.ink2, "center", nk);
        if (no > 0) { ctx.save(); ctx.globalAlpha = clamp(no * 2); const s = lerp(1.6, 1, backOut(no)); ctx.translate(720, 730); ctx.scale(s, s); ctx.beginPath(); ctx.arc(0, 0, 58, 0, 7); pfill(C.red, 0.8); txt("≠", 0, 28, F.ui(700, 84), "#FFFFFF", "center"); ctx.restore(); } }
      else { keyg(720 + Math.sin(t * 2) * 12, 900, 1.7, C.yellow, t, a, Math.sin(t * 2.4) * 0.12); }
      if (rs > 0) { for (let i = 0; i < 5; i++) { const k = pop(t, Q.every4 - 0.1 + i * 0.07, 0.28); envelope(160 + i * 178, 1318 + (i % 2) * 14, 172, "RESET", t + i, k, false); } }
      else { panel(520, 1270, 850, 150, "", 0, a, C.ink, "#FFF7D6"); txt("the site never keeps the real password", 520, 1286, F.ui(700, 40), C.ink, "center", a); }
      big("EVERYONE RESETS", 520, 1212, 86, C.red, "#FFFFFF", -0.016, pop(t, Q.every4 - 0.05, 0.3)); exampleTag(900, 1090, a * (1 - rs));
    },
    // 5: the platform — TSB 2018: the data landed, the platform failed, the fine
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), y8 = Math.max(0, pop(t, Q.y5 - 0.15, 0.35)), ok = tk(t, Q.ok5, 0.3), fl = tk(t, Q.fail5, 0.3), fn = Math.max(0, pop(t, Q.reg5 - 0.1, 0.35)), am = Math.max(0, pop(t, Q.fine5 - 0.1, 0.4));
      const pre = clamp(1 - y8);
      if (pre > 0) { rack(520, 620, 520, 420, "NEW PLATFORM", t, a * pre, 0, C.blue); }
      if (y8 > 0) {
        panel(520, 655, 860, 540, "TSB · A BRITISH BANK", -0.004, y8, C.ink); seal(172, 430, 74, "2018", "", t, y8, 58);
        // data row
        for (let j = 0; j < 3; j++) { ctx.save(); ctx.globalAlpha = clamp(y8); ctx.beginPath(); ctx.ellipse(210, 610 - j * 40 + 10, 78, 26, 0, 0, 7); pfill(j % 2 ? C.lilac : C.blue, 0.5); ctx.restore(); }
        txt("THE DATA", 330, 600, F.title(66), C.ink, "left", y8); big("MOVED", 800, 578, 60, G, "#FFFFFF", -0.02, Math.max(0, pop(t, Q.ok5 - 0.1, 0.3))); check(655, 578, 1, G, ok); if (ok <= 0) arrow(610, 580, 880, 580, t, y8, G, true, 1.6);
        ctx.fillStyle = C.creamDk; ctx.fillRect(130, 690, 780, 4);
        svc(210, 800, 170, 150, "NEW", "platform", fl > 0.3 ? "hot" : "on", t, y8, 71); txt("THE PLATFORM", 330, 820, F.title(66), C.ink, "left", y8); const ff = Math.max(0, pop(t, Q.fail5 - 0.1, 0.3)); big("FAILED", 805, 798, 60, C.red, "#FFFFFF", 0.02, ff); if (ff <= 0) loopArrow(790, 798, 36, t, C.amber, y8, 4);
      }
      if (fn > 0) { panel(520, 1140, 860, 360, "FINED BY TWO REGULATORS (FCA + PRA)", 0.006, fn, C.red); title("£48.65M", 520, 1265, 215, C.yellow, "center", am, 780); if (am <= 0) loopArrow(520, 1160, 60, t, C.ink2, fn, 4); }
      else { panel(520, 1130, 860, 340, y8 > 0.5 ? "TSB'S SERVICES" : "WHAT RUNS ON IT", 0.006, a, C.ink); ["BRANCHES", "PHONE", "ONLINE", "MOBILE"].forEach((sv, i) => { const x = 310 + (i % 2) * 420, y = 1080 + Math.floor(i / 2) * 118, d = tk(t, Q.fail5 + i * 0.1, 0.25), on = Math.floor(t * 4) % 4 === i; rr(x - 195, y - 48, 390, 98, 14); ctx.save(); ctx.globalAlpha = clamp(a); pfill(d > 0.3 ? "#FBD0C4" : on ? "#CFE6D6" : C.card2, 0.4); ctx.restore(); txt(sv, x - 170, y + 20, F.title(54), d > 0.3 ? C.red : C.ink, "left", a); if (d > 0) smallX(x + 145, y, d); else check(x + 145, y, 0.65, G, tk(t, S.t0 + 0.3 + i * 0.12, 0.25)); }); }
      SRC("FCA · Bank of England, Dec 2022", 520, 1365, y8);
    },
    // 6: the turn — switch back? new bets live only on the new platform; going back loses them
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.4), bk = Math.max(0, pop(t, Q.back6 - 0.15, 0.35)), tr = tk(t, Q.trap6, 0.3), sn = tk(t, Q.seen6, 0.3), go = clamp((t - Q.go6) / Math.max(0.5, Q.van6 + 0.1 - Q.go6)), vn = tk(t, Q.van6, 0.5);
      rack(230, 700, 320, 520, "OLD PLATFORM", t, a); rack(810, 700, 320, 520, "NEW PLATFORM", t, a, 0, C.blue);
      arrow(640, 560, 400, 560, t, bk, vn > 0.3 ? C.red : C.ink2, true, 1.8); big("GO BACK?", 520, 470, 52, C.ink, "#FFFFFF", -0.02, bk); if (bk <= 0) loopArrow(520, 600, 56, t, C.amber, a, 4);
      const tq = Math.max(0, pop(t, Q.trap6 - 0.1, 0.3)); big("TRAP", 520, 690, 88, C.red, "#FFFFFF", -0.08, tq);
      // bets that exist only on the new platform
      for (let i = 0; i < 4; i++) { const k = Math.max(0, pop(t, Q.bet6 - 0.35 + i * 0.16, 0.3)); if (k <= 0) continue; const x0 = 645 + (i % 2) * 212, y0 = 1080 + Math.floor(i / 2) * 135, x = lerp(x0, x0 - 330, inOut(go)); slip(x, y0, 205, "BET", "#" + (901 + i), t, k * (1 - vn), go > 0.45 ? "ghost" : "", (rnd(i) - 0.5) * 0.1); }
      const o6 = Math.max(0, pop(t, Q.old6 - 0.1, 0.35)); if (o6 > 0) { pcard(275, 1130, 380, 250, -0.012, C.card, 18, o6 * (1 - vn)); txt("NEW BETS SEEN", 275, 1070, F.ui(700, 36), C.ink2, "center", o6 * (1 - vn)); txt(sn > 0.3 ? "0" : "?", 275, 1220, F.title(150), C.red, "center", o6 * (1 - vn)); }
      if (t < Q.bet6 - 0.3) { panel(520, 1130, 820, 250, tr > 0.3 ? "THE NEW PLATFORM IS LIVE" : "PLAN B", 0.006, a, C.ink); txt(tr > 0.3 ? "PLAYERS ARE ON IT" : "JUST SWITCH BACK", 520, 1185, F.title(96), tr > 0.3 ? C.red : C.ink, "center", a); }
      if (vn > 0) { big("BETS GONE", 520, 1140, 190, C.red, "#FFFFFF", -0.03, pop(t, Q.van6 - 0.05, 0.35)); spark(200, 1290, 40, t, C.yellow, vn); spark(850, 1010, 46, t, C.yellow, vn); }
      exampleTag(520, 1370, a);
    },
    // 7: the fix — parallel run: same traffic to both, old in charge, compare every balance
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), b = Math.max(0, pop(t, Q.both7 - 0.15, 0.35)), cg = Math.max(0, pop(t, Q.chg7 - 0.15, 0.3)), tf = tk(t, Q.new7, 0.35), cm = Math.max(0, pop(t, Q.cmp7 - 0.2, 0.35)), of = tk(t, Q.off7, 0.3), dn = Math.max(0, pop(t, Q.dont7 - 0.1, 0.3));
      pcard(520, 425, 420, 110, 0, C.yellow, 20, a); txt("PLAYER TRAFFIC", 520, 445, F.title(54), C.ink, "center", a);
      arrow(400, 490, 280, 580, t, a, G, true, 1.8); arrow(640, 490, 765, 580, t + 0.3, Math.max(tf, 0), C.blue, true, 1.8);
      rack(250, 720, 330, 250, "OLD PLATFORM", t, a); rack(790, 720, 330, 250, "NEW PLATFORM", t, Math.max(b, 0), 0, C.blue);
      big("IN CHARGE", 250, 860, 56, G, "#FFFFFF", -0.02, cg); big("WATCHING", 790, 860, 56, BLU, "#FFFFFF", 0.02, Math.max(0, pop(t, Q.traf7 - 0.3, 0.3)));
      if (tf > 0) strip("same traffic, copied", 545, 555, 32, C.ink, C.card, 0, tf, F.ui(700, 32));
      if (cm > 0) {
        panel(520, 1110, 860, 390, "COMPARE EVERY BALANCE", 0.004, cm, C.teal);
        [["A", "€20", "€20"], ["B", "€135", "€135"], ["C", "€8", "€11"]].forEach(([p, x, y2], i) => { const y = 1040 + i * 98, k = tk(t, Q.cmp7 + 0.15 + i * 0.15, 0.25), bad = i === 2 && of > 0.3; if (bad) { rr(110, y - 58, 820, 84, 10); pfill("#FBD0C4", 0.3); }
          txt("player " + p, 135, y, F.ui(700, 40), C.ink2, "left", k); txt(x, 560, y, F.title(60), bad ? C.red : C.ink, "right", k); txt(i === 2 && of <= 0 ? "…" : y2, 870, y, F.title(60), bad ? C.red : C.ink, "right", k); if (i < 2) check(645, y - 20, 0.75, G, k); else if (bad) { ctx.beginPath(); ctx.arc(645, y - 20, 36, 0, 7); pfill(C.red, 0.5); txt("≠", 645, y - 2, F.ui(700, 52), "#FFFFFF", "center"); } else loopArrow(645, y - 20, 24, t, C.amber, k, 5); });
      } else { const k = Math.max(0, pop(t, S.t0 + 0.25, 0.35)); pcard(520, 1120, 860, 340, 0.004, C.card, 20, k); [[1060, k], [1190, tf]].forEach(([y, al], j) => { for (let i = 0; i < 4; i++) { const ph = (t * 0.3 + i / 4) % 1; chip(REQS[i], lerp(290, 890, ph), y, al * clamp(Math.sin(ph * Math.PI) * 5), i % 2 ? C.yellow : C.card2, C.ink, 0, 42); } big(j ? "NEW" : "OLD", 165, y, 50, j ? BLU : C.ink, "#FFFFFF", 0, al); }); }
      big("DON'T SWITCH YET", 520, 1348, 92, C.red, "#FFFFFF", -0.014, dn); exampleTag(890, 940, cm);
    },
    // 8: slices — 1, 10, 100 of a hundred players; every new bet is copied back so the way home stays open
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), o1 = tk(t, Q.one8, 0.3), o10 = tk(t, Q.ten8, 0.4), oA = clamp((t - Q.all8 + 0.05) / 0.6), cb = Math.max(0, pop(t, Q.copy8 - 0.1, 0.35)), op = Math.max(0, pop(t, Q.home8 - 0.1, 0.35));
      pcard(330, 660, 540, 560, -0.004, C.card, 18, a); const lit = o1 > 0 ? (o10 > 0 ? Math.round(1 + 9 * o10 + 90 * oA) : 1) : 0;
      for (let i = 0; i < 100; i++) { const x = 103 + (i % 10) * 50.5, y = 420 + Math.floor(i / 10) * 53, on = i < lit, w = on ? 1 : 0; const k = tk(t, S.t0 + 0.05 + (i % 10) * 0.02 + Math.floor(i / 10) * 0.02, 0.2) * clamp(a); if (k <= 0) continue; ctx.save(); ctx.globalAlpha = k; const tw = !on && (Math.floor(t * 8) + i * 7) % 23 === 0 ? 1 : 0; rr(x - 19, y - 19 + 0, 40, 42, 8); ctx.fillStyle = on ? C.blue : tw ? C.amber : C.ink2; ctx.fill(); ctx.restore(); }
      const pct = lit + "%"; const pk = t < Q.one8 ? 1 : 0.9 + 0.1 * backOut(seg(t, oA > 0.05 ? Q.all8 : o10 > 0 ? Q.ten8 : Q.one8, (oA > 0.05 ? Q.all8 : o10 > 0 ? Q.ten8 : Q.one8) + 0.25), 4);
      ctx.save(); ctx.translate(785, 620); ctx.scale(pk, pk); title(pct, 0, 60, 200, C.yellow, "center", a, 290); ctx.restore(); big("ON THE NEW ONE", 785, 822, 42, BLU, "#FFFFFF", -0.015, a); txt("of players", 785, 755, F.ui(700, 38), C.ink2, "center", a); exampleTag(785, 895, a);
      rack(225, 1130, 290, 270, "OLD PLATFORM", t, a); rack(815, 1130, 290, 270, "NEW PLATFORM", t, a, 0, C.blue);
      arrow(385, 1060, 655, 1060, t, a, C.ink2, true, 1.6);
      if (cb > 0) { arrow(655, 1190, 385, 1190, t, cb, G, false); for (let i = 0; i < 2; i++) { const ph = (t * 0.7 + i / 2) % 1; slip(lerp(640, 400, ph), 1190, 110, "BET", "#90" + (i + 1), t, cb * clamp(Math.sin(ph * Math.PI) * 4)); } }
      big("WAY HOME: OPEN", 520, 1340, 100, G, "#FFFFFF", -0.012, op);
      if (op <= 0) big(cb > 0 ? "EVERY NEW BET, COPIED BACK" : "SMALL STEPS", 520, 1340, 66, C.ink, "#FFFFFF", 0.006, cb > 0 ? cb : a);
    },
    // 9: verdict — balances were the easy part, a way back is the hard one
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.4), ez = tk(t, Q.easy9, 0.3), hd = Math.max(0, pop(t, Q.hard9 - 0.15, 0.4)), bk = tk(t, Q.back9, 0.3);
      pcard(520, 510, 860, 270, -0.006, C.card, 20, a); ["€20", "€135", "€8"].forEach((s, i) => coin(190 + i * 125 + 0, 510 + Math.sin(t * 4 + i) * 8, 62, s, C.yellow, C.ink, a)); txt("BALANCES", 545, 475, F.title(76), C.ink, "left", a); txt("copied, matched", 545, 530, F.ui(700, 38), C.ink2, "left", a); stamp("EASY", 800, 595, G, ez, -0.06, 60);
      { const b2 = Math.max(0, pop(t, S.t0 + 0.2, 0.35)), hk = tk(t, Q.hard9, 0.3);
        panel(520, 980, 860, 580, "THE WAY BACK", 0.004, b2, C.red);
        rack(235, 960, 250, 330, "OLD", t, b2); rack(805, 960, 250, 330, "NEW", t, b2, 0, C.blue);
        arrow(375, 870, 665, 870, t, b2, C.ink2, true, 1.6);
        if (hk > 0) { arrow(665, 1010, 375, 1010, t, hk, G, false); for (let i = 0; i < 2; i++) { const ph = (t * 0.7 + i / 2) % 1; slip(lerp(650, 390, ph), 1010, 120, "BET", "#90" + (i + 1), t, hk * clamp(Math.sin(ph * Math.PI) * 4)); } big("HARD", 520, 1185, 100, C.ink, C.yellow, -0.02, hd); }
        else { const q = 1 + 0.08 * Math.sin(t * 6); txt("?", 520, 1060, F.title(150 * q), C.red, "center", b2); } }
      big("KEEP A WAY BACK", 520, 1335, 112, C.red, "#FFFFFF", -0.015, pop(t, Q.way9 - 0.1, 0.35));
    },
    // 10: CTA — the four checks as a card, save chip, comment chip
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.4), sk = pop(t, Q.save10 - 0.15, 0.4), ck = pop(t, Q.which10 - 0.1, 0.4), cur = Math.floor((t - S.t0) * 1.8) % 4;
      const W4 = ["same code, same meaning?", "do new changes follow?", "can it check the scramble?", "tested with real traffic?"];
      panel(520, 720, 870, 700, "PLATFORM MOVE CHECKLIST", -0.006, a, C.ink);
      STEP4.forEach((s, i) => { const y = 520 + i * 148, on = i === cur; if (on) { ctx.save(); ctx.globalAlpha = 0.75 * clamp(a); ctx.fillStyle = "#FFE9A8"; ctx.fillRect(105, y - 72, 830, 136); ctx.restore(); }
        stepBadge(i + 1, 155, y - 5, true, a); txt(s, 210, y - 4, F.title(56), C.ink, "left", a); txt(W4[i], 210, y + 44, F.ui(600, 36), C.ink2, "left", a); g4(i, 745, y - 4, 0.85, t, a); rr(858, y - 34, 58, 58, 10); ctx.save(); ctx.globalAlpha = clamp(a); pfill(C.card2, 0.4); ctx.restore(); if (i < (t - S.t0) * 1.8) { if (t > Q.break10 && i === cur) smallX(887, y - 5, 1); else check(887, y - 5, 0.7, G, 1); } });
      ctx.save(); ctx.globalAlpha = clamp(sk); arrive(Math.max(sk, 0), 300, 1165); ctx.translate(300, 1165); ctx.rotate(-0.03); rr(-200, -56, 400, 112, 56); pfill(C.yellow, 1); bookmark(-130, 0, 1.4); txt("SAVE THIS", 30, 16, F.ui(700, 44), C.ink, "center"); ctx.restore();
      const s = 1 + 0.03 * Math.sin(Math.floor(t * 12) * 0.7);
      ctx.save(); ctx.globalAlpha = clamp(ck); ctx.translate(520, 1310); ctx.rotate(0.012); ctx.scale(s, s); rr(-395, -54, 790, 108, 54); pfill(C.card, 1); txt("💬 WHICH WOULD BREAK YOURS?", 0, 14, F.ui(700, 44), C.red, "center"); ctx.restore();
      txt("18+ · educational, not gambling advice", 735, 1173, F.ui(500, 24), C.ink2, "center", a);
    },
    // 11: end card
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.45);
      seal(540, 760, 290, "LOCKED OUT", "KEEP A WAY BACK", t, p, 150);
      spark(190, 500, 54, t, C.yellow, p); spark(890, 1030, 42, t, C.yellow, p); spark(210, 1040, 30, t, C.yellow, p);
      strip("Follow for one of these every day", 540, 1230, 50, C.ink, C.card, -0.015, seg(t, S.t0 + 0.25, S.t0 + 0.6), F.ui(700, 50));
    }
  ];
  const STAGE_DY = 0, MID = 875;
  const VIG = (function () { const g = ctx.createRadialGradient(540, 860, 420, 540, 900, 1250); g.addColorStop(0, "rgba(40,20,10,0)"); g.addColorStop(1, "rgba(40,20,10,0.30)"); return g; })();
  function render(time) {
    const t = clamp(time, 0, DUR);
    let n = 0;
    SCN.forEach((s, i) => { if (t >= sceneStart(s)) n = i; });
    const S = { t0: sceneStart(SCN[n]), t1: sceneEnd(SCN[n]) };
    ctx.save();
    bg(t, n);
    header(t);
    // stop-motion entrance: the stage content drops in with a small overshoot
    const cam = (k, S0) => { const z = lerp(1, 1.04, inOut(seg(t, S0.t0, S0.t1))); ctx.translate(540, MID); ctx.scale(z, z); ctx.translate(-540, -MID + STAGE_DY); };
    const slide = n > 0 && BGS[n] === BGS[n - 1] ? inOut(seg(t, S.t0, S.t0 + 0.45)) : 1;
    if (slide < 1) {
      // camera pans from the last step to the next: the old stage slides out left, the new one in from the right
      const P = { t0: sceneStart(SCN[n - 1]), t1: S.t0 };
      ctx.save(); ctx.translate(-W * slide, 0); cam(n - 1, P); scenes[n - 1](t, P); ctx.restore();
      ctx.save(); ctx.translate(W * (1 - slide), 0); cam(n, S); scenes[n](t, S); ctx.restore();
    } else {
      const e = n === 0 ? 1 : backOut(seg(t, S.t0, S.t0 + 0.35), 1.6);
      ctx.save(); ctx.translate(540, MID); ctx.scale(lerp(1.18, 1, e), lerp(1.18, 1, e)); ctx.translate(-540, -MID); ctx.globalAlpha = clamp(e * 2.5);
      cam(n, S); scenes[n](t, S);
      ctx.restore();
    }
    headline(t, n, S.t0);
    // warm grade + soft vignette (captions stay on top, untouched)
    ctx.save(); ctx.globalCompositeOperation = "soft-light"; ctx.fillStyle = "rgba(255,196,140,0.18)"; ctx.fillRect(0, 0, W, H); ctx.restore();
    ctx.fillStyle = VIG; ctx.fillRect(0, 0, W, H);
    captions(t);
    const off = seg(t, DUR - 0.35, DUR);
    if (off > 0) { ctx.fillStyle = `rgba(30,20,16,${off})`; ctx.fillRect(0, 0, W, H); }
    ctx.restore();
  }
  window.render = render;

  // ---------- preview driver ----------
  const q = new URLSearchParams(location.search);
  const hud = document.getElementById("hud");
  const fontsReady = Promise.all(["400 100px Anton", "500 50px Fredoka", "600 50px Fredoka", "700 50px Fredoka"].map((f) => document.fonts.load(f))).catch(() => {}).then(() => document.fonts.ready);
  fontsReady.then(() => {
    window.READY = true;
    if (q.has("t")) { render(parseFloat(q.get("t"))); return; }
    if (q.has("still")) return;
    const start = performance.now();
    const loop = () => { const tt = ((performance.now() - start) / 1000) % DUR; render(tt); if (hud) hud.textContent = tt.toFixed(1) + " / " + DUR.toFixed(1) + "s"; requestAnimationFrame(loop); };
    loop();
  });
})();
