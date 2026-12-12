// Paper Cut explainer (vertical 1080x1920). Pure Canvas 2D. A cut-paper, stop-motion collage look with the creator's Lottie host.
// Contract: window.render(t), window.DUR, window.READY, window.EV (sound events for tools/mix.py), window.SCENES.
// Layout: paper badge + kicker strip (y 40-110) · two-line Anton headline (y 150-330; line 1 white, line 2 yellow, black outline)
// · stage (y 350-1080): one machine diagram that builds up across the reel · paper-strip captions (y ~1215)
// · the host (the creator's Lottie character, bottom centre, from y ~1380 down). Backgrounds per scene: "cream", "rose" (turn + verdict), "terra" (end card).
// This reel: AI in iGaming beyond chatbots (topic-sheet row 9, 2026-12-20). All values on screen are labelled "example".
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
  const KICKER = "AI IN IGAMING";
  const HEAD = [
    ["IGAMING'S BEST AI", "NEVER TALKS."], ["4 JOBS BEHIND THE SCREEN", "+ WHERE IT BREAKS."], ["IT ALL RUNS ON", "THE EVENT BUS."],
    ["JOB 1:", "FRAUD TRIAGE."], ["JOB 2:", "SUPPORT DRAFTS."], ["JOB 3:", "PLAYER SEGMENTS."], ["JOB 4:", "FORECASTING."],
    ["WHERE IT BREAKS:", "MODELS DRIFT."], ["HONEST PLAYERS FLAGGED.", "NOBODY NOTICES."], ["FIX 1:", "HUMAN REVIEW."],
    ["FIX 2:", "MONITORING."], ["IT RANKS.", "A HUMAN DECIDES."], ["BUILDING ONE?", "SAVE THIS."], ["THE MACHINE THAT", "NEVER TALKS."]
  ];
  const BGS = ["cream", "cream", "cream", "cream", "cream", "cream", "cream", "rose", "rose", "cream", "cream", "rose", "cream", "terra"];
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
  const SCN = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
  const sceneStart = (k) => (k === 0 ? 0 : lines[k].t0 - 0.3);
  const sceneEnd = (k) => { const n = SCN.indexOf(k); return n < SCN.length - 1 ? sceneStart(SCN[n + 1]) : DUR; };

  // ---------- cue times (shared by picture and sound) ----------
  const Q = {};
  Q.talks = wt(0, "talks", 0.9);
  Q.four = wt(1, "four", 0.2); Q.behind = wt(1, "behind", 0.6); Q.breaks1 = wt(1, "breaks", 0.95);
  Q.bus = wt(2, "event", 0.4); Q.feed = wt(2, "feed", 0.95);
  Q.triage = wt(3, "triage", 0.2); Q.scores = wt(3, "scores", 0.45); Q.riskiest = wt(3, "riskiest", 0.9);
  Q.drafts = wt(4, "drafts", 0.2); Q.reads = wt(4, "reads", 0.35); Q.history = wt(4, "history", 0.55); Q.reply = wt(4, "reply", 0.8); Q.approves = wt(4, "approves", 0.95);
  Q.segments = wt(5, "segments", 0.2); Q.groups = wt(5, "groups", 0.4); Q.offers = wt(5, "offers", 0.8);
  Q.forecast = wt(6, "Forecasting", 0.15); Q.predicts = wt(6, "predicts", 0.3); Q.servers = wt(6, "servers", 0.75); Q.match = wt(6, "match", 0.95);
  Q.drift = wt(7, "drift", 0.3); Q.change = wt(7, "change", 0.5); Q.adapt = wt(7, "adapt", 0.7); Q.stop = wt(7, "stop", 0.9);
  Q.flag = wt(8, "flagging", 0.4); Q.honest = wt(8, "honest", 0.55); Q.notices = wt(8, "notices", 0.95);
  Q.loops = wt(9, "loops", 0.2); Q.review = wt(9, "review", 0.3); Q.ranks9 = wt(9, "ranks", 0.5); Q.person = wt(9, "person", 0.7);
  Q.monitor = wt(10, "monitoring", 0.1); Q.scores10 = wt(10, "scores", 0.3); Q.alarms = wt(10, "alarms", 0.5); Q.retrain = wt(10, "retrain", 0.85);
  Q.so = lines[11].t0; Q.ranks11 = wt(11, "ranks", 0.7); Q.decides = wt(11, "decides", 0.95);
  Q.save = wt(12, "Save", 0.2); Q.which = wt(12, "Which", 0.6); Q.below = wt(12, "below", 0.95);
  Q.last = lines[13].t0; Q.never = wt(13, "never", 0.7);

  // ---------- sound events for the mix ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  SCN.forEach((k) => { if (k && k !== 7 && k !== 11 && k !== 13) ev(sceneStart(k), "whoosh"); });
  ev(0.05, "grains", { dur: 0.8 }); ev(0.25, "pop"); ev(Q.talks, "stamp");
  ev(Q.four, "tick"); ev(Q.four + 0.25, "tick"); ev(Q.four + 0.5, "tick"); ev(Q.four + 0.75, "tick"); ev(Q.breaks1, "alert");
  ev(Q.bus, "drawer"); ev(Q.feed, "pop");
  ev(Q.triage, "pop"); ev(Q.scores, "grains", { dur: 0.8 }); ev(Q.riskiest - 0.4, "drawer"); ev(Q.riskiest, "snap");
  ev(Q.drafts, "pop"); ev(Q.history, "tick"); ev(Q.reply, "grains", { dur: 0.7 }); ev(Q.approves, "chime");
  ev(Q.segments, "pop"); ev(Q.groups, "rise", { dur: 0.8 }); ev(Q.offers, "snap");
  ev(Q.forecast, "pop"); ev(Q.predicts, "rise", { dur: 1.0 }); ev(Q.servers, "lock"); ev(Q.match, "hit");
  ev(lines[7].t0 - 0.7, "freeze", { dur: 0.7 }); ev(Q.drift, "hit"); ev(Q.change, "tick"); ev(Q.adapt, "tick"); ev(Q.stop, "alert");
  ev(sceneStart(8), "whoosh"); ev(Q.flag, "alarm"); ev(Q.notices, "stamp");
  ev(Q.review, "pop"); ev(Q.ranks9, "tick"); ev(Q.person, "lock");
  ev(Q.monitor, "pop"); ev(Q.alarms, "alert"); ev(Q.retrain, "stamp");
  ev(lines[11].t0 - 0.7, "freeze", { dur: 0.7 }); ev(Q.so, "hit"); ev(Q.ranks11, "tick"); ev(Q.decides, "chime");
  ev(Q.save, "snap"); ev(Q.which, "pop");
  ev(Q.last, "whoosh"); ev(Q.never, "chord");
  window.EV = EV.sort((a, b) => a.t - b.t);
  window.SCENES = SCN.map((k) => ({ k, t0: +sceneStart(k).toFixed(3), t1: +sceneEnd(k).toFixed(3) }));

  const SURPRISE = [Q.talks, Q.drift, Q.notices];   // red "surprise" ticks around the host's head
  const QUESTION = [[lines[12].t0 - 0.1, Q.save - 0.2], [Q.which - 0.1, lines[12].t1 + 0.2]];   // "Building one?" / "Which job…?"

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
    if (small) { rr(-r * 0.75, r * 0.32, r * 1.5, r * 0.34, 6); pfill(C.yellow, 0.4); txt(small, 0, r * 0.57, F.ui(700, Math.round(r * 0.2)), C.ink, "center"); }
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
  const EVTS = ["deposit", "bet", "login", "spin", "withdraw", "ticket", "bonus", "cash-out"];
  // the event bus: a dark paper conveyor with event chips sliding right
  function bus(x0, x1, y, t, a = 1, label = true, speed = 0.22) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    rr(x0, y - 40, x1 - x0, 80, 40); pfill(C.ink, 1, 0.08);
    ctx.save(); rr(x0 + 8, y - 32, x1 - x0 - 16, 64, 32); ctx.clip();
    const n = 7;
    for (let i = 0; i < n; i++) {
      const ph = (t * speed + i / n) % 1, x = lerp(x0 - 60, x1 + 60, ph);
      strip(EVTS[i % EVTS.length], x, y + 2, 24, C.ink, i % 3 === 1 ? C.yellow : C.card, (rnd(i) - 0.5) * 0.08, 1, F.ui(700, 24));
    }
    ctx.restore();
    if (label) strip("EVENT BUS", x0 + 110, y - 58, 24, "#FFFFFF", C.red, -0.03, 1, F.ui(700, 24));
    ctx.restore();
  }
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
  // the four AI jobs as boxes hanging off the bus; lit = current job (others done or greyed)
  const SLOT_X = [225, 435, 645, 855], SLOTS = [["FRAUD", "triage"], ["SUPPORT", "drafts"], ["PLAYERS", "segments"], ["DEMAND", "forecast"]];
  function slots(t, y, lit, a = 1, show = [1, 1, 1, 1]) {
    if (a <= 0) return;
    SLOTS.forEach(([h, s], i) => {
      const k = clamp(show[i]) * a; if (k <= 0) return;
      const on = i === lit, done = i < lit;
      ctx.save(); ctx.globalAlpha *= k * (on || done ? 1 : 0.55);
      ctx.save(); ctx.translate(...boil(t, 300 + i, on ? 2 : 1));
      rr(SLOT_X[i] - 92, y - 52, 184, 104, 14); pfill(on ? "#FFF7D6" : C.card, on ? 1 : 0.6);
      if (on) { ctx.lineWidth = 5; ctx.strokeStyle = C.red; rr(SLOT_X[i] - 92, y - 52, 184, 104, 14); ctx.stroke(); }
      txt(h, SLOT_X[i] + 12, y - 2, F.title(34), on ? C.red : C.ink, "center");
      txt(s, SLOT_X[i] + 12, y + 32, F.ui(600, 24), C.ink2, "center");
      ctx.restore();
      ctx.restore();
      stepBadge(i + 1, SLOT_X[i] - 88, y - 48, on || done, k);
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
  // a bell curve outline (distribution) between x0..x1 centred on mu
  function bell(x0, x1, base, mu, sig, hgt, color, a = 1, fill = false) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.beginPath();
    for (let x = x0; x <= x1; x += 6) { const y = base - hgt * Math.exp(-((x - mu) ** 2) / (2 * sig * sig)); x === x0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
    if (fill) { ctx.lineTo(x1, base); ctx.lineTo(x0, base); ctx.closePath(); ctx.globalAlpha *= 0.35; ctx.fillStyle = color; ctx.fill(); ctx.globalAlpha /= 0.35; }
    ctx.lineWidth = 8; ctx.strokeStyle = color; ctx.lineJoin = "round"; ctx.stroke(); ctx.restore();
  }
  // a small server box
  function server(cx, cy, w, t, i, a = 1, hot = false) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    rr(cx - w / 2, cy - 26, w, 52, 10); pfill(hot ? "#4A4F5C" : C.ink2, 0.7, 0.06);
    for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.arc(cx - w / 2 + 24 + j * 22, cy, 7, 0, 7); ctx.fillStyle = (Math.floor(t * 6) + i + j) % 3 ? C.green : C.yellow; ctx.fill(); }
    ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.fillRect(cx, cy - 4, w / 2 - 20, 8);
    ctx.restore();
  }
  // an account card (object, not a person): PLAYER label, ID, optional flag
  function account(cx, cy, w, h, id, flagK, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    rr(cx - w / 2, cy - h / 2, w, h, 14); pfill(C.card, 0.8);
    txt("PLAYER", cx, cy - h / 2 + 40, F.ui(700, 26), C.ink2, "center");
    txt(id, cx, cy + 6, F.title(40), C.ink, "center");
    rr(cx - w / 2 + 20, cy + h / 2 - 54, w - 40, 36, 18); pfill(C.green, 0.3, 0.05);
    txt("honest", cx, cy + h / 2 - 28, F.ui(700, 22), "#FFFFFF", "center");
    if (flagK > 0) {
      ctx.save(); ctx.translate(cx + w / 2 - 22, cy - h / 2 + 8); const s = lerp(1.6, 1, backOut(clamp(flagK))); ctx.scale(s, s); ctx.globalAlpha *= clamp(flagK * 2);
      ctx.fillStyle = C.ink; ctx.fillRect(-3, -6, 6, 70); poly([[3, -6], [54, 8], [3, 24]]); pfill(C.red, 0.5, 0.05); ctx.restore();
    }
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
  const REF = "how it works: vendor docs (Stripe Radar · Intercom · Vertex AI · SageMaker)";

  // ---------- scenes (one per voice line) ----------
  const scenes = [
    // 0: hook — a chat bubble gets crossed out; the real AI sits behind the screen on the event bus
    (t, S) => {
      ctx.save(); ctx.translate(...boil(t, 1, 2));
      rr(150, 420, 460, 210, 30); pfill(C.card, 1);
      poly([[220, 620], [200, 690], [290, 625]]); pfill(C.card, 0.6);
      txt("AI CHATBOT", 380, 470, F.ui(700, 26), C.ink2, "center");
      txt("Hi! How can I help?", 380, 540, F.ui(700, 40), C.ink, "center");
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(340 + i * 40, 590 - (Math.floor(t * 6 + i) % 3 === 0 ? 8 : 0), 10, 0, 7); ctx.fillStyle = C.ink3; ctx.fill(); }
      ctx.restore();
      cross(380, 525, 170, seg(t, Q.talks - 0.15, Q.talks + 0.2));
      // the machine behind it: a server rack fed by the bus
      ctx.save(); ctx.translate(...boil(t, 3, 1.5));
      rr(650, 420, 290, 470, 22); pfill("#3B3F4A", 1);
      txt("AI MODELS", 795, 470, F.ui(700, 28), C.yellow, "center");
      for (let i = 0; i < 6; i++) server(795, 530 + i * 60, 230, t, i, 1, i % 2 === 0);
      ctx.restore();
      strip("behind the screen", 795, 920, 30, "#FFFFFF", C.red, -0.03, pop(t, 0.3, 0.35), F.ui(700, 30));
      arrow(400, 960, 700, 900, t, 1, C.ink2, true, 1.6);
      bus(120, 960, 1010, t, 1, false, 0.35);
    },
    // 1: promise — four job boxes appear one by one, plus a red "where it breaks" slot
    (t, S) => {
      bus(110, 970, 430, t, 1);
      slots(t, 580, -1, 1, [0, 1, 2, 3].map((i) => pop(t, Q.four - 0.1 + i * 0.22, 0.3)));
      SLOT_X.forEach((x, i) => arrow(x, 472, x, 520, t + i * 0.3, pop(t, Q.four + i * 0.22, 0.3), C.ink3, false));
      const b = pop(t, Q.behind - 0.2, 0.35);
      ctx.save(); ctx.translate(...boil(t, 12, 2)); ctx.globalAlpha = clamp(b);
      ctx.setLineDash([18, 12]); ctx.lineWidth = 6; ctx.strokeStyle = C.red; rr(200, 700, 680, 250, 24); ctx.stroke(); ctx.setLineDash([]);
      txt("WHERE IT BREAKS", 540, 800, F.title(64), C.red, "center");
      txt("+ the engineering fix", 540, 870, F.ui(700, 34), C.ink2, "center");
      ctx.restore();
      const k = seg(t, Q.breaks1 - 0.2, Q.breaks1 + 0.2);
      if (k > 0) { ctx.save(); ctx.globalAlpha = clamp(k * 2); ctx.strokeStyle = C.red; ctx.lineWidth = 10; ctx.lineJoin = "round";
        ctx.beginPath(); ctx.moveTo(860, 690); ctx.lineTo(830, 760); ctx.lineTo(870, 780); ctx.lineTo(820, 880); ctx.stroke(); ctx.restore(); }
      spark(180, 720, 34, t, C.red, b);
    },
    // 2: the event bus — sources drop events onto the bus, the bus feeds the models
    (t, S) => {
      const src = [["CASHIER", 220], ["GAMES", 430], ["LOGIN", 640], ["SUPPORT", 850]];
      src.forEach(([s, x], i) => {
        const k = pop(t, S.t0 + 0.1 + i * 0.15, 0.3);
        ctx.save(); ctx.translate(...boil(t, 20 + i, 1.5)); rr(x - 92, 400, 184, 84, 14); pfill(C.card, 0.8 * k); ctx.restore();
        txt(s, x, 455, F.title(36), C.ink, "center", k);
        arrow(x, 490, x, 620, t + i * 0.27, k, C.ink3, true, 1.1);
      });
      const bk = pop(t, Q.bus - 0.3, 0.4);
      bus(110, 970, 690, t, Math.max(bk, 0.25), true, 0.3);
      strip("= the platform's live activity feed", 540, 790, 30, C.ink, "#FFF7D6", -0.015, pop(t, Q.feed - 0.6, 0.35), F.ui(700, 30));
      const mk = pop(t, Q.feed - 0.2, 0.35);
      arrow(540, 830, 540, 885, t, mk, C.red, true, 1.4);
      ctx.save(); ctx.globalAlpha = clamp(mk); ctx.translate(...boil(t, 25, 1.5)); rr(340, 900, 400, 100, 18); pfill("#3B3F4A", 1); ctx.restore();
      txt("AI MODELS LISTEN HERE", 540, 962, F.ui(700, 30), C.yellow, "center", mk);
    },
    // 3: job 1 — fraud triage: withdrawals get scores and re-sort riskiest-first for the analyst queue
    (t, S) => {
      bus(110, 970, 410, t, 1, false);
      slots(t, 540, 0, 1);
      const rows = [["withdrawal #1", 12], ["withdrawal #2", 87], ["withdrawal #3", 34], ["withdrawal #4", 91]];
      const order = [3, 1, 2, 0];   // index in sorted (desc) list
      const sk = inOut(seg(t, Q.riskiest - 0.7, Q.riskiest + 0.1)), sc = expOut(seg(t, Q.scores - 0.1, Q.scores + 0.7));
      rows.forEach(([s, v], i) => {
        const k = pop(t, S.t0 + 0.15 + i * 0.12, 0.3), y = lerp(670 + i * 92, 670 + order[i] * 92, sk);
        ctx.save(); ctx.translate(...boil(t, 40 + i, 1.5));
        rr(140, y - 38, 500, 76, 14); pfill(C.card, 0.7 * k);
        txt(s, 170, y + 12, F.ui(700, 30), C.ink, "left", k);
        const vv = Math.round(v * sc), hot = v > 70;
        rr(520, y - 28, 100, 56, 28); ctx.globalAlpha *= clamp(k * (sc > 0.02 ? 1 : 0)); pfill(hot ? C.red : C.creamDk, 0.4, 0.05);
        txt(String(vv), 570, y + 12, F.title(36), hot ? "#FFFFFF" : C.ink, "center");
        ctx.restore();
      });
      txt("risk score", 570, 622, F.ui(600, 24), C.ink2, "center", seg(t, Q.scores - 0.2, Q.scores + 0.2));
      exampleTag(600, 1030, pop(t, Q.scores, 0.3));
      const ak = pop(t, Q.riskiest - 0.1, 0.35);
      arrow(650, 670, 720, 720, t, ak, C.red, true, 1.5);
      panel(835, 800, 230, 250, "ANALYST QUEUE", 0.03, ak, C.red);
      txt("riskiest", 835, 840, F.ui(700, 30), C.ink, "center", ak); txt("first", 835, 880, F.ui(700, 30), C.ink, "center", ak);
      check(835, 940 - 20, 0.6, C.green, seg(t, Q.riskiest + 0.1, Q.riskiest + 0.4));
    },
    // 4: job 2 — support drafts: ticket + account history in, a draft reply out, an agent approves
    (t, S) => {
      bus(110, 970, 410, t, 1, false);
      slots(t, 540, 1, 1);
      const a = pop(t, S.t0 + 0.1, 0.35);
      panel(300, 730, 340, 170, "TICKET", -0.03, a);
      txt("“Where's my", 300, 745, F.ui(700, 32), C.ink, "center", a); txt("withdrawal?”", 300, 785, F.ui(700, 32), C.ink, "center", a);
      const h = pop(t, Q.history - 0.3, 0.35);
      panel(300, 905, 340, 130, "ACCOUNT HISTORY", 0.02, h, C.teal);
      txt("1 withdrawal pending", 300, 940, F.ui(600, 26), C.ink2, "center", h);
      exampleTag(420, 975, h);
      arrow(480, 800, 600, 760, t, pop(t, Q.reads - 0.2, 0.3), C.red, true, 1.4);
      const d = pop(t, Q.reply - 0.5, 0.35);
      panel(780, 760, 330, 290, "AI DRAFT", 0.03, d, C.red);
      const ty = seg(t, Q.reply - 0.3, Q.approves);
      ctx.save(); ctx.globalAlpha = clamp(d); ctx.fillStyle = C.creamDk;
      for (let i = 0; i < 5; i++) { const wmax = 250 - (i % 2) * 50, w = wmax * clamp(ty * 5 - i); if (w > 0) ctx.fillRect(640, 680 + i * 34, w, 12); }
      ctx.restore();
      const ap = pop(t, Q.approves - 0.35, 0.35);
      ctx.save(); ctx.globalAlpha = clamp(ap); rr(625, 930, 310, 64, 32); pfill(C.green, 0.6, 0.06); ctx.restore();
      txt("✓ AGENT APPROVES", 780, 973, F.ui(700, 28), "#FFFFFF", "center", ap);
      stamp("DRAFT", 880, 880, C.red, seg(t, Q.drafts - 0.2, Q.drafts + 0.1), 0.12, 36);
    },
    // 5: job 3 — player segments: dots drift into three behaviour groups, offers clip on
    (t, S) => {
      bus(110, 970, 410, t, 1, false);
      slots(t, 540, 2, 1);
      const G = [[270, 760, C.blue, "sports, weekends"], [540, 880, C.amber, "slots, short sessions"], [800, 740, C.teal, "live tables"]];
      const g = inOut(seg(t, Q.groups - 0.2, Q.groups + 0.9));
      for (let i = 0; i < 27; i++) {
        const c = G[i % 3], x0 = 170 + rnd(i * 3.1) * 740, y0 = 640 + rnd(i * 5.7) * 360;
        const x1 = c[0] + (rnd(i * 2.3) - 0.5) * 140, y1 = c[1] + (rnd(i * 4.9) - 0.5) * 110;
        const k = pop(t, S.t0 + 0.05 + i * 0.02, 0.25), [bx, by] = boil(t, i, 3);
        ctx.save(); ctx.globalAlpha = clamp(k); ctx.beginPath(); ctx.arc(lerp(x0, x1, g) + bx, lerp(y0, y1, g) + by, 17, 0, 7);
        pfill(g > 0.3 ? c[2] : C.ink3, 0.4, 0.05); ctx.restore();
      }
      G.forEach(([x, y, col, s], i) => {
        const k = pop(t, Q.groups + 0.6 + i * 0.15, 0.3);
        ctx.save(); ctx.globalAlpha = clamp(k) * 0.9; ctx.lineWidth = 5; ctx.strokeStyle = col; ctx.setLineDash([10, 10]); ctx.beginPath(); ctx.ellipse(x, y, 110, 85, 0, 0, 7); ctx.stroke(); ctx.restore();
        strip(s, x, y + (i === 1 ? 120 : -110), 24, C.ink, C.card, (rnd(i) - 0.5) * 0.06, k, F.ui(700, 24));
        const o = pop(t, Q.offers - 0.2 + i * 0.15, 0.3);
        strip(["offer A", "offer B", "offer C"][i], x + 70, y + 60, 22, "#FFFFFF", C.red, 0.1, o, F.ui(700, 22));
      });
      exampleTag(540, 1035, pop(t, Q.groups + 0.6, 0.3));
    },
    // 6: job 4 — forecasting: traffic line + dashed forecast up to the big match; servers get added before it
    (t, S) => {
      bus(110, 970, 410, t, 1, false);
      slots(t, 540, 3, 1);
      const a = pop(t, S.t0 + 0.1, 0.35);
      panel(420, 815, 560, 370, "TRAFFIC + PAYMENTS", -0.01, a);
      const pts = [30, 34, 31, 38, 36, 42, 40, 47], fc = [47, 55, 66, 82, 100];
      const X = (i) => 170 + i * 42, Y = (v) => 980 - v * 2.4;
      ctx.save(); ctx.globalAlpha = clamp(a); ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.lineJoin = "round"; ctx.beginPath();
      pts.forEach((v, i) => (i ? ctx.lineTo(X(i), Y(v)) : ctx.moveTo(X(i), Y(v)))); ctx.stroke();
      const f = seg(t, Q.predicts - 0.1, Q.predicts + 1.2);
      ctx.strokeStyle = C.red; ctx.setLineDash([12, 12]); ctx.beginPath(); ctx.moveTo(X(7), Y(47));
      fc.forEach((v, i) => { if (i && f * (fc.length - 1) >= i - 1) { const kk = clamp(f * (fc.length - 1) - (i - 1)); ctx.lineTo(lerp(X(6 + i), X(7 + i), kk), lerp(Y(fc[i - 1]), Y(v), kk)); } });
      ctx.stroke(); ctx.setLineDash([]); ctx.restore();
      txt("forecast", 470, 800, F.ui(700, 28), C.red, "center", seg(t, Q.predicts, Q.predicts + 0.4));
      const m = pop(t, Q.match - 0.4, 0.35);
      strip("BIG MATCH", X(11) - 30, Y(100) - 30, 28, "#FFFFFF", C.red, 0.05, m, F.ui(700, 28));
      exampleTag(250, 1030, a);
      const n = 2 + Math.floor(3 * seg(t, Q.servers - 0.4, Q.servers + 0.6));
      txt("SERVERS", 830, 650, F.title(36), C.ink, "center", a);
      for (let i = 0; i < 5; i++) server(830, 950 - i * 62, 200, t, i, i < n ? a : 0.15, i >= 2);
      strip("+" + (n - 2), 900, 680, 28, "#FFFFFF", C.green, 0.08, n > 2 ? 1 : 0, F.ui(700, 28));
    },
    // 7: the turn — models drift: training distribution vs today slide apart
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.4);
      panel(540, 700, 820, 520, "WHAT THE MODEL LEARNED  vs  TODAY", 0, a);
      const d = inOut(seg(t, Q.drift - 0.2, Q.stop + 0.4)), wob = Math.sin(t * 2.2) * 8;
      bell(170, 910, 900, 430, 80, 260, C.ink3, a, true);
      bell(170, 910, 900, lerp(430, 680, d) + wob * d, lerp(80, 95, d), lerp(260, 220, d), C.red, a);
      ctx.save(); ctx.globalAlpha = clamp(a); ctx.fillStyle = C.ink2; ctx.fillRect(170, 900, 740, 5); ctx.restore();
      txt("trained on", 430, 610, F.ui(700, 28), C.ink2, "center", a);
      txt("today", lerp(430, 680, d), 650, F.ui(700, 30), C.red, "center", seg(t, Q.drift, Q.drift + 0.3));
      strip("players change", 330, 1010, 28, C.ink, C.card, -0.04, pop(t, Q.change - 0.2, 0.3), F.ui(700, 28));
      strip("fraudsters adapt", 640, 1020, 28, "#FFFFFF", C.red, 0.03, pop(t, Q.adapt - 0.2, 0.3), F.ui(700, 28));
      stamp("DRIFT", 800, 520, C.red, seg(t, Q.drift - 0.15, Q.drift + 0.15), 0.1, 56);
    },
    // 8: a drifting fraud model flags honest players; the alert screen stays quiet
    (t, S) => {
      const ids = ["#4021", "#1187", "#9330", "#2764", "#5518", "#7042"];
      ids.forEach((id, i) => {
        const x = 220 + (i % 3) * 205, y = 560 + Math.floor(i / 3) * 250, k = pop(t, S.t0 + 0.1 + i * 0.08, 0.3);
        ctx.save(); ctx.translate(...boil(t, 80 + i, 1.5));
        account(x, y, 180, 210, id, seg(t, Q.flag - 0.2 + i * 0.28, Q.flag + 0.1 + i * 0.28), k);
        ctx.restore();
      });
      exampleTag(865, 870, pop(t, S.t0 + 0.4, 0.3));
      const dk = pop(t, Q.honest - 0.2, 0.35);
      panel(865, 680, 190, 300, "TEAM", 0.03, dk, C.ink);
      txt("alerts", 865, 640, F.ui(600, 26), C.ink2, "center", dk);
      title("0", 865, 740, 90, "#FFFFFF", "center", dk);
      ctx.save(); ctx.globalAlpha = clamp(dk); ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(865, 790, 40, 12, 0, 0, Math.PI); ctx.stroke(); ctx.restore();
      stamp("NOBODY NOTICES", 540, 1015 - 60, C.red, seg(t, Q.notices - 0.2, Q.notices + 0.15), -0.06, 50);
    },
    // 9: fix 1 — human review: the model ranks, a person decides on money and accounts
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35);
      loopArrow(150, 450, 36, t, C.green, pop(t, Q.loops - 0.2, 0.3));
      strip("LOOP 1", 250, 450, 26, "#FFFFFF", C.green, -0.03, pop(t, Q.loops - 0.2, 0.3), F.ui(700, 26));
      panel(300, 750, 360, 380, "MODEL RANKS", -0.02, a, C.ink);
      [["#2764", 91], ["#9330", 74], ["#4021", 18]].forEach(([id, v], i) => {
        const k = pop(t, Q.ranks9 - 0.3 + i * 0.15, 0.3), y = 650 + i * 100;
        txt((i + 1) + ".  " + id, 160, y + 10, F.ui(700, 32), C.ink, "left", k);
        ctx.save(); ctx.globalAlpha = clamp(k); rr(370, y - 24, 90, 48, 24); pfill(v > 70 ? C.red : C.creamDk, 0.3, 0.05); ctx.restore();
        txt(String(v), 415, y + 12, F.title(32), v > 70 ? "#FFFFFF" : C.ink, "center", k);
      });
      exampleTag(300, 960, a);
      const p = pop(t, Q.person - 0.4, 0.35);
      arrow(490, 750, 590, 750, t, pop(t, Q.ranks9, 0.3), C.red, true, 1.5);
      panel(770, 750, 320, 380, "REVIEW DESK", 0.02, p, C.green);
      txt("a person", 770, 680, F.ui(700, 34), C.ink, "center", p); txt("decides", 770, 724, F.ui(700, 34), C.ink, "center", p);
      ctx.save(); ctx.globalAlpha = clamp(p); rr(640, 770, 260, 56, 28); pfill(C.green, 0.4, 0.05); rr(640, 840, 260, 56, 28); pfill(C.ink2, 0.4, 0.05); ctx.restore();
      txt("PAY OUT", 770, 808, F.ui(700, 28), "#FFFFFF", "center", p); txt("HOLD + CHECK", 770, 878, F.ui(700, 28), "#FFFFFF", "center", p);
      strip("money · accounts", 770, 985, 28, "#FFFFFF", C.red, -0.02, pop(t, Q.person + 0.3, 0.3), F.ui(700, 28));
    },
    // 10: fix 2 — monitoring: scores + false alarms tracked daily; crossing the line triggers a retrain
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35);
      loopArrow(150, 450, 36, t, C.green, a);
      strip("LOOP 2", 250, 450, 26, "#FFFFFF", C.green, -0.03, a, F.ui(700, 26));
      panel(500, 740, 720, 470, "MODEL MONITOR · DAILY", 0, a, C.ink);
      const bars = [22, 24, 21, 26, 25, 33, 41, 52], g = seg(t, Q.alarms - 0.6, Q.alarms + 1.0);
      bars.forEach((v, i) => {
        const k = clamp(g * bars.length - i + 2), h = v * 4.4 * k, x = 200 + i * 72, hot = v > 30;
        ctx.save(); ctx.globalAlpha = clamp(a); rr(x, 900 - h, 48, h, 6); pfill(hot ? C.red : C.creamDk, 0.4, 0.05); ctx.restore();
      });
      ctx.save(); ctx.globalAlpha = clamp(a); ctx.setLineDash([14, 10]); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(180, 900 - 30 * 4.4); ctx.lineTo(800, 900 - 30 * 4.4); ctx.stroke(); ctx.restore();
      txt("alert line", 190, 900 - 30 * 4.4 - 14, F.ui(600, 22), C.ink2, "left", a);
      txt("false alarms / day", 360, 590, F.ui(700, 28), C.ink, "center", pop(t, Q.alarms - 0.3, 0.3));
      txt("scores: tracked", 680, 590, F.ui(700, 26), C.ink2, "center", pop(t, Q.scores10 - 0.3, 0.3));
      exampleTag(250, 950, a);
      const r = seg(t, Q.retrain - 0.2, Q.retrain + 0.15);
      stamp("RETRAIN", 760, 690, C.red, r, 0.1, 52);
      loopArrow(880, 820, 54, t * 1.5, C.green, r);
    },
    // 11: verdict — the whole machine: bus → model ranks → human decides, looping live
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.4);
      bus(110, 970, 440, t, a, true, 0.3);
      arrow(330, 490, 330, 580, t, a, C.ink2, true, 1.3);
      panel(330, 720, 330, 260, "AI MODEL", -0.02, a, C.ink);
      title("RANKS", 330, 790, 70, C.yellow, "center", seg(t, Q.ranks11 - 0.2, Q.ranks11 + 0.1) > 0 ? 1 : 0.35);
      arrow(505, 720, 595, 720, t, a, C.red, true, 1.5);
      panel(760, 720, 320, 260, "PERSON", 0.02, a, C.green);
      title("DECIDES", 760, 790, 70, "#FFFFFF", "center", 1);
      check(880, 640, 0.8, C.green, seg(t, Q.decides - 0.1, Q.decides + 0.3));
      // the monitoring loop runs back underneath
      const ph = (t * 0.6) % 1;
      ctx.save(); ctx.globalAlpha = clamp(a); ctx.strokeStyle = C.green; ctx.lineWidth = 7; ctx.setLineDash([6, 14]); ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(760, 860); ctx.quadraticCurveTo(545, 1010, 330, 860); ctx.stroke(); ctx.setLineDash([]);
      const qx = (1 - ph) ** 2 * 760 + 2 * (1 - ph) * ph * 545 + ph * ph * 330, qy = (1 - ph) ** 2 * 860 + 2 * (1 - ph) * ph * 1010 + ph * ph * 860;
      ctx.beginPath(); ctx.arc(qx, qy, 14, 0, 7); pfill(C.yellow, 0.4, 0.05); ctx.restore();
      strip("monitor · retrain", 545, 1000, 26, "#FFFFFF", C.green, 0.02, a, F.ui(700, 26));
    },
    // 12: CTA — review checklist + save chip + comment chip
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.4);
      panel(540, 640, 800, 440, "YOUR NEXT MODEL REVIEW", -0.015, a, C.ink);
      const items = ["fraud triage", "support drafts", "player segments", "forecasting"];
      items.forEach((s, i) => {
        const x = i % 2 ? 610 : 200, y = 520 + Math.floor(i / 2) * 80;
        stepBadge(i + 1, x, y - 10, true, a);
        txt(s, x + 46, y, F.ui(700, 32), C.ink, "left", a);
      });
      ["human review on money + accounts", "drift + false-alarm monitoring"].forEach((s, i) => {
        const y = 700 + i * 66, k = seg(t, S.t0 + 0.6 + i * 0.5, S.t0 + 1.0 + i * 0.5);
        check(205, y - 10, 0.55, C.green, k);
        txt(s, 250, y, F.ui(700, 32), C.ink, "left", a);
      });
      const sk = pop(t, Q.save - 0.2, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(sk); ctx.translate(300, 930); ctx.rotate(-0.03); rr(-170, -48, 340, 96, 48); pfill(C.yellow, 1);
      bookmark(-110, 0, 1.2); txt("SAVE THIS", 25, 13, F.ui(700, 36), C.ink, "center"); ctx.restore();
      const wk = pop(t, Q.which - 0.2, 0.4), s = 1 + 0.03 * Math.sin(Math.floor(t * 12) * 0.7);
      ctx.save(); ctx.globalAlpha = clamp(wk); ctx.translate(530, 1030); ctx.rotate(0.015); ctx.scale(s, s); rr(-400, -46, 800, 92, 46); pfill(C.card, 1);
      txt("WHICH JOB WOULD YOU AUTOMATE FIRST?", 0, 12, F.ui(700, 31), C.red, "center"); ctx.restore();
      txt("18+ · educational, not gambling advice", 760, 925, F.ui(500, 22), C.ink3, "center", a);
    },
    // 13: end card
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.45);
      seal(540, 640, 210, "IT RANKS.", "A HUMAN DECIDES", t, p, 84);
      spark(250, 470, 40, t, C.yellow, p); spark(830, 830, 30, t, C.yellow, p);
      bus(160, 920, 905, t, p * 0.9, false, 0.3);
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
