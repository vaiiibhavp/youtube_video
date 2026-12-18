// Paper Cut explainer (vertical 1080x1920). Pure Canvas 2D. A cut-paper, stop-motion collage look with the creator's talking-portrait host.
// Contract: window.render(t), window.DUR, window.READY, window.EV (sound events for tools/mix.py), window.SCENES.
// Layout: paper badge + kicker strip (y 40-110) · two-line Anton headline (y 150-330; line 1 white, line 2 yellow, black outline)
// · stage (y 350-1080): one machine diagram that builds up across the reel · paper-strip captions (y ~1215)
// · the host (the creator's Lottie character, bottom centre, from y ~1380 down). Backgrounds per scene: "cream", "rose" (turn + verdict), "terra" (end card).
// This reel: same offer for a $10 and a $10,000 depositor? Player segmentation + offer engine (creator request, 2026-12-29). Illustrative values on screen are labelled "example".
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
  const KICKER = "PLAYER CRM";
  const HEAD = [
    ["$10 OR $10,000.", "SAME OFFER?"], ["4 SYSTEMS.", "1 CHECK TEAMS SKIP."], ["STEP 1:", "THE EVENT STREAM."],
    ["STEP 2:", "THE PLAYER PROFILE."], ["STEP 3:", "SEGMENTS."], ["STEP 4:", "THE OFFER ENGINE."],
    ["SAME BUDGET.", "DIFFERENT OFFERS."], ["WHERE IT BREAKS:", "BIG ISN'T ALWAYS SAFE."], ["THE FIX:", "GATES BEFORE VIP."],
    ["SKIP THE GATES?", "A$185M."], ["THEN PROVE IT:", "A CONTROL GROUP."],
    ["FIT THE PLAYER.", "NOT THE TEMPLATE."], ["RUNNING CRM?", "SAVE THIS."], ["$10 OR $10,000.", "SAME OFFER?"]
  ];
  const BGS = ["cream", "cream", "cream", "cream", "cream", "cream", "cream", "rose", "cream", "cream", "cream", "rose", "cream", "terra"];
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
  // nth word (0-based) in line i matching a prefix
  const wn = (i, word, nth = 0) => { const ws = lines[i].words.filter((x) => x.w.toLowerCase().startsWith(word.toLowerCase())); return ws[nth] ? ws[nth].t0 : lines[i].t0 + lines[i].d * 0.5; };
  const Q = {};
  Q.ten = wt(0, "Ten", 0.05); Q.thousand = wt(0, "thousand", 0.25); Q.same0 = wt(0, "Same", 0.4); Q.budget = wt(0, "budget", 0.75); Q.leaks = wt(0, "leaks", 0.9);
  Q.four = wt(1, "four", 0.3); Q.check1 = wt(1, "check", 0.75); Q.skip = wt(1, "skip", 0.95);
  Q.stream = wt(2, "stream", 0.2); Q.deposit2 = wt(2, "deposit", 0.4); Q.bet2 = wt(2, "bet", 0.5); Q.login = wt(2, "login", 0.6); Q.event2 = wt(2, "event", 0.75); Q.linked = wt(2, "linked", 0.85);
  Q.profile = wt(3, "profile", 0.15); Q.size = wt(3, "size", 0.4); Q.often = wt(3, "often", 0.55); Q.games = wt(3, "games", 0.7); Q.use = wt(3, "use", 0.95);
  Q.segs = wt(4, "Segments", 0.15); Q.model = wt(4, "model", 0.35); Q.new4 = wt(4, "new", 0.6); Q.casual = wt(4, "casual", 0.7); Q.high = wt(4, "high", 0.8); Q.hunter = wt(4, "hunter", 0.95);
  Q.engine = wt(5, "engine", 0.2); Q.picks = wt(5, "picks", 0.35); Q.cap = wt(5, "cap", 0.65); Q.wager = wt(5, "wagering", 0.8); Q.attached = wt(5, "attached", 0.95);
  Q.small = wt(6, "small", 0.25); Q.reload = wt(6, "reload", 0.4); Q.highv = wt(6, "high", 0.55); Q.host6 = wt(6, "host", 0.8); Q.bonus6 = wt(6, "bonus", 0.95);
  Q.breaks = wt(7, "breaks", 0.1); Q.big = wt(7, "big", 0.2); Q.happy = wt(7, "happy", 0.4); Q.chasing = wt(7, "chasing", 0.65); Q.unknown = wt(7, "unknown", 0.85); Q.source7 = wt(7, "source", 0.95);
  Q.gates = wt(8, "gates", 0.2); Q.rg = wt(8, "responsible", 0.35); Q.sof = wt(8, "source-of-funds", 0.6); Q.vip = wt(8, "VIP", 0.9);
  Q.skip9 = wt(9, "Skip", 0.1); Q.entain = wt(9, "Entain", 0.45); Q.pay = wt(9, "pay", 0.6); Q.a185 = wt(9, "A$185", 0.75); Q.aus = wt(9, "Australia", 0.95);
  Q.prove = wt(10, "prove", 0.1); Q.hold = wt(10, "Hold", 0.3); Q.control = wt(10, "control", 0.5); Q.compare = wt(10, "compare", 0.7); Q.earns = wt(10, "earns", 0.95);
  Q.ten11 = lines[11].t0; Q.fits = wt(11, "fits", 0.6); Q.template = wt(11, "template", 0.95);
  Q.running = lines[12].t0; Q.save = wt(12, "Save", 0.3); Q.which = wt(12, "Which", 0.65); Q.below = wt(12, "below", 0.95);
  Q.last = lines[13].t0; Q.offer13 = wt(13, "offer", 0.9);

  // ---------- sound events for the mix ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  SCN.forEach((k) => { if (k && k !== 7 && k !== 11 && k !== 13) ev(sceneStart(k), "whoosh"); });
  ev(0.05, "rise", { dur: 1.0 }); ev(0.2, "pop"); ev(Q.thousand, "pop"); ev(Q.same0, "stamp"); ev(Q.leaks, "grains", { dur: 0.8 });
  for (let i = 0; i < 4; i++) ev(Q.four - 0.2 + i * 0.2, "tick"); ev(Q.check1, "alert");
  ev(Q.stream, "pop"); ev(Q.deposit2, "tick"); ev(Q.bet2, "tick"); ev(Q.login, "tick"); ev(Q.linked, "snap");
  ev(Q.profile, "pop"); ev(Q.size, "tick"); ev(Q.often, "tick"); ev(Q.games, "tick"); ev(Q.use, "chime");
  ev(Q.segs, "pop"); ev(Q.model, "drawer"); ev(Q.new4, "tick"); ev(Q.casual, "tick"); ev(Q.high, "tick"); ev(Q.hunter, "stamp");
  ev(Q.engine, "pop"); ev(Q.picks, "rise", { dur: 0.6 }); ev(Q.cap, "lock"); ev(Q.wager, "lock");
  ev(Q.reload, "pop"); ev(Q.host6, "chime");
  ev(lines[7].t0 - 0.7, "freeze", { dur: 0.7 }); ev(Q.breaks, "hit"); ev(Q.chasing, "alert"); ev(Q.unknown, "alarm");
  ev(Q.gates, "pop"); ev(Q.rg, "lock"); ev(Q.sof, "lock"); ev(Q.vip, "chime");
  ev(Q.skip9, "hit"); ev(Q.a185, "stamp");
  ev(Q.hold, "drawer"); ev(Q.control, "pop"); ev(Q.compare, "rise", { dur: 0.8 }); ev(Q.earns, "chime");
  ev(lines[11].t0 - 0.7, "freeze", { dur: 0.7 }); ev(Q.ten11, "hit"); ev(Q.fits, "snap"); ev(Q.template, "chime");
  ev(Q.save, "snap"); ev(Q.which, "pop");
  ev(Q.last, "whoosh"); ev(Q.offer13, "chord");
  window.EV = EV.sort((a, b) => a.t - b.t);
  window.SCENES = SCN.map((k) => ({ k, t0: +sceneStart(k).toFixed(3), t1: +sceneEnd(k).toFixed(3) }));

  const SURPRISE = [Q.same0, Q.unknown, Q.a185];
  const QUESTION = [[Q.same0 - 0.2, Q.budget - 0.2], [Q.running - 0.1, Q.save - 0.2], [Q.which - 0.1, lines[12].t1 + 0.2], [Q.last + 0.6, Q.offer13 + 0.8]];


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
  const CAP = { y: 1330, maxW: 940 };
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

  // ---------- the host: the creator's talking-portrait rig (film/portrait.js, from lipsync_kit_1.zip) ----------
  // Per-frame visemes, blinks, gaze, brows, head sway and breathing come from tools/mouth.py, which runs the
  // kit's own analysis (tools/lipsync_kit.py) on the voiceover. Drawn at 0.75 of the rig size (80% of the old host's height).
  const PR = window.PORTRAIT, PM = window.PORTRAIT_MOTION;
  const PIMG = {}, PLOAD = Object.entries(PR.assets).map(([id, src]) => new Promise((res) => { const im = new Image(); im.onload = () => res(); im.onerror = () => res(); im.src = src; PIMG[id] = im; }));
  const PS = 0.75, PCX = 345, PHEAD = [346, 190];
  const PL = {}; PR.layers.forEach((l) => (PL[l.ind] = l));
  const PC = document.createElement("canvas"); PC.width = PR.W; PC.height = PR.H; const pc = PC.getContext("2d");
  const SC = document.createElement("canvas"); SC.width = PR.W; SC.height = PR.H; const sc = SC.getContext("2d");
  const PGRAIN = pc.createPattern(GRAIN_C, "repeat");
  const SHIRT = "#" + PR.layers.find((l) => l.nm === "shirt_color").fill.map((v) => Math.round(v * 255).toString(16).padStart(2, "0")).join("");
  const pv = (arr, f) => (arr ? arr[Math.max(0, Math.min(arr.length - 1, f))] : 0);
  function pLocal(l, f) {
    let [px, py] = l.p, [sx, sy] = l.s, r = l.r || 0;
    const nm = l.nm;
    if (PM) {
      if (nm.startsWith("eye_left") || nm.startsWith("eye_right") || nm.startsWith("eye_matte")) sy = 100 * pv(PM.blink, f);
      if (nm.startsWith("iris")) { px += pv(PM.gx, f); py += pv(PM.gy, f); }
      if (nm.startsWith("brow")) py -= pv(PM.brow, f);
      if (nm === "head") { r = pv(PM.rot, f); px += pv(PM.hx, f) * 0.3; py += pv(PM.hy, f); }
      if (nm === "neck") r = pv(PM.neck_r, f);
      if (nm === "BODY") { const b = pv(PM.breath, f); sx = 100 + 0.4 * b; sy = 100 + b; }
      if (nm === "hair") r = 0.4 * (pv(PM.rot, f - 3) - pv(PM.rot, f));
    }
    return new DOMMatrix().translate(px, py).rotate(r).scale(sx / 100, sy / 100).translate(-l.a[0], -l.a[1]);
  }
  function pWorld(l, f) { const m = pLocal(l, f); return l.parent ? pWorld(PL[l.parent], f).multiply(m) : m; }
  function pPath(c, path) {
    const v = path.v, I = path.i, O = path.o; c.beginPath(); c.moveTo(v[0][0], v[0][1]);
    for (let k = 1; k <= v.length; k++) { const a = v[k - 1], b = v[k % v.length], o = O[k - 1], i = I[k % v.length];
      c.bezierCurveTo(a[0] + o[0], a[1] + o[1], b[0] + i[0], b[1] + i[1], b[0], b[1]); }
    c.closePath();
  }
  function portrait(f) {
    const vis = PM ? PM.vis[Math.max(0, Math.min(PM.vis.length - 1, f))] || "X" : "X";
    pc.setTransform(1, 0, 0, 1, 0, 0); pc.clearRect(0, 0, PR.W, PR.H);
    const order = PR.layers.slice().reverse();
    for (const l of order) {
      if (l.hd || l.td || l.ty === 3 || l.nm === "background" || l.nm === "shirt_photo") continue;
      if (l.nm.startsWith("mouth_") && l.nm !== "mouth_" + vis) continue;
      const matte = l.tt ? PL[l.ind - 1] : null;
      if (l.nm === "shirt_color") {        // alpha matte: shirt colour only where shirt_matte is opaque
        sc.setTransform(1, 0, 0, 1, 0, 0); sc.clearRect(0, 0, PR.W, PR.H); sc.globalCompositeOperation = "source-over";
        sc.setTransform(pWorld(matte, f)); sc.drawImage(PIMG[matte.ref], 0, 0);
        sc.setTransform(1, 0, 0, 1, 0, 0); sc.globalCompositeOperation = "source-in"; sc.fillStyle = SHIRT; sc.fillRect(0, 0, PR.W, PR.H);
        sc.globalCompositeOperation = "source-over"; pc.setTransform(1, 0, 0, 1, 0, 0); pc.drawImage(SC, 0, 0); continue;
      }
      const im = PIMG[l.ref]; if (!im) continue;
      pc.save();
      if (matte && matte.path) { pc.setTransform(pWorld(matte, f)); pPath(pc, matte.path); pc.clip(); }
      pc.setTransform(pWorld(l, f)); pc.drawImage(im, 0, 0);
      pc.restore();
    }
    pc.setTransform(1, 0, 0, 1, 0, 0); pc.globalCompositeOperation = "source-atop"; pc.globalAlpha = 0.08; pc.fillStyle = PGRAIN; pc.fillRect(0, 0, PR.W, PR.H);
    pc.globalCompositeOperation = "source-over"; pc.globalAlpha = 1;
  }
  function host(t) {
    const f = Math.floor(t * ((PM && PM.fps) || 30));
    portrait(f);
    let showQ = false; for (const [a, b] of QUESTION) if (t >= a && t <= b) showQ = true;
    const ox = 540 - PCX * PS, oy = 1920 - PR.H * PS + 2;
    ctx.save();
    ctx.shadowColor = "rgba(45,22,10,0.35)"; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8; ctx.shadowOffsetX = 3;
    ctx.drawImage(PC, ox, oy, PR.W * PS, PR.H * PS);
    ctx.restore();
    const hx = ox + PHEAD[0] * PS, hy = oy + PHEAD[1] * PS;
    let sp = 0; for (const s of SURPRISE) sp = Math.max(sp, seg(t, s, s + 0.12) * (1 - seg(t, s + 0.9, s + 1.2)));
    if (sp > 0) for (let i = 0; i < 8; i++) {
      const a = -Math.PI / 2 + (i - 3.5) * 0.36 + (i > 3 ? 0.3 : -0.3), r0 = 150 + 6 * Math.sin(Math.floor(t * 12) + i), r1 = r0 + 36 * sp;
      ctx.save(); ctx.translate(hx + Math.cos(a) * (r0 + r1) / 2, hy + Math.sin(a) * (r0 + r1) / 2); ctx.rotate(a);
      rr(-(r1 - r0) / 2, -5, r1 - r0, 10, 4); pfill(C.red, 0.3, 0.05); ctx.restore();
    }
    if (showQ) {
      const k = 1 + 0.06 * Math.sin(Math.floor(t * 12) * 0.9);
      ctx.save(); ctx.translate(hx + 150, hy - 120); ctx.rotate(0.12); ctx.scale(k, k);
      ctx.beginPath(); ctx.arc(0, 0, 44, 0, 7); pfill(C.yellow, 0.6, 0.06);
      txt("?", 0, 26, F.title(74), C.ink, "center"); ctx.restore();
    }
  }
  window.PORTRAIT_READY = Promise.all(PLOAD);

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



  // ---------- case-board props for this story ----------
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
  // the case timeline: four dated boxes; lit = current (earlier done, later greyed); q = show "?"
  const SLOT_X = [195, 425, 655, 885], SLOTS = [["EVENTS", "stream"], ["PROFILE", "per player"], ["SEGMENTS", "groups"], ["OFFERS", "engine"]];
  function slots(t, y, lit, a = 1, show = [1, 1, 1, 1], q = false) {
    if (a <= 0) return;
    SLOTS.forEach(([h, s], i) => {
      const k = clamp(show[i]) * a; if (k <= 0) return;
      const on = i === lit || lit === 9, done = i < lit;
      ctx.save(); ctx.globalAlpha *= k * (on || done ? 1 : 0.55);
      ctx.save(); ctx.translate(...boil(t, 300 + i, on ? 2 : 1));
      rr(SLOT_X[i] - 100, y - 50, 200, 100, 14); pfill(on ? "#FFF7D6" : C.card, on ? 1 : 0.6);
      if (on) { ctx.lineWidth = 5; ctx.strokeStyle = C.red; rr(SLOT_X[i] - 100, y - 50, 200, 100, 14); ctx.stroke(); }
      title(q ? "?" : h, SLOT_X[i] + 8, y + 4, q ? 44 : 38, on ? C.yellow : "#FFFFFF", "center", 1, 170);
      txt(q ? "" : s, SLOT_X[i] + 8, y + 36, F.ui(600, 22), C.ink2, "center");
      ctx.restore();
      ctx.restore();
      stepBadge(i + 1, SLOT_X[i] - 96, y - 46, on || done, k);
      if (i < 3) { ctx.save(); ctx.globalAlpha *= k * 0.8; poly([[SLOT_X[i] + 104, y - 10], [SLOT_X[i] + 114, y], [SLOT_X[i] + 104, y + 10]]); pfill(C.ink2, 0.2, 0.02); ctx.restore(); }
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
  // a ballot paper: question + YES / NO boxes; tick 0..1 draws the NO tick
  function ballot(cx, cy, w, h, rot, q, tick, a = 1, seed = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, 6); pfill("#FFFFFF", 1);
    ctx.fillStyle = C.ink; ctx.fillRect(-w / 2, -h / 2, w, 16);
    txt("OFFICIAL BALLOT", 0, -h / 2 + 56, F.ui(700, Math.round(w * 0.07)), C.ink2, "center");
    q.forEach((s, i) => txt(s, 0, -h / 2 + 108 + i * Math.round(w * 0.085), F.title(Math.round(w * 0.085)), C.ink, "center"));
    const by = h / 2 - h * 0.26;
    [["YES", -w * 0.22], ["NO", w * 0.22]].forEach(([s, x]) => {
      ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.strokeRect(x - w * 0.16, by - w * 0.07, w * 0.12, w * 0.12);
      txt(s, x + w * 0.04, by + w * 0.03, F.ui(700, Math.round(w * 0.08)), C.ink, "left");
    });
    if (tick > 0) { ctx.save(); ctx.translate(w * 0.12, by - w * 0.01); check(0, 0, w * 0.0035, C.red, tick); ctx.restore(); }
    ctx.restore();
  }
  // a courthouse made of paper: pediment, columns, label
  function court(cx, cy, w, label, sub, t, a = 1, hot = false, seed = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.translate(...boil(t, 700 + seed, hot ? 3 : 1.2));
    const h = w * 0.7;
    poly([[-w / 2 - 10, -h * 0.28], [0, -h / 2 - 20], [w / 2 + 10, -h * 0.28]]); pfill(hot ? C.red : C.ink2, 0.8);
    rr(-w / 2, -h * 0.28, w, 22, 4); pfill(C.card2, 0.4);
    for (let i = 0; i < 5; i++) { rr(-w / 2 + 14 + i * (w - 28) / 5 + 6, -h * 0.28 + 30, (w - 28) / 5 - 22, h * 0.5, 6); pfill(C.card, 0.5); }
    rr(-w / 2 - 12, h * 0.28, w + 24, 34, 6); pfill(hot ? C.red : C.ink2, 0.6);
    txt(label, 0, h * 0.28 + 26, F.ui(700, Math.round(Math.min(26, w * 0.11))), "#FFFFFF", "center");
    if (sub) txt(sub, 0, h * 0.28 + 70, F.ui(600, 22), C.ink2, "center");
    ctx.restore();
  }
  // an app card (no logos: a coloured tile + the name in plain text)
  function app(cx, cy, name, color, t, a = 1, rot = 0, seed = 0, w = 250) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot); ctx.translate(...boil(t, 800 + seed, 1.4));
    rr(-w / 2, -60, w, 120, 18); pfill(C.card, 1);
    rr(-w / 2 + 16, -40, 80, 80, 18); pfill(color, 0.4);
    txt("YES", -w / 2 + 56, -4, F.ui(700, 20), "#FFFFFF", "center"); txt("NO", -w / 2 + 56, 24, F.ui(700, 20), "rgba(255,255,255,0.7)", "center");
    let px = 30; while (px > 18 && measure(name, F.ui(700, px)) > w - 120) px -= 1;
    txt(name, -w / 2 + 108, 0, F.ui(700, px), C.ink, "left");
    txt("prediction app", -w / 2 + 108, 30, F.ui(600, 18), C.ink2, "left");
    ctx.restore();
  }
  // balance scales; tilt -1..1 (negative = left pan down)
  function scales(cx, cy, s, tilt, lA, lB, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.scale(s, s);
    rr(-12, -150, 24, 260, 8); pfill(C.ink2, 0.6); rr(-90, 100, 180, 30, 10); pfill(C.ink2, 0.6);
    ctx.save(); ctx.translate(0, -140); ctx.rotate(tilt * 0.22);
    rr(-260, -9, 520, 18, 9); pfill(C.ink, 0.5);
    [[-240, lA, C.red], [240, lB, C.teal]].forEach(([x, l, col]) => {
      ctx.save(); ctx.translate(x, 0); ctx.rotate(-tilt * 0.22);
      ctx.strokeStyle = C.ink2; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-70, 110); ctx.moveTo(0, 0); ctx.lineTo(70, 110); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, 112, 100, 22, 0, 0, Math.PI); pfill(C.amber, 0.6);
      strip(l, 0, 80, 34, "#FFFFFF", col, 0, 1, F.ui(700, 34));
      ctx.restore();
    });
    ctx.restore(); ctx.restore();
  }
  // a horizontal vote bar (label, fraction)
  function vbar(x, y, w, frac, label, color, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    rr(x, y - 22, w, 44, 10); pfill(C.card2, 0, 0.04);
    if (frac > 0) { rr(x, y - 22, Math.max(20, w * frac), 44, 10); pfill(color, 0.3, 0.05); }
    ctx.restore();
    txt(label, x - 16, y + 10, F.ui(700, 28), C.ink, "right", a);
  }
  function bubble(cx, cy, w, s, color, a = 1, ink = C.red) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy);
    rr(-w / 2, -44, w, 88, 44); pfill(C.card, 1);
    poly([[-w / 2 + 50, 36], [-w / 2 + 30, 70], [-w / 2 + 90, 40]]); pfill(C.card, 0);
    txt(s, 0, 12, F.ui(700, 31), ink, "center");
    ctx.restore();
  }
  const xmark = (cx, cy, s, k) => cross(cx, cy, s, k);
  // a player card: phone-ish card with a deposit amount
  function playerCard(cx, cy, label, amt, t, a = 1, rot = 0, seed = 0, hot = false) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot); ctx.translate(...boil(t, 950 + seed, hot ? 3 : 1.2));
    rr(-150, -105, 300, 210, 18); pfill(hot ? "#FBE0D8" : C.card, 1);
    if (hot) { ctx.lineWidth = 5; ctx.strokeStyle = C.red; rr(-150, -105, 300, 210, 18); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(-95, -55, 28, 0, 7); ctx.fillStyle = C.creamDk; ctx.fill();
    txt(label, -55, -46, F.ui(700, 26), C.ink2, "left");
    txt("deposit", 0, 10, F.ui(600, 22), C.ink2, "center");
    title(amt, 0, 82, 66, C.yellow, "center", 1, 270);
    ctx.restore();
  }
  // an offer ticket (paper coupon)
  function offer(cx, cy, w, l1, l2, t, a = 1, rot = 0, color = C.yellow, seed = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot); ctx.translate(...boil(t, 980 + seed, 1.2));
    rr(-w / 2, -55, w, 110, 12); pfill(color, 0.9);
    ctx.setLineDash([8, 8]); ctx.strokeStyle = "rgba(0,0,0,0.35)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-w / 2 + 70, -48); ctx.lineTo(-w / 2 + 70, 48); ctx.stroke(); ctx.setLineDash([]);
    txt("%", -w / 2 + 35, 16, F.title(46), C.ink, "center");
    txt(l1, 35, -6, F.ui(700, 30), C.ink, "center"); if (l2) txt(l2, 35, 30, F.ui(600, 22), C.ink2, "center");
    ctx.restore();
  }
  // a gate (barrier) with a label; open 0..1
  function gate(cx, cy, label, open, t, a = 1, bad = false) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    rr(cx - 12, cy - 70, 24, 140, 8); pfill(C.ink2, 0.5);
    ctx.save(); ctx.translate(cx, cy - 50); ctx.rotate(-open * 1.3); rr(0, -12, 150, 24, 8); pfill(bad ? C.red : C.yellow, 0.4); ctx.restore();
    strip(label, cx, cy + 100, 26, "#FFFFFF", C.ink, 0, 1, F.ui(700, 26));
    ctx.restore();
  }
  function bell(cx, cy, s, t, color = C.red, a = 1, shake = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(Math.sin(t * 40) * 0.18 * shake); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(-30, 18); ctx.quadraticCurveTo(-28, -34, 0, -36); ctx.quadraticCurveTo(28, -34, 30, 18); ctx.lineTo(38, 26); ctx.lineTo(-38, 26); ctx.closePath(); pfill(color, 0.5, 0.05);
    ctx.beginPath(); ctx.arc(0, 32, 9, 0, 7); pfill(color, 0.3, 0.05);
    ctx.restore();
  }
  function bookmark(cx, cy, s, color = C.red) { ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); poly([[-14, -20], [14, -20], [14, 20], [0, 9], [-14, 20]]); pfill(color, 0.3, 0.04); ctx.restore(); }
  const REFT = "how it works: UKGC high-value customer guidance · CRM / bonus-engine docs";

  // ---------- scenes (one per voice line) ----------
  const scenes = [
    // 0: hook — $10 player and $10,000 player both get the same offer; the budget leaks
    (t, S) => {
      playerCard(250, 530, "PLAYER A", "$10", t, 1, -0.04, 1);
      playerCard(830, 530, "PLAYER B", "$10,000", t, Math.max(0.6, pop(t, 0.3, 0.3)), 0.04, 2);
      const ok = Math.max(0.5, pop(t, Q.same0 - 0.4, 0.35));
      offer(250, 760, 300, "100% BONUS", "up to $100", t, ok, 0.03, C.yellow, 1);
      offer(830, 760, 300, "100% BONUS", "up to $100", t, ok, -0.03, C.yellow, 2);
      arrow(250, 640, 250, 700, t, ok, C.ink2, false); arrow(830, 640, 830, 700, t, ok, C.ink2, false);
      stamp("SAME OFFER", 540, 650, C.red, seg(t, Q.same0 - 0.05, Q.same0 + 0.25), -0.08, 54);
      const bk = Math.max(0.5, pop(t, Q.budget - 0.3, 0.3));
      ctx.save(); ctx.globalAlpha = bk; ctx.translate(...boil(t, 7, 1.5)); rr(440, 880, 200, 140, 18); pfill(C.card, 1); ctx.restore();
      txt("BONUS", 540, 935, F.ui(700, 26), C.ink, "center", bk); txt("BUDGET", 540, 970, F.ui(700, 26), C.ink, "center", bk);
      for (let i = 0; i < 4; i++) { const ph = (t * 0.8 + i / 4) % 1; coin(540 + (i - 1.5) * 30, 1030 + ph * 50, 16, "$", C.yellow, C.ink, bk * (1 - ph)); }
      exampleTag(830, 870, 1);
    },
    // 1: promise — four system boxes greyed with "?", plus the check teams skip
    (t, S) => {
      slots(t, 450, -1, 1, [0, 1, 2, 3].map((i) => pop(t, S.t0 + 0.05 + i * 0.18, 0.3)), true);
      const b = Math.max(0.4 * pop(t, S.t0 + 0.2, 0.3), pop(t, Q.check1 - 0.3, 0.35));
      ctx.save(); ctx.translate(...boil(t, 12, 2)); ctx.globalAlpha = clamp(b);
      ctx.setLineDash([18, 12]); ctx.lineWidth = 6; ctx.strokeStyle = C.red; rr(200, 620, 680, 300, 24); ctx.stroke(); ctx.setLineDash([]);
      txt("THE CHECK", 540, 740, F.title(80), C.red, "center"); txt("most teams skip", 540, 810, F.ui(700, 36), C.ink2, "center");
      ctx.restore();
      gate(300, 770, "?", 0, t, 0);
      stamp("SKIPPED", 540, 880, C.red, seg(t, Q.skip - 0.1, Q.skip + 0.2), -0.05, 44);
    },
    // 2: step 1 — event stream: deposit, bet, login chips flow from the phone into the stream
    (t, S) => {
      slots(t, 430, 0, 1);
      const a = pop(t, S.t0 + 0.1, 0.35);
      phone(190, 760, 200, 360, -0.04, a, (w, h) => { txt("PLAYER", 0, -h / 2 + 70, F.ui(700, 20), C.ink2, "center"); rr(-w / 2 + 18, -40, w - 36, 60, 12); pfill(C.green, 0.3, 0.05); txt("DEPOSIT", 0, -2, F.ui(700, 22), "#FFFFFF", "center"); });
      ctx.save(); ctx.translate(...boil(t, 21, 1)); rr(320, 700, 600, 120, 60); pfill(C.ink2, 0.8); ctx.restore();
      txt("EVENT STREAM", 860, 690, F.ui(700, 24), C.ink, "right", a);
      const EVS = [["deposit", Q.deposit2], ["bet", Q.bet2], ["login", Q.login], ["bet", Q.login + 0.4], ["deposit", Q.login + 0.8]];
      for (let i = 0; i < 8; i++) { const ph = (t * 0.35 + i / 8) % 1, e = EVS[i % 5]; chip(e[0], lerp(340, 900, ph), 760, a * clamp(Math.sin(ph * Math.PI) * 3) * (t > e[1] - 0.3 || i > 4 ? 1 : 0.35), i % 3 === 0 ? C.yellow : C.card, C.ink, 0, 26); }
      const lk = pop(t, Q.linked - 0.4, 0.3);
      ctx.save(); ctx.translate(...boil(t, 22, 1.2)); panel(640, 950, 520, 140, "ONE EVENT", 0.01, Math.max(0.45 * a, lk), C.ink); ctx.restore();
      txt("type: deposit · amount · player_id 4821", 640, 1000, F.ui(700, 24), C.ink, "center", Math.max(0.45 * a, lk));
      exampleTag(860, 1030, lk);
    },
    // 3: step 2 — the player profile fills: deposit size, frequency, games, bonus use
    (t, S) => {
      slots(t, 430, 1, 1);
      const a = pop(t, S.t0 + 0.1, 0.35);
      ctx.save(); ctx.translate(...boil(t, 31, 1.2)); panel(540, 770, 760, 520, "PLAYER PROFILE · player 4821", -0.01, a, C.teal); ctx.restore();
      ctx.beginPath(); ctx.arc(250, 600, 40, 0, 7); ctx.fillStyle = C.creamDk; ctx.fill();
      [["deposit size", Q.size, 0.35, C.green], ["how often", Q.often, 0.6, C.blue], ["games", Q.games, 0.8, C.amber], ["bonus use", Q.use, 0.9, C.red]].forEach(([l, q, f, col], i) => {
        const k = expOut(seg(t, q - 0.4, q + 0.4)), y = 700 + i * 80;
        vbar(420, y, 440, f * k, l, col, Math.max(0.4 * a, pop(t, q - 0.4, 0.3)));
      });
      exampleTag(820, 600, a);
      txt("one record per player", 330, 605, F.ui(700, 26), C.ink2, "left", a);
    },
    // 4: step 3 — segments: player dots sort into four buckets
    (t, S) => {
      slots(t, 430, 2, 1);
      const a = pop(t, S.t0 + 0.1, 0.35);
      const B = [["NEW", Q.new4, C.blue], ["CASUAL", Q.casual, C.green], ["HIGH VALUE", Q.high, C.amber], ["BONUS HUNTER", Q.hunter, C.red]];
      const mk = expOut(seg(t, Q.model - 0.2, Q.hunter + 0.3));
      ctx.save(); ctx.translate(...boil(t, 41, 1.2)); rr(400, 540, 280, 90, 16); pfill(C.ink, 0.8); ctx.restore();
      txt("RULES / MODEL", 540, 598, F.ui(700, 28), C.yellow, "center", a);
      for (let i = 0; i < 16; i++) { const b = i % 4, x0 = 160 + (i * 53) % 760, y0 = 500, x1 = 210 + b * 220 + ((i >> 2) - 1.5) * 26, y1 = 900;
        const k = clamp((mk * 1.3) - i * 0.02), x = lerp(x0, x1, k), y = lerp(y0, y1, k) - Math.sin(k * Math.PI) * 60;
        ctx.save(); ctx.globalAlpha = a * (y < 640 && k < 0.2 ? 0.5 : 1); ctx.beginPath(); ctx.arc(x, y, 14, 0, 7); pfill(k > 0.6 ? B[b][2] : C.ink3, 0.3, 0.04); ctx.restore(); }
      B.forEach(([l, q, col], i) => { const k = Math.max(0.45 * a, pop(t, q - 0.3, 0.3)), x = 210 + i * 220;
        ctx.save(); ctx.globalAlpha = clamp(k); rr(x - 95, 860, 190, 140, 14); pfill(C.card, 0.6); ctx.restore();
        strip(l, x, 1030, i === 3 ? 22 : 24, "#FFFFFF", col, 0, k, F.ui(700, i === 3 ? 22 : 24)); });
    },
    // 5: step 4 — offer engine: segment in, offer out, with a cost cap and wagering rules
    (t, S) => {
      slots(t, 430, 3, 1);
      const a = pop(t, S.t0 + 0.1, 0.35);
      ["NEW", "CASUAL", "HIGH VALUE", "BONUS HUNTER"].forEach((s, i) => chip(s, 170, 580 + i * 80, a, [C.blue, C.green, C.amber, C.red][i], "#FFFFFF", 0, 22));
      ctx.save(); ctx.translate(...boil(t, 51, 1.2)); rr(330, 560, 300, 300, 24); pfill(C.ink, 1); ctx.restore();
      txt("OFFER", 480, 680, F.title(56), C.yellow, "center", a); txt("ENGINE", 480, 740, F.title(56), C.yellow, "center", a);
      for (let i = 0; i < 4; i++) arrow(260, 580 + i * 80, 320, 660 + i * 20, t + i * 0.2, a * 0.8, C.ink2, false);
      chip("cost cap", 400, 900, Math.max(0.45 * a, pop(t, Q.cap - 0.3, 0.3)), C.yellow, C.ink, -0.03, 28);
      chip("wagering rules", 570, 960, Math.max(0.45 * a, pop(t, Q.wager - 0.3, 0.3)), C.yellow, C.ink, 0.03, 28);
      const ok = pop(t, Q.picks - 0.3, 0.35);
      arrow(640, 710, 700, 710, t, ok, C.ink2, true, 1.4);
      offer(830, 610, 230, "welcome", "new", t, ok, 0.02, C.card, 1);
      offer(830, 730, 230, "free spins", "casual", t, pop(t, Q.picks, 0.3), -0.02, C.card, 2);
      offer(830, 850, 230, "host call", "high value", t, pop(t, Q.picks + 0.3, 0.3), 0.02, C.card, 3);
      exampleTag(830, 940, ok);
    },
    // 6: payoff — the $10 player gets a small reload; the high-value player gets a personal host
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35);
      playerCard(250, 560, "PLAYER A", "$10", t, a, -0.03, 1);
      playerCard(830, 560, "PLAYER B", "$10,000", t, a, 0.03, 2);
      offer(250, 820, 300, "small reload", "low cost", t, Math.max(0.4 * a, pop(t, Q.reload - 0.3, 0.3)), 0.03, C.yellow, 4);
      offer(830, 820, 300, "personal host", "no bonus", t, Math.max(0.4 * a, pop(t, Q.host6 - 0.3, 0.3)), -0.03, C.green, 5);
      check(390, 760, 0.6, C.green, seg(t, Q.reload, Q.reload + 0.3)); check(970, 760, 0.6, C.green, seg(t, Q.bonus6 - 0.2, Q.bonus6 + 0.1));
      exampleTag(540, 990, a);
    },
    // 7: the turn — a big deposit with warning tags: chasing losses? unknown source?
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35);
      playerCard(540, 600, "PLAYER B", "$10,000", t, a, -0.02, 3, t > Q.happy);
      strip("a happy customer?", 540, 760, 32, C.ink, C.card, 0.02, pop(t, Q.happy - 0.3, 0.3), F.ui(700, 32));
      const ck = pop(t, Q.chasing - 0.3, 0.3), uk = pop(t, Q.unknown - 0.3, 0.3);
      ctx.save(); ctx.translate(300, 880); ctx.rotate(-0.05); ctx.translate(...boil(t, 71, ck > 0.9 ? 3 : 0)); strip("chasing losses?", 0, 0, 36, "#FFFFFF", C.red, 0, ck, F.ui(700, 36)); ctx.restore();
      ctx.save(); ctx.translate(760, 960); ctx.rotate(0.05); ctx.translate(...boil(t, 72, uk > 0.9 ? 3 : 0)); strip("unknown source?", 0, 0, 36, "#FFFFFF", C.red, 0, uk, F.ui(700, 36)); ctx.restore();
      bell(800, 470, 0.8, t, C.red, Math.max(ck, uk), 1);
    },
    // 8: the fix — gates before any VIP offer: RG check, then source of funds
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35);
      ctx.save(); ctx.translate(...boil(t, 81, 1.2)); rr(80, 560, 200, 200, 20); pfill(C.ink, 1); ctx.restore();
      txt("OFFER", 180, 650, F.title(40), C.yellow, "center", a); txt("ENGINE", 180, 695, F.title(40), C.yellow, "center", a);
      const g1 = Math.max(0.45 * a, pop(t, Q.rg - 0.3, 0.3)), g2 = Math.max(0.45 * a, pop(t, Q.sof - 0.3, 0.3)), vk = Math.max(0.45 * a, pop(t, Q.vip - 0.3, 0.3));
      gate(420, 680, "RG CHECK", 0.6 + 0.4 * Math.sin(t * 2), t, g1);
      gate(650, 680, "SOURCE OF FUNDS", 0.6 + 0.4 * Math.sin(t * 2 + 1), t, g2);
      for (let i = 0; i < 3; i++) { const ph = (t * 0.4 + i / 3) % 1, x = lerp(290, 860, ph); chip(i === 1 && ph > 0.25 ? "stopped" : "player", i === 1 ? Math.min(x, 400) : x, 640, a * clamp(Math.sin(ph * Math.PI) * 3), i === 1 && ph > 0.25 ? C.red : C.card, i === 1 && ph > 0.25 ? "#FFFFFF" : C.ink, 0, 22); }
      offer(880, 680, 200, "VIP", "offer", t, vk, 0.03, C.amber, 6);
      strip("before any VIP offer", 540, 960, 34, "#FFFFFF", C.red, -0.02, pop(t, Q.vip - 0.3, 0.3), F.ui(700, 34));
      SRC("UK Gambling Commission high-value customer guidance · iGB", 540, 1060, a);
    },
    // 9: proof point — Entain ordered to pay A$185M in Australia
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35);
      court(260, 680, 230, "FEDERAL COURT", "Australia", t, a, true, 9);
      seal(720, 680, 170, "A$185M", "ENTAIN PENALTY", t, Math.max(0.45 * a, pop(t, Q.a185 - 0.3, 0.35)), 80);
      gate(260, 940, "GATES SKIPPED", 1, t, 0);
      strip("high-risk customers, not properly checked", 540, 960, 30, C.ink, C.card, 0.01, pop(t, Q.pay - 0.3, 0.3), F.ui(700, 30));
      SRC("AUSTRAC, via AML Intelligence · Gaming Intelligence", 540, 1050, a);
    },
    // 10: prove it — holdout: offer group vs control group, compare what each earns
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35), hk = Math.max(0.45 * a, pop(t, Q.hold - 0.3, 0.3)), ck = expOut(seg(t, Q.compare - 0.3, Q.earns + 0.3));
      for (let i = 0; i < 20; i++) { const ctl = i % 5 === 4, x = 160 + (i % 10) * 82, y = 520 + Math.floor(i / 10) * 70; ctx.save(); ctx.globalAlpha = ctl ? hk : a; ctx.beginPath(); ctx.arc(x, y, 22, 0, 7); pfill(ctl ? C.ink3 : C.yellow, 0.3, 0.04); ctx.restore(); }
      chip("GOT THE OFFER", 300, 650, a, C.yellow, C.ink, -0.02, 26); chip("CONTROL: NO OFFER", 760, 650, hk, C.ink3, "#FFFFFF", 0.02, 26);
      vbar(380, 780, 520, 0.8 * ck, "offer group", C.green, Math.max(0.45 * a, pop(t, Q.compare - 0.3, 0.3)));
      vbar(380, 860, 520, 0.62 * ck, "control", C.ink3, Math.max(0.45 * a, pop(t, Q.compare - 0.2, 0.3)));
      txt("net revenue per player, after bonus cost", 540, 940, F.ui(700, 26), C.ink2, "center", a);
      strip("the difference = what the offer earns", 540, 1010, 30, "#FFFFFF", C.ink, -0.01, pop(t, Q.earns - 0.4, 0.3), F.ui(700, 30));
      exampleTag(880, 720, a);
    },
    // 11: verdict — same two players, tailored offers, checks pass; live
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.4);
      playerCard(250, 560, "PLAYER A", "$10", t, a, -0.03, 1);
      playerCard(830, 560, "PLAYER B", "$10,000", t, a, 0.03, 2);
      offer(250, 800, 300, "fits A", "small, capped", t, a, 0.03, C.yellow, 7);
      offer(830, 800, 300, "fits B", "after checks", t, a, -0.03, C.green, 8);
      stamp("NOT ONE TEMPLATE", 540, 980, C.red, seg(t, Q.template - 0.15, Q.template + 0.15), -0.05, 46);
      spark(540, 640, 26, t, C.yellow, a);
    },
    // 12: CTA — offer review checklist + save chip + comment bubble
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.4);
      panel(540, 640, 820, 400, "YOUR NEXT OFFER REVIEW", -0.015, a, C.ink);
      ["events linked to players", "profile per player", "segments, not one list", "cost cap + wagering", "RG + source-of-funds gates", "control group"].forEach((s, i) => {
        const x = i % 2 ? 580 : 170, y = 530 + Math.floor(i / 2) * 80; check(x, y - 10, 0.38, C.green, seg(t, S.t0 + 0.3 + i * 0.2, S.t0 + 0.6 + i * 0.2)); txt(s, x + 36, y, F.ui(700, 24), C.ink, "left", a); });
      const sk = Math.max(0.4 * a, pop(t, Q.save - 0.2, 0.4));
      ctx.save(); ctx.globalAlpha = clamp(sk); ctx.translate(290, 920); ctx.rotate(-0.03); rr(-170, -48, 340, 96, 48); pfill(C.yellow, 1); bookmark(-110, 0, 1.2); txt("SAVE THIS", 25, 13, F.ui(700, 36), C.ink, "center"); ctx.restore();
      const s = 1 + 0.03 * Math.sin(Math.floor(t * 12) * 0.7);
      ctx.save(); ctx.translate(690, 1010); ctx.scale(s, s); bubble(0, 0, 500, "WHICH SEGMENT COSTS MOST?", C.card, Math.max(0.4 * a, pop(t, Q.which - 0.2, 0.4))); ctx.restore();
      txt("18+ · educational, not gambling advice", 700, 900, F.ui(500, 22), C.ink3, "center", a);
    },
    // 13: end card
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.45);
      seal(540, 600, 200, "FIT THE PLAYER", "NOT ONE TEMPLATE", t, p, 60);
      spark(250, 450, 40, t, C.yellow, p); spark(830, 790, 30, t, C.yellow, p);
      offer(330, 870, 230, "$10", "small", t, p, -0.05, C.yellow, 9); offer(750, 870, 230, "$10,000", "checked", t, p, 0.05, C.green, 10);
      strip("Follow for one of these every day", 540, 1020, 40, C.ink, C.card, -0.015, seg(t, S.t0 + 0.4, S.t0 + 0.8), F.ui(700, 40));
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
  const fontsReady = Promise.all([window.PORTRAIT_READY, ...["400 100px Anton", "500 50px Fredoka", "600 50px Fredoka", "700 50px Fredoka"].map((f) => document.fonts.load(f))]).catch(() => {}).then(() => document.fonts.ready);
  fontsReady.then(() => {
    window.READY = true;
    if (q.has("t")) { render(parseFloat(q.get("t"))); return; }
    if (q.has("still")) return;
    const start = performance.now();
    const loop = () => { const tt = ((performance.now() - start) / 1000) % DUR; render(tt); if (hud) hud.textContent = tt.toFixed(1) + " / " + DUR.toFixed(1) + "s"; requestAnimationFrame(loop); };
    loop();
  });
})();
