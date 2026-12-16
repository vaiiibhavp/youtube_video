// Paper Cut explainer (vertical 1080x1920). Pure Canvas 2D. A cut-paper, stop-motion collage look with the creator's Lottie host.
// Contract: window.render(t), window.DUR, window.READY, window.EV (sound events for tools/mix.py), window.SCENES.
// Layout: paper badge + kicker strip (y 40-110) · two-line Anton headline (y 150-330; line 1 white, line 2 yellow, black outline)
// · stage (y 350-1080): one machine diagram that builds up across the reel · paper-strip captions (y ~1215)
// · the host (the creator's Lottie character, bottom centre, from y ~1380 down). Backgrounds per scene: "cream", "rose" (turn + verdict), "terra" (end card).
// This reel: platform observability, five player-journey signals (topic-sheet row 11, 2026-12-26). All values on screen are labelled "example".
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
  const KICKER = "OBSERVABILITY";
  const HEAD = [
    ["EVERY SERVER GREEN.", "PLAYERS STUCK."], ["5 SIGNALS", "+ 1 ALERT MISTAKE."], ["SIGNAL 1:", "LOGIN SUCCESS."],
    ["SIGNAL 2:", "DEPOSIT CONVERSION."], ["SIGNAL 3:", "GAME LAUNCH ERRORS."], ["SIGNAL 4:", "SETTLEMENT DELAYS."],
    ["SIGNAL 5:", "PROVIDER AVAILABILITY."], ["THE MISTAKE:", "ALERTS ON CPU."], ["FIX 1:", "ALERT ON WHAT PLAYERS FEEL."],
    ["FIX 2:", "ONE TRACE ID."], ["GREEN PROVES NOTHING.", "WATCH THE JOURNEY."],
    ["RUNNING A PLATFORM?", "SAVE THIS."], ["EVERY SERVER GREEN.", "PLAYERS STUCK."]
  ];
  const BGS = ["cream", "cream", "cream", "cream", "cream", "cream", "cream", "rose", "cream", "cream", "rose", "cream", "terra"];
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
  const SCN = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const sceneStart = (k) => (k === 0 ? 0 : lines[k].t0 - 0.3);
  const sceneEnd = (k) => { const n = SCN.indexOf(k); return n < SCN.length - 1 ? sceneStart(SCN[n + 1]) : DUR; };


  // ---------- cue times (shared by picture and sound) ----------
  // nth word (0-based) in line i matching a prefix
  const wn = (i, word, nth = 0) => { const ws = lines[i].words.filter((x) => x.w.toLowerCase().startsWith(word.toLowerCase())); return ws[nth] ? ws[nth].t0 : lines[i].t0 + lines[i].d * 0.5; };
  const Q = {};
  Q.green = wt(0, "green", 0.2); Q.players0 = wt(0, "Players", 0.5); Q.dep0 = wt(0, "deposit", 0.9);
  Q.five = wt(1, "five", 0.3); Q.catch = wt(1, "catch", 0.5); Q.alert1 = wt(1, "alert", 0.7); Q.wrong = wt(1, "wrong", 0.95);
  Q.login = wt(2, "Login", 0.15); Q.up = wt(2, "up", 0.3); Q.work = wt(2, "work", 0.55); Q.drop = wt(2, "drop", 0.7); Q.bug = wt(2, "bug", 0.8); Q.bot = wt(2, "bot", 0.9);
  Q.conv = wt(3, "conversion", 0.15); Q.start = wt(3, "start", 0.35); Q.finish = wt(3, "finish", 0.5); Q.split = wt(3, "Split", 0.65); Q.route = wt(3, "route", 0.85); Q.out = wt(3, "out", 0.95);
  Q.launch = wt(4, "launch", 0.15); Q.agg = wt(4, "aggregator", 0.3); Q.studios = wt(4, "studios", 0.5); Q.open = wt(4, "open", 0.65); Q.count = wt(4, "Count", 0.8); Q.studio = wt(4, "studio", 0.95);
  Q.settle = wt(5, "Settlement", 0.15); Q.round = wt(5, "round", 0.3); Q.wallet = wt(5, "wallet", 0.45); Q.bal = wt(5, "balance", 0.55); Q.long = wt(5, "long", 0.75); Q.pending = wt(5, "pending", 0.95);
  Q.avail = wt(6, "availability", 0.15); Q.payment6 = wt(6, "Payment", 0.3); Q.walls = wt(6, "walls", 0.5); Q.test = wt(6, "Test", 0.7); Q.clock = wt(6, "clock", 0.95);
  Q.mistake = wt(7, "mistake", 0.1); Q.cpu = wt(7, "CPU", 0.25); Q.memory = wt(7, "memory", 0.35); Q.fine = wt(7, "fine", 0.55); Q.quietly = wt(7, "quietly", 0.75); Q.fails = wt(7, "fails", 0.85); Q.deps7 = wt(7, "deposits", 0.95);
  Q.fix = wt(8, "fix", 0.1); Q.feel = wt(8, "feel", 0.35); Q.target = wt(8, "target", 0.55); Q.page = wt(8, "page", 0.8); Q.slips = wt(8, "slips", 0.95);
  Q.follow = wt(9, "follow", 0.1); Q.failed9 = wt(9, "failed", 0.25); Q.trace = wt(9, "trace", 0.45); Q.tag = wt(9, "tag", 0.65); Q.travels = wt(9, "travels", 0.75); Q.system = wt(9, "system", 0.95);
  Q.so = lines[10].t0; Q.nothing = wt(10, "nothing", 0.4); Q.journey = wt(10, "journey", 0.7); Q.servers10 = wt(10, "servers", 0.95);
  Q.save = wt(11, "Save", 0.2); Q.which = wt(11, "Which", 0.6); Q.below = wt(11, "below", 0.95);
  Q.last = lines[12].t0; Q.stuck = wt(12, "stuck", 0.9);

  // ---------- sound events for the mix ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  SCN.forEach((k) => { if (k && k !== 7 && k !== 10 && k !== 12) ev(sceneStart(k), "whoosh"); });
  ev(0.05, "rise", { dur: 1.0 }); ev(0.25, "pop"); ev(Q.green, "chime"); ev(Q.dep0 - 0.1, "alert"); ev(Q.dep0 + 0.1, "stamp");
  for (let i = 0; i < 5; i++) ev(Q.five + i * 0.2, "tick"); ev(Q.alert1, "alarm");
  ev(Q.login, "pop"); ev(Q.work, "rise", { dur: 0.8 }); ev(Q.drop, "hit"); ev(Q.bug, "tick"); ev(Q.bot, "alert");
  ev(Q.conv, "pop"); ev(Q.start, "grains", { dur: 0.8 }); ev(Q.split, "snap"); ev(Q.route, "alert");
  ev(Q.launch, "pop"); ev(Q.agg, "drawer"); ev(Q.open, "tick"); ev(Q.count, "tick"); ev(Q.studio, "stamp");
  ev(Q.settle, "pop"); ev(Q.round, "grains", { dur: 0.7 }); ev(Q.wallet, "lock"); ev(Q.long, "tick"); ev(Q.pending, "alert");
  ev(Q.avail, "pop"); ev(Q.walls, "drawer"); ev(Q.test, "tick"); ev(Q.test + 0.4, "tick"); ev(Q.test + 0.8, "tick"); ev(Q.clock, "chime");
  ev(lines[7].t0 - 0.7, "freeze", { dur: 0.7 }); ev(Q.mistake, "hit"); ev(Q.cpu, "chime"); ev(Q.memory, "chime"); ev(Q.fails, "alarm"); ev(Q.deps7, "stamp");
  ev(Q.fix, "pop"); ev(Q.target, "lock"); ev(Q.page, "alert"); ev(Q.slips, "stamp");
  ev(Q.follow, "pop"); ev(Q.trace, "snap"); ev(Q.travels, "rise", { dur: 1.0 }); ev(Q.system, "chime");
  ev(lines[10].t0 - 0.7, "freeze", { dur: 0.7 }); ev(Q.so, "hit"); ev(Q.nothing, "snap"); ev(Q.servers10, "chime");
  ev(Q.save, "snap"); ev(Q.which, "pop");
  ev(Q.last, "whoosh"); ev(Q.stuck, "chord");
  window.EV = EV.sort((a, b) => a.t - b.t);
  window.SCENES = SCN.map((k) => ({ k, t0: +sceneStart(k).toFixed(3), t1: +sceneEnd(k).toFixed(3) }));

  const SURPRISE = [Q.dep0, Q.drop, Q.fails];   // red "surprise" ticks around the host's head
  const QUESTION = [[Q.finish - 1.2, Q.finish + 0.5], [lines[11].t0 - 0.1, Q.save - 0.2], [Q.which - 0.1, lines[11].t1 + 0.2]];   // "how many finish?" / "Running a platform?" / "Which signal…?"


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
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot);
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
  const pop = (t, at, dur = 0.3) => backOut(seg(t, at, at + dur));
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
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot);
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
      const g = ctx.createRadialGradient(540, 760, 60, 540, 860, 1200);
      g.addColorStop(0, "#D27A57"); g.addColorStop(0.45, "#A44E35"); g.addColorStop(1, C.terraDk);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    } else if (mode === "rose") {
      ctx.fillStyle = C.cream; ctx.fillRect(0, 0, W, H);
      const pts = [[0, 0], [W, 0], ...tornPts(W, 1330, 0, 1330, 40, 14, 5)];
      poly(pts); pfill(C.rose, 1.4, 0.12);
    } else {
      ctx.fillStyle = C.cream; ctx.fillRect(0, 0, W, H);
      poly([[0, 0], ...tornPts(70, 0, 70, H, 60, 16, 11), [0, H]]); pfill(C.creamDk, 1, 0.12);
      poly([[W, 0], ...tornPts(W - 70, 0, W - 70, H, 60, 16, 23), [W, H]]); pfill(C.creamDk, 1, 0.12);
    }
    ctx.save(); ctx.globalAlpha = 0.16; ctx.globalCompositeOperation = "overlay"; ctx.fillStyle = GRAIN; ctx.fillRect(0, 0, W, H); ctx.restore();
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
    const e = n === 0 ? 1 : backOut(seg(t, t0, t0 + 0.4));
    [0, 1].forEach((i) => {
      const k = n === 0 ? 1 : clamp(e * 1.3 - i * 0.25);
      ctx.save(); ctx.translate(540, 0); ctx.scale(lerp(0.85, 1, k), lerp(0.85, 1, k)); ctx.translate(-540, 0);
      title(hd[i], 540, 225 + i * 100, 96, i ? C.yellow : "#FFFFFF", "center", k, 980);
      ctx.restore();
    });
  }

  // ---------- captions: each word on its own paper strip, popping in when spoken; one red keyword ----------
  const CAP = { y: 1215, maxW: 940 };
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

  // ---------- the host: the creator's Lottie character, played by lottie-mini ----------
  // Frames 0-100 play the "?" pop (question lines); otherwise frames 100-580 loop (brows, eyes, idle).
  // On top: lip-sync from window.MOUTH, blinks, breathing bob, paper grain + drop shadow, surprise ticks.
  const HOST = LottieMini(window.HOST_LOTTIE);
  const HS = 2.75, HSKIN = "#E4AE7C";
  const HC = document.createElement("canvas"); HC.width = Math.ceil(HOST.w * HS); HC.height = Math.ceil(HOST.h * HS);
  const hx = HC.getContext("2d"), HGRAIN = hx.createPattern(GRAIN_C, "repeat");
  const EYES = [[174, 117], [212, 117]], MOUTHP = [194, 149], HEADC = [194, 105], FOOT = [194, 246];
  function mouthAt(t) {
    const M = window.MOUTH; if (!M) { const on = lines.some((l) => t >= l.t0 && t <= l.t1); return on ? 0.35 + 0.3 * Math.sin(t * 22) : 0; }
    const f = t * (window.MOUTH_FPS || 30), i = Math.floor(f), k = f - i;
    return lerp(M[i] || 0, M[i + 1] || 0, k);
  }
  function host(t) {
    let f = 100 + ((t * 60) % 480), showQ = false;
    for (const [a, b] of QUESTION) if (t >= a && t <= b) { f = Math.min(99, (t - a) * 60); showQ = true; }
    hx.setTransform(1, 0, 0, 1, 0, 0); hx.clearRect(0, 0, HC.width, HC.height);
    hx.save(); hx.scale(HS, HS);
    HOST.draw(hx, f, { hide: showQ ? [] : ["?"], font: "700 40px Fredoka" });
    const talk = mouthAt(t);
    if (talk > 0.12) { hx.fillStyle = "#5A1E1A"; hx.beginPath(); hx.ellipse(MOUTHP[0], MOUTHP[1], 6, 1.2 + 6 * talk, 0, 0, 7); hx.fill(); }
    if ((t + 0.7) % 3.4 < 0.12) EYES.forEach(([x, y]) => { hx.fillStyle = HSKIN; hx.beginPath(); hx.ellipse(x, y, 8, 8, 0, 0, 7); hx.fill(); hx.fillStyle = "#3F2716"; hx.fillRect(x - 7, y, 14, 1.6); });
    hx.globalCompositeOperation = "source-atop"; hx.globalAlpha = 0.12; hx.fillStyle = HGRAIN; hx.fillRect(0, 0, HOST.w, HOST.h);
    hx.restore(); hx.globalCompositeOperation = "source-over"; hx.globalAlpha = 1;
    const [bx, by] = boil(t, 9, 2);
    const ox = 540 + bx, oy = 1940 + Math.sin(t * 2.1) * 5 + by;
    let sp = 0; for (const s of SURPRISE) sp = Math.max(sp, seg(t, s, s + 0.12) * (1 - seg(t, s + 0.9, s + 1.2)));
    const pulse = 1 + 0.03 * sp;
    ctx.save(); ctx.translate(ox, oy); ctx.scale(pulse, pulse);
    ctx.shadowColor = "rgba(45,22,10,0.35)"; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8; ctx.shadowOffsetX = 3;
    ctx.drawImage(HC, -FOOT[0] * HS, -FOOT[1] * HS);
    ctx.shadowColor = "transparent";
    if (sp > 0) {
      const cx = (HEADC[0] - FOOT[0]) * HS, cy = (HEADC[1] - FOOT[1]) * HS;
      for (let i = 0; i < 8; i++) {
        const a = -Math.PI / 2 + (i - 3.5) * 0.36 + (i > 3 ? 0.3 : -0.3), r0 = 215 + 8 * Math.sin(Math.floor(t * 12) + i), r1 = r0 + 42 * sp;
        ctx.save(); ctx.translate(cx + Math.cos(a) * (r0 + r1) / 2, cy + Math.sin(a) * (r0 + r1) / 2); ctx.rotate(a);
        rr(-(r1 - r0) / 2, -5, r1 - r0, 10, 4); pfill(C.red, 0.3, 0.05); ctx.restore();
      }
    }
    ctx.restore();
  }

  // ---------- story props ----------
  // red seal badge (like a sticker): big text + small text
  function seal(cx, cy, r, big, small, t, a = 1, px = null) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(Math.sin(Math.floor(t * 12) * 0.7) * 0.02);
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
    ctx.save(); ctx.globalAlpha *= clamp(a);
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); pfill(color, 0.7);
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.78, 0, 7); ctx.lineWidth = 4; ctx.strokeStyle = "rgba(0,0,0,0.15)"; ctx.stroke();
    txt(label, cx, cy + r * 0.25, F.ui(700, Math.round(r * 0.7)), ink, "center");
    ctx.restore();
  }
  function tile(s, cx, cy, sz, rot, a = 1, xk = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-sz / 2, -sz / 2, sz, sz, 10); pfill("#F3E7CF", 0.8);
    if (xk > 0) { ctx.strokeStyle = "rgba(217,71,43,0.55)"; ctx.lineWidth = 9; ctx.lineCap = "round"; const e = sz * 0.42 * clamp(xk);
      ctx.beginPath(); ctx.moveTo(-e, -e); ctx.lineTo(e, e); ctx.moveTo(e, -e); ctx.lineTo(-e, e); ctx.stroke(); }
    txt(s, 0, sz * 0.18, F.ui(700, Math.round(sz * 0.42)), C.ink, "center");
    ctx.restore();
  }
  function doc(cx, cy, w, h, rot, head, a = 1, hl = false) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, 6); pfill(hl ? "#FFF7D6" : C.card, 0.9);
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
  // the five player-journey signals as boxes; lit = current one (earlier ones done, later ones greyed); bad = index shown red
  const SLOT_X = [176, 358, 540, 722, 904], SLOTS = [["LOGIN", "success"], ["DEPOSIT", "conversion"], ["LAUNCH", "errors"], ["SETTLE", "delays"], ["PROVIDERS", "up?"]];
  function slots(t, y, lit, a = 1, show = [1, 1, 1, 1, 1], q = false, bad = -1) {
    if (a <= 0) return;
    SLOTS.forEach(([h, s], i) => {
      const k = clamp(show[i]) * a; if (k <= 0) return;
      const on = i === lit || lit === 9, done = i < lit, isBad = i === bad;
      ctx.save(); ctx.globalAlpha *= k * (on || done || isBad ? 1 : 0.55);
      ctx.save(); ctx.translate(...boil(t, 300 + i, on ? 2 : 1));
      rr(SLOT_X[i] - 84, y - 50, 168, 100, 14); pfill(isBad ? "#FBE0D8" : on ? "#FFF7D6" : C.card, on ? 1 : 0.6);
      if (on || isBad) { ctx.lineWidth = 5; ctx.strokeStyle = isBad ? C.red : lit === 9 ? C.green : C.red; rr(SLOT_X[i] - 84, y - 50, 168, 100, 14); ctx.stroke(); }
      title(q ? "?" : h, SLOT_X[i] + 8, y + 4, q ? 44 : 30, isBad ? C.red : on ? C.yellow : "#FFFFFF", "center", 1, 140);
      txt(s, SLOT_X[i] + 8, y + 36, F.ui(600, 22), C.ink2, "center");
      ctx.restore();
      ctx.restore();
      stepBadge(i + 1, SLOT_X[i] - 80, y - 46, on || done, k);
      if (i < 4) { ctx.save(); ctx.globalAlpha *= k * 0.8; poly([[SLOT_X[i] + 88, y - 10], [SLOT_X[i] + 98, y], [SLOT_X[i] + 88, y + 10]]); pfill(C.ink2, 0.2, 0.02); ctx.restore(); }
    });
  }
  // a paper card with a header band
  function panel(cx, cy, w, h, head, rot = 0, a = 1, band = C.ink, bg = C.card) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, 16); pfill(bg, 1);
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
    ctx.save(); ctx.globalAlpha *= clamp(a) * (mode === "off" ? 0.5 : 1);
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
  const REF = "how it works: Google SRE book · AWS · OpenTelemetry · W3C";

  // ---------- scenes (one per voice line) ----------
  const scenes = [
    // 0: hook — green server rack vs a player's phone: deposit failed
    (t, S) => {
      ctx.save(); ctx.translate(...boil(t, 1, 1.5)); panel(300, 640, 440, 520, "SERVER DASHBOARD", -0.02); ctx.restore();
      for (let i = 0; i < 5; i++) { server(300, 470 + i * 78, 340, t, i, 1, 0); check(445, 470 + i * 78, 0.42, C.green, seg(t, 0.1 + i * 0.12, 0.35 + i * 0.12)); }
      strip("ALL GREEN", 300, 870, 32, "#FFFFFF", C.green, -0.03, pop(t, Math.min(Q.green, 0.7), 0.3), F.ui(700, 32));
      const fk = pop(t, Q.players0 - 0.2, 0.3), fl = seg(t, Q.dep0 - 0.2, Q.dep0 + 0.1);
      phone(780, 650, 280, 520, 0.03, 1, (w, h) => {
        txt("PLAYER APP", 0, -h / 2 + 80, F.ui(700, 24), C.ink2, "center");
        rr(-w / 2 + 22, -110, w - 44, 70, 16); pfill(C.green, 0.3, 0.05); txt("DEPOSIT", 0, -64, F.ui(700, 30), "#FFFFFF", "center");
        loopArrow(0, 30, 30, t, C.ink3, 1 - fl, 5);
        if (fl > 0) { ctx.save(); ctx.globalAlpha *= fl; rr(-w / 2 + 16, 0, w - 32, 120, 16); pfill("#FBE0D8", 0.4, 0.05);
          txt("Deposit failed.", 0, 48, F.ui(700, 28), C.red, "center"); txt("Try again later", 0, 90, F.ui(600, 22), C.ink2, "center"); ctx.restore(); }
      });
      chip("PLAYER", 780, 940, fk, C.card, C.ink, 0.03, 26);
      exampleTag(300, 950, 1);
      stamp("STUCK", 790, 1030, C.red, seg(t, Q.dep0 - 0.05, Q.dep0 + 0.25), -0.08, 54);
    },
    // 1: promise — the player journey: five signal boxes pop in greyed with "?", plus the alert-mistake box
    (t, S) => {
      flow(140, 375, 940, 375, t, 7, 0.3, 1, false, 2);
      slots(t, 490, -1, 1, [0, 1, 2, 3, 4].map((i) => pop(t, Q.five - 0.1 + i * 0.2, 0.3)), true);
      strip("the player's journey", 540, 600, 30, "#FFFFFF", C.ink, -0.02, pop(t, Q.catch - 0.3, 0.3), F.ui(700, 30));
      const b = pop(t, Q.alert1 - 0.3, 0.35);
      ctx.save(); ctx.translate(...boil(t, 12, 2)); ctx.globalAlpha = clamp(b);
      ctx.setLineDash([18, 12]); ctx.lineWidth = 6; ctx.strokeStyle = C.red; rr(170, 680, 740, 300, 24); ctx.stroke(); ctx.setLineDash([]);
      txt("THE ALERT", 600, 790, F.title(70), C.red, "center");
      txt("most teams get wrong", 600, 860, F.ui(700, 34), C.ink2, "center");
      ctx.restore();
      bell(290, 810, 1.3, t, C.red, b, seg(t, Q.wrong - 0.3, Q.wrong));
      stamp("WRONG", 600, 935, C.red, seg(t, Q.wrong - 0.1, Q.wrong + 0.2), -0.05, 44);
    },
    // 2: signal 1 — login success rate: "up" isn't enough; the rate drops (bug or bot attack)
    (t, S) => {
      slots(t, 430, 0, 1);
      const a = pop(t, S.t0 + 0.1, 0.35);
      ctx.save(); ctx.translate(...boil(t, 21, 1.2)); panel(300, 680, 420, 200, "LOGIN SERVICE", -0.02, a, C.ink); ctx.restore();
      chip("status: UP", 300, 700, a, C.green, "#FFFFFF", -0.02, 30);
      txt("…but do logins work?", 300, 755, F.ui(700, 24), C.ink2, "center", pop(t, Q.up, 0.3));
      ctx.save(); ctx.translate(...boil(t, 22, 1.2)); panel(735, 760, 420, 380, "LOGIN SUCCESS RATE", 0.015, a, C.teal); ctx.restore();
      const prog = seg(t, S.t0 + 0.4, Q.bot + 0.3);
      rateLine(555, 640, 360, 220, t, prog, 0.6, 0.42, C.green, a, 0.88);
      const v = prog < 0.62 ? 97 : Math.round(lerp(97, 58, seg(prog, 0.62, 0.85)));
      title(v + "%", 735, 935, 72, v < 90 ? C.red : C.yellow, "center", a);
      exampleTag(860, 900, a);
      chip("a bug?", 230, 900, pop(t, Q.bug - 0.2, 0.3), "#FFF7D6", C.ink, -0.05, 34);
      chip("a bot attack?", 330, 990, pop(t, Q.bot - 0.2, 0.3), C.red, "#FFFFFF", 0.04, 34);
      stamp("DROP", 735, 1035, C.red, seg(t, Q.drop - 0.1, Q.drop + 0.2), -0.06, 44);
    },
    // 3: signal 2 — deposit conversion, split by payment provider: one bad route stands out
    (t, S) => {
      slots(t, 430, 1, 1);
      const a = pop(t, S.t0 + 0.1, 0.35);
      ctx.save(); ctx.translate(...boil(t, 31, 1.2)); panel(540, 770, 860, 520, "DEPOSITS: STARTED → FINISHED", -0.01, a, C.ink); ctx.restore();
      const sk = seg(t, S.t0 + 0.4, Q.start + 0.4);
      hbar(330, 600, 560, sk, "started", "100", C.ink2, a);
      hbar(330, 680, 560, 0.8 * seg(t, Q.finish - 0.4, Q.finish + 0.3), "finished", "80", C.teal, a);
      const pk = seg(t, Q.split - 0.3, Q.split + 0.5);
      ctx.save(); ctx.globalAlpha = clamp(pk); ctx.fillStyle = C.creamDk; ctx.fillRect(150, 728, 780, 4); ctx.restore();
      txt("by payment provider", 540, 770, F.ui(700, 26), C.ink2, "center", pk);
      [["PSP A", 0.96, "96%"], ["PSP B", 0.95, "95%"], ["PSP C", 0.41, "41%"]].forEach(([l, f, s], i) => {
        const k = seg(t, Q.split + i * 0.25, Q.split + 0.6 + i * 0.25);
        hbar(330, 830 + i * 70, 560, f * k, l, s, i === 2 ? C.red : C.green, pk);
      });
      exampleTag(830, 770, pk);
      strip("one bad route", 690, 1060, 30, "#FFFFFF", C.red, -0.03, pop(t, Q.route - 0.3, 0.3), F.ui(700, 30));
      check(900, 830, 0.4, C.green, pk); check(900, 900, 0.4, C.green, pk); xmark(900, 970, 26, seg(t, Q.route - 0.2, Q.route + 0.1));
    },
    // 4: signal 3 — game launch errors: aggregator hub fans out to studios; count failures per studio
    (t, S) => {
      slots(t, 430, 2, 1);
      const a = pop(t, S.t0 + 0.1, 0.35), ak = pop(t, Q.agg - 0.3, 0.35);
      phone(170, 760, 170, 300, -0.04, a, (w, h) => {
        txt("PLAYER", 0, -h / 2 + 70, F.ui(700, 18), C.ink2, "center");
        for (let i = 0; i < 4; i++) { rr(-w / 2 + 18 + (i % 2) * 64, -40 + Math.floor(i / 2) * 64, 54, 54, 10); pfill([C.lilac, C.amber, C.blue, C.rose][i], 0.2, 0.05); }
        txt("tap", 0, 112, F.ui(700, 20), C.ink, "center");
      });
      arrow(265, 760, 380, 760, t, ak, C.ink2, true, 1.4);
      svc(490, 760, 210, 150, "AGGREGATOR", "game hub", "on", t, ak, 41);
      const studios = ["STUDIO A", "STUDIO B", "STUDIO C"];
      studios.forEach((s, i) => {
        const y = 600 + i * 160, k = pop(t, Q.studios - 0.3 + i * 0.15, 0.3), bad = i === 2;
        arrow(600, 760, 700, y, t + i * 0.3, ak * k, bad && t > Q.open ? C.red : C.ink2, true, 1.3);
        svc(810, y, 200, 110, s, bad ? (t > Q.count - 0.2 ? "failed: 37" : "") : "ok", bad && t > Q.open ? "hot" : "on", t, k, 42 + i);
      });
      xmark(905, 920, 22, seg(t, Q.open, Q.open + 0.3));
      exampleTag(810, 1010, pop(t, Q.count - 0.2, 0.3));
      strip("count per studio", 440, 940, 30, "#FFFFFF", C.red, -0.03, pop(t, Q.count - 0.2, 0.3), F.ui(700, 30));
    },
    // 5: signal 4 — settlement delays: a payout packet travels from the round to the wallet; the pending pile grows
    (t, S) => {
      slots(t, 430, 3, 1);
      const a = pop(t, S.t0 + 0.1, 0.35), rk = pop(t, Q.round - 0.3, 0.35), wk = pop(t, Q.wallet - 0.3, 0.35);
      ctx.save(); ctx.translate(...boil(t, 51, 1.2)); panel(230, 640, 290, 220, "GAME ROUND", -0.03, rk, C.ink); ctx.restore();
      txt("payout", 230, 670, F.ui(700, 26), C.ink2, "center", rk);
      title("12.00", 230, 730, 56, C.yellow, "center", rk);
      arrow(390, 640, 600, 640, t, wk, C.ink2, true, 0.9);
      ctx.save(); ctx.translate(...boil(t, 52, 1.2)); panel(770, 640, 300, 220, "WALLET", 0.02, wk, C.green); ctx.restore();
      txt("player's balance", 770, 690, F.ui(700, 24), C.ink2, "center", wk);
      const lk = Math.max(0.45 * pop(t, S.t0 + 0.5, 0.3), pop(t, Q.long - 0.3, 0.3)), sec = Math.round(lerp(2, 40, seg(t, Q.long - 0.2, Q.pending + 0.4)));
      clock(200, 900, 52, t, lk, sec > 20 ? C.red : C.ink, 6);
      txt("time to settle", 360, 880, F.ui(700, 26), C.ink, "left", lk);
      title(sec + "s", 370, 950, 64, sec > 20 ? C.red : C.yellow, "left", lk, 200);
      const pk = Math.max(0.45 * pop(t, S.t0 + 0.7, 0.3), pop(t, Q.pending - 0.6, 0.3)), n = Math.round(lerp(3, 48, seg(t, Q.pending - 0.6, Q.pending + 0.6)));
      ctx.save(); ctx.translate(...boil(t, 53, 1.2)); panel(770, 930, 300, 190, "PENDING", 0.02, pk, C.red); ctx.restore();
      title(String(n), 770, 1000, 78, C.red, "center", pk);
      exampleTag(560, 1050, lk);
    },
    // 6: signal 5 — provider availability: providers outside your walls; a test player probes each on a loop
    (t, S) => {
      slots(t, 430, 4, 1);
      const a = pop(t, S.t0 + 0.1, 0.35), wk = pop(t, Q.walls - 0.3, 0.35);
      ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(...boil(t, 61, 1.2)); ctx.setLineDash([16, 10]); ctx.lineWidth = 7; ctx.strokeStyle = C.ink;
      rr(120, 540, 330, 480, 24); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
      chip("YOUR PLATFORM", 285, 545, a, C.ink, C.yellow, -0.02, 26);
      const tk = Math.max(0.5 * pop(t, S.t0 + 0.5, 0.3), pop(t, Q.test - 0.3, 0.35));
      svc(285, 700, 250, 120, "TEST PLAYER", "probe", "on", t, tk, 60);
      loopArrow(285, 880, 46, t, C.green, tk, 3);
      txt("around the clock", 285, 975, F.ui(700, 26), C.ink, "center", pop(t, Q.clock - 0.4, 0.3));
      const PV = [["PAYMENTS", 600], ["GAMES", 780], ["IDENTITY", 960]];
      PV.forEach(([s, y], i) => {
        const k = pop(t, Q.payment6 - 0.2 + i * 0.2, 0.3), py = y - 20, ok = i !== 1 || Math.floor(t * 0.8) % 2 === 0;
        svc(720, py, 260, 110, s, "provider", ok ? "on" : "hot", t, k * Math.max(wk, 0.5), 62 + i);
        arrow(415, 700, 585, py, t + i * 0.33, tk * k, ok ? C.green : C.red, true, 1.6);
        if (tk > 0.5) { if (ok) check(880, py - 30, 0.4, C.green, k); else xmark(880, py - 30, 20, k); }
      });
      strip("outside your walls", 720, 1045, 28, "#FFFFFF", C.red, 0.02, wk, F.ui(700, 28));
    },
    // 7: the turn — alerts on CPU and memory: gauges green while one provider fails deposits
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.4), ck = Math.max(pop(t, S.t0 + 0.3, 0.3), pop(t, Q.cpu - 0.3, 0.3)), mk = Math.max(pop(t, S.t0 + 0.6, 0.3), pop(t, Q.memory - 0.3, 0.3));
      ctx.save(); ctx.translate(...boil(t, 71, 1.2)); panel(300, 690, 440, 560, "ALERTS SET ON", -0.02, a, C.ink); ctx.restore();
      gauge(300, 600, 90, 0.31, "CPU", t, ck);
      gauge(300, 800, 90, 0.44, "MEMORY", t, mk);
      strip("all fine", 300, 920, 32, "#FFFFFF", C.green, -0.03, pop(t, Q.fine - 0.3, 0.3), F.ui(700, 32));
      exampleTag(300, 965, a);
      ctx.save(); ctx.translate(...boil(t, 72, 1.2)); panel(760, 700, 380, 560, "PSP C · DEPOSITS", 0.02, Math.max(0.5 * a, pop(t, Q.quietly - 0.4, 0.35)), C.red); ctx.restore();
      for (let i = 0; i < 6; i++) {
        const k = seg(t, Q.quietly - 0.2 + i * 0.18, Q.quietly + i * 0.18), y = 500 + i * 70;
        ctx.save(); ctx.globalAlpha = clamp(k); rr(610, y - 28, 300, 56, 10); pfill("#FBE0D8", 0.3, 0.04); ctx.restore();
        txt("deposit", 630, y + 9, F.ui(700, 26), C.ink, "left", k);
        txt("FAILED", 895, y + 9, F.ui(700, 24), C.red, "right", k);
      }
      bell(660, 930, 0.7, t, C.ink3, pop(t, Q.fails - 0.3, 0.3), 0);
      txt("no alert fired", 700, 945, F.ui(700, 28), C.ink, "left", pop(t, Q.fails - 0.3, 0.3));
      stamp("BLIND SPOT", 540, 1060, C.red, seg(t, Q.deps7 - 0.1, Q.deps7 + 0.2), -0.05, 46);
    },
    // 8: fix 1 — alert on what players feel: a target line per journey; it slips, someone gets paged
    (t, S) => {
      slots(t, 430, 1, 1);
      const a = pop(t, S.t0 + 0.1, 0.35), tk = pop(t, Q.target - 0.3, 0.3);
      ctx.save(); ctx.translate(...boil(t, 81, 1.2)); panel(400, 790, 600, 480, "DEPOSITS THAT SUCCEED", -0.01, a, C.teal); ctx.restore();
      const prog = seg(t, S.t0 + 0.3, Q.slips + 0.2);
      rateLine(140, 640, 520, 300, t, prog, 0.72, 0.32, C.green, a, 0.86);
      const ty = 640 + 300 - 0.76 * 300;
      ctx.save(); ctx.globalAlpha = clamp(tk); ctx.setLineDash([14, 10]); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(130, ty); ctx.lineTo(670, ty); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
      chip("target: 95%", 260, ty - 30, tk, C.yellow, C.ink, -0.02, 26);
      exampleTag(560, 1000, a);
      const pk = pop(t, Q.page - 0.3, 0.35);
      phone(840, 790, 230, 420, 0.04, pk, (w, h) => {
        txt("ON-CALL", 0, -h / 2 + 76, F.ui(700, 22), C.ink2, "center");
        bell(0, -40, 1.1, t, C.red, 1, 1);
        rr(-w / 2 + 14, 30, w - 28, 110, 14); pfill("#FBE0D8", 0.3, 0.05);
        txt("PAGE:", 0, 70, F.ui(700, 24), C.red, "center"); txt("deposits below", 0, 100, F.ui(700, 20), C.ink, "center"); txt("target", 0, 126, F.ui(700, 20), C.ink, "center");
      });
      stamp("SLIPPED", 400, 1060, C.red, seg(t, Q.slips - 0.1, Q.slips + 0.2), -0.05, 42);
    },
    // 9: fix 2 — one trace ID follows a failed deposit through every system; spans show where it broke
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35), tk = pop(t, Q.follow - 0.3, 0.3);
      const SYS = [["CASHIER", 200], ["ORCHESTRATION", 430], ["PSP C", 660], ["WALLET", 870]];
      const go = seg(t, Q.follow - 0.2, Q.system + 0.1);
      SYS.forEach(([s, x], i) => {
        const hit = go * 3.2 >= i, bad = i === 2;
        svc(x, 470, i === 1 ? 240 : 190, 110, s, null, bad && hit ? "hot" : hit ? "on" : "off", t, a, 90 + i);
        if (i < 3) arrow(x + (i === 1 ? 125 : 100), 470, SYS[i + 1][1] - (i === 0 ? 125 : 100), 470, t, a, C.ink2, false);
      });
      const px = lerp(200, 870, clamp(go)), py = 395;
      chip("trace 4bf9…", px, py, tk, C.yellow, C.ink, 0.03, 24);
      ctx.save(); ctx.translate(...boil(t, 95, 1.2)); panel(540, 800, 860, 420, "ONE FAILED DEPOSIT · ONE TRACE", 0, a, C.ink); ctx.restore();
      SYS.forEach(([s, x], i) => {
        const k = seg(go * 3.2, i, i + 0.8), y = 660 + i * 72, x0 = 360 + i * 90, w = [380, 300, 200, 90][i];
        txt(s.toLowerCase(), 330, y + 10, F.ui(700, 24), C.ink, "right", a);
        if (k > 0) { ctx.save(); rr(x0, y - 20, w * k, 40, 8); pfill(i === 2 ? C.red : C.teal, 0.3, 0.05); ctx.restore(); }
      });
      txt("same trace ID on every span", 540, 990, F.ui(700, 26), C.ink2, "center", pop(t, Q.travels - 0.3, 0.3));
      exampleTag(830, 990, tk);
      stamp("FOUND IT", 760, 870, C.red, seg(t, Q.system - 0.1, Q.system + 0.2), -0.06, 40);
    },
    // 10: verdict — the whole journey live; servers green AND journey watched
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.4), jk = seg(t, Q.journey - 0.3, Q.journey + 0.2);
      flow(140, 375, 940, 375, t, 7, 0.3, a, false, 3);
      slots(t, 490, jk > 0.5 ? 9 : -1, a, [1, 1, 1, 1, 1], false, jk > 0.5 ? -1 : 1);
      for (let i = 0; i < 4; i++) server(225 + i * 210, 650, 190, t, i, a, 0);
      strip("servers: green", 540, 730, 30, "#FFFFFF", C.green, -0.02, a, F.ui(700, 30));
      const nk = pop(t, Q.nothing - 0.3, 0.3);
      ctx.save(); ctx.translate(...boil(t, 101, 1.2)); panel(540, 900, 760, 190, null, 0.01, Math.max(nk, jk)); ctx.restore();
      txt("green, but stuck", 540, 885, F.title(56), C.red, "center", nk * (1 - jk));
      txt("watch the journey", 540, 885, F.title(56), C.teal, "center", jk);
      txt("not just the servers", 540, 945, F.ui(700, 30), C.ink2, "center", pop(t, Q.servers10 - 0.4, 0.3));
      check(870, 900, 0.7, C.green, seg(t, Q.servers10, Q.servers10 + 0.3));
    },
    // 11: CTA — dashboard-review checklist + save chip + comment chip
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.4);
      panel(540, 650, 840, 500, "YOUR NEXT DASHBOARD REVIEW", -0.015, a, C.ink);
      ["login success", "deposit conversion", "game launch errors", "settlement delays", "provider uptime"].forEach((s, i) => {
        const x = i % 2 ? 600 : 180, y = 500 + Math.floor(i / 2) * 66;
        stepBadge(i + 1, x, y - 10, true, a);
        txt(s, x + 44, y, F.ui(700, 29), C.ink, "left", a);
      });
      ["alert on player journeys", "trace IDs on every request"].forEach((s, i) => {
        const y = 755 + i * 60, k = seg(t, S.t0 + 0.6 + i * 0.4, S.t0 + 1.0 + i * 0.4);
        check(205, y - 10, 0.5, C.green, k);
        txt(s, 250, y, F.ui(700, 30), C.ink, "left", a);
      });
      const sk = pop(t, Q.save - 0.2, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(sk); ctx.translate(300, 950); ctx.rotate(-0.03); rr(-170, -48, 340, 96, 48); pfill(C.yellow, 1);
      bookmark(-110, 0, 1.2); txt("SAVE THIS", 25, 13, F.ui(700, 36), C.ink, "center"); ctx.restore();
      const wk = pop(t, Q.which - 0.2, 0.4), s = 1 + 0.03 * Math.sin(Math.floor(t * 12) * 0.7);
      ctx.save(); ctx.globalAlpha = clamp(wk); ctx.translate(510, 1045); ctx.rotate(0.015); ctx.scale(s, s); rr(-400, -44, 800, 88, 44); pfill(C.card, 1);
      txt("WHICH SIGNAL BREAKS MOST?", 0, 12, F.ui(700, 31), C.red, "center"); ctx.restore();
      txt("18+ · educational, not gambling advice", 750, 945, F.ui(500, 22), C.ink3, "center", a);
    },
    // 12: end card
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.45);
      seal(540, 610, 200, "WATCH THE JOURNEY", "NOT JUST SERVERS", t, p, 54);
      spark(250, 450, 40, t, C.yellow, p); spark(830, 790, 30, t, C.yellow, p);
      for (let i = 0; i < 3; i++) server(300 + i * 160, 885, 140, t, i, p, 0);
      chip("STUCK?", 830, 885, p * (Math.floor(t * 1.5) % 2 ? 1 : 0.4), C.red, "#FFFFFF", 0.05, 32);
      strip("Follow for one of these every day", 540, 1010, 40, C.ink, C.card, -0.015, seg(t, S.t0 + 0.4, S.t0 + 0.8), F.ui(700, 40));
    }
  ];

  function render(time) {
    const t = clamp(time, 0, DUR);
    let n = 0;
    SCN.forEach((s, i) => { if (t >= sceneStart(s)) n = i; });
    const S = { t0: sceneStart(SCN[n]), t1: sceneEnd(SCN[n]) };
    ctx.save();
    bg(t, n);
    header(t);
    // stop-motion entrance: the stage content drops in with a small overshoot
    const e = n === 0 ? 1 : backOut(seg(t, S.t0, S.t0 + 0.3), 1.6);
    ctx.save(); ctx.translate(540, 700); ctx.scale(lerp(0.9, 1, e), lerp(0.9, 1, e)); ctx.translate(-540, -700 - (1 - clamp(e)) * 40); ctx.globalAlpha = clamp(e * 2);
    scenes[n](t, S);
    ctx.restore();
    headline(t, n, S.t0);
    host(t);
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
