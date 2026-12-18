// Paper Cut explainer (vertical 1080x1920). Pure Canvas 2D. A cut-paper, stop-motion collage look with the creator's Lottie host.
// Contract: window.render(t), window.DUR, window.READY, window.EV (sound events for tools/mix.py), window.SCENES.
// Layout: paper badge + kicker strip (y 40-110) · two-line Anton headline (y 150-330; line 1 white, line 2 yellow, black outline)
// · stage (y 350-1080): one machine diagram that builds up across the reel · paper-strip captions (y ~1215)
// · the host (the creator's Lottie character, bottom centre, from y ~1380 down). Backgrounds per scene: "cream", "rose" (turn + verdict), "terra" (end card).
// This reel: casino game aggregation vs direct studio integrations (topic-sheet row 12, 2026-12-30). All values on screen are labelled "example".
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
  const KICKER = "GAME AGGREGATION";
  const HEAD = [
    ["ONE HUB FILLS YOUR LOBBY.", "AND TAKES A CUT."], ["HUB OR DIRECT?", "4 TRADE-OFFS + THE FIX."], ["THE PLUMBING:", "ONE HUB VS MANY PIPES."],
    ["TRADE-OFF 1:", "SPEED."], ["TRADE-OFF 2:", "UPKEEP."], ["TRADE-OFF 3:", "MONEY."],
    ["TRADE-OFF 4:", "CONTROL + DATA."], ["WHERE IT BREAKS:", "ONE HUB, WHOLE LOBBY."], ["THE FIX:", "USE BOTH."],
    ["FIX 2:", "YOUR OWN GAME LAYER."], ["HUB BUYS SPEED.", "DIRECT BUYS CONTROL."],
    ["BUILDING A LOBBY?", "SAVE THIS."], ["ONE HUB.", "YOUR WHOLE LOBBY."]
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
  Q.hub0 = wt(0, "hub", 0.1); Q.lobby0 = wt(0, "lobby", 0.3); Q.cut = wt(0, "cut", 0.7); Q.rev0 = wt(0, "revenue", 0.9);
  Q.direct1 = wt(1, "direct", 0.2); Q.four = wt(1, "Four", 0.35); Q.breaks1 = wt(1, "breaks", 0.7); Q.fix1 = wt(1, "fix", 0.95);
  Q.plumb = wt(2, "plumbing", 0.1); Q.agg = wt(2, "aggregator", 0.2); Q.build = wt(2, "Build", 0.35); Q.once = wt(2, "once", 0.45); Q.routes = wt(2, "routes", 0.5);
  Q.studios2 = wt(2, "studios", 0.7); Q.direct2 = wt(2, "Direct", 0.8); Q.conn2 = wt(2, "connection", 0.9);
  Q.speed = wt(3, "Speed", 0.1); Q.arrive = wt(3, "arrive", 0.3); Q.certified = wt(3, "certified", 0.45); Q.direct3 = wt(3, "Direct", 0.6);
  Q.build3 = wt(3, "build", 0.75); Q.contract3 = wt(3, "contract", 0.85); Q.cert3 = wt(3, "certification", 0.95);
  Q.upkeep = wt(4, "Upkeep", 0.1); Q.changing = wt(4, "changing", 0.3); Q.versions = wt(4, "versions", 0.45); Q.outages = wt(4, "outages", 0.55); Q.fixes = wt(4, "fixes", 0.62);
  Q.ten = wt(4, "Ten", 0.7); Q.alive = wt(4, "alive", 0.95);
  Q.money = wt(5, "Money", 0.1); Q.share = wt(5, "share", 0.3); Q.margin = wt(5, "margin", 0.6); Q.going5 = wt(5, "Going", 0.8); Q.middle = wt(5, "middleman", 0.95);
  Q.control = wt(6, "Control", 0.1); Q.passes = wt(6, "passes", 0.3); Q.chooses = wt(6, "chooses", 0.45); Q.direct6 = wt(6, "Direct", 0.6); Q.tools = wt(6, "tools", 0.75); Q.round6 = wt(6, "round", 0.95);
  Q.breaks7 = wt(7, "breaks", 0.1); Q.carries = wt(7, "carries", 0.3); Q.down1 = wn(7, "down", 0); Q.every7 = wt(7, "every", 0.75); Q.too = wt(7, "too", 0.95);
  Q.both = wt(8, "both", 0.1); Q.breadth = wt(8, "breadth", 0.3); Q.tail = wt(8, "tail", 0.45); Q.go8 = wt(8, "Go", 0.6); Q.few = wt(8, "few", 0.75); Q.most = wt(8, "most", 0.95);
  Q.layer = wt(9, "layer", 0.2); Q.front = wt(9, "front", 0.3); Q.move = wt(9, "move", 0.55); Q.direct9 = wt(9, "direct", 0.7); Q.touch = wt(9, "touching", 0.85); Q.lobby9 = wt(9, "lobby", 0.95);
  Q.so = lines[10].t0; Q.speed10 = wt(10, "speed", 0.4); Q.going10 = wt(10, "Going", 0.55); Q.margin10 = wt(10, "margin", 0.7); Q.data10 = wt(10, "data", 0.95);
  Q.save = wt(11, "Save", 0.2); Q.hub11 = wn(11, "Hub", 0); Q.below = wt(11, "below", 0.95);
  Q.last = lines[12].t0; Q.lobby12 = wt(12, "lobby", 0.9);

  // ---------- sound events for the mix ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  SCN.forEach((k) => { if (k && k !== 7 && k !== 10 && k !== 12) ev(sceneStart(k), "whoosh"); });
  ev(0.05, "rise", { dur: 1.0 }); ev(0.25, "pop"); ev(Q.lobby0, "grains", { dur: 0.8 }); ev(Q.cut - 0.05, "snap"); ev(Q.rev0, "stamp");
  for (let i = 0; i < 4; i++) ev(Q.four + i * 0.2, "tick"); ev(Q.breaks1, "alert"); ev(Q.fix1, "chime");
  ev(Q.agg, "pop"); ev(Q.once, "lock"); ev(Q.routes, "grains", { dur: 0.9 }); ev(Q.direct2, "snap"); for (let i = 0; i < 4; i++) ev(Q.conn2 + i * 0.15, "tick");
  ev(Q.speed, "pop"); ev(Q.arrive, "drawer"); ev(Q.certified, "chime"); ev(Q.build3, "tick"); ev(Q.contract3, "tick"); ev(Q.cert3, "stamp");
  ev(Q.upkeep, "pop"); ev(Q.versions, "tick"); ev(Q.outages, "alert"); ev(Q.fixes, "snap"); ev(Q.ten, "grains", { dur: 0.7 }); ev(Q.alive, "chime");
  ev(Q.money, "pop"); ev(Q.share, "grains", { dur: 0.6 }); ev(Q.margin, "hit"); ev(Q.middle, "stamp");
  ev(Q.control, "pop"); ev(Q.chooses, "tick"); ev(Q.tools, "drawer"); ev(Q.round6, "chime");
  ev(lines[7].t0 - 0.7, "freeze", { dur: 0.7 }); ev(Q.breaks7, "hit"); ev(Q.down1, "alarm"); ev(Q.every7, "grains", { dur: 0.8 }); ev(Q.too, "stamp");
  ev(Q.both, "pop"); ev(Q.breadth, "drawer"); ev(Q.go8, "snap"); ev(Q.most, "chime");
  ev(Q.layer, "lock"); ev(Q.move, "whoosh"); ev(Q.lobby9, "chime");
  ev(lines[10].t0 - 0.7, "freeze", { dur: 0.7 }); ev(Q.so, "hit"); ev(Q.speed10, "snap"); ev(Q.data10, "chime");
  ev(Q.save, "snap"); ev(Q.hub11, "pop");
  ev(Q.last, "whoosh"); ev(Q.lobby12, "chord");
  window.EV = EV.sort((a, b) => a.t - b.t);
  window.SCENES = SCN.map((k) => ({ k, t0: +sceneStart(k).toFixed(3), t1: +sceneEnd(k).toFixed(3) }));

  const SURPRISE = [Q.cut, Q.margin, Q.down1];   // red "surprise" ticks around the host's head
  const QUESTION = [[lines[1].t0 - 0.1, Q.four - 0.1], [lines[11].t0 - 0.1, Q.save - 0.2], [Q.hub11 - 0.1, lines[11].t1 + 0.2]];   // "Hub or direct?" / "Building a lobby?" / "Hub or direct, which…?"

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
  // ---------- props for this story: lobby tiles, hub, studios, trade-off boxes ----------
  const TILE_C = [C.lilac, C.amber, C.blue, C.rose, C.teal, C.yellow, "#F09A8E", C.green];
  // a game tile in the lobby; dead = greyed with a cross
  function gtile(cx, cy, s, i, a = 1, dead = 0, ring = null) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate((rnd(i * 5.1) - 0.5) * 0.08);
    rr(-s / 2, -s / 2, s, s, s * 0.14); pfill(dead > 0.5 ? C.ink3 : TILE_C[i % TILE_C.length], 0.5, 0.08);
    ctx.globalAlpha *= dead > 0.5 ? 0.5 : 0.85;
    const sh = i % 3;
    ctx.fillStyle = "#FFFFFF";
    if (sh === 0) { ctx.beginPath(); ctx.arc(0, 0, s * 0.22, 0, 7); ctx.fill(); }
    else if (sh === 1) { poly([[0, -s * 0.25], [s * 0.24, s * 0.2], [-s * 0.24, s * 0.2]]); ctx.fill(); }
    else { rr(-s * 0.2, -s * 0.2, s * 0.4, s * 0.4, 4); ctx.fill(); }
    ctx.restore();
    if (ring) { ctx.save(); ctx.globalAlpha *= clamp(a); ctx.lineWidth = 6; ctx.strokeStyle = ring; rr(cx - s / 2 - 6, cy - s / 2 - 6, s + 12, s + 12, s * 0.18); ctx.stroke(); ctx.restore(); }
    if (dead > 0) cross(cx, cy, s * 0.32, dead);
  }
  // the four trade-offs as boxes along the top of the stage
  const TO_X = [207, 429, 651, 873], TOS = [["SPEED", "to market"], ["UPKEEP", "per connection"], ["MONEY", "who takes a cut"], ["DATA", "+ control"]];
  function trade(t, y, lit, a = 1, show = [1, 1, 1, 1], q = false) {
    if (a <= 0) return;
    TOS.forEach(([h, s], i) => {
      const k = clamp(show[i]) * a; if (k <= 0) return;
      const on = i === lit || lit === 9, done = i < lit;
      ctx.save(); ctx.globalAlpha *= k * (on || done ? 1 : 0.55);
      ctx.save(); ctx.translate(...boil(t, 300 + i, on ? 2 : 1));
      rr(TO_X[i] - 100, y - 48, 200, 96, 14); pfill(on ? "#FFF7D6" : C.card, on ? 1 : 0.6);
      if (on) { ctx.lineWidth = 5; ctx.strokeStyle = C.red; rr(TO_X[i] - 100, y - 48, 200, 96, 14); ctx.stroke(); }
      title(q ? "?" : h, TO_X[i] + 10, y + 6, q ? 44 : 34, on ? C.yellow : "#FFFFFF", "center", 1, 170);
      txt(s, TO_X[i] + 10, y + 36, F.ui(600, 20), C.ink2, "center");
      ctx.restore(); ctx.restore();
      stepBadge(i + 1, TO_X[i] - 94, y - 44, on || done, k);
    });
  }
  // lobby panel with a 3x4 tile grid; fill(i) = 0..1 per tile, dead(i) = 0..1
  function lobby(cx, cy, t, a, fill, dead = () => 0, ring = () => null, head = "YOUR LOBBY", w = 400, h = 540) {
    if (a <= 0) return;
    ctx.save(); ctx.translate(...boil(t, 7, 1.2)); panel(cx, cy, w, h, head, -0.015, a, C.ink); ctx.restore();
    const s = Math.min(96, (w - 80) / 3.4);
    for (let i = 0; i < 12; i++) {
      const c = i % 3, r = Math.floor(i / 3);
      gtile(cx + (c - 1) * s * 1.22, cy - h / 2 + 56 + 40 + s / 2 + r * s * 1.14, s, i, a * clamp(fill(i)), dead(i), ring(i));
    }
  }
  // mini route icons: "hub" = one pipe into a hub that fans out; "direct" = one pipe per studio
  function routes(cx, cy, mode, t, a = 1, sc = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.scale(sc, sc);
    const node = (x, y, r, col) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); pfill(col, 0.4, 0.05); };
    const line = (x0, y0, x1, y1, col) => { ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      const ph = (t * 0.9 + (x1 + y1) * 0.003) % 1; ctx.save(); rr(lerp(x0, x1, ph) - 9, lerp(y0, y1, ph) - 6, 18, 12, 3); pfill(C.yellow, 0.2, 0.03); ctx.restore(); };
    const ys = [-70, -23, 23, 70];
    if (mode === "hub") { line(-120, 0, 0, 0, C.ink); ys.forEach((y) => line(0, 0, 120, y, C.ink2)); node(0, 0, 26, C.red); }
    else ys.forEach((y) => line(-120, 0, 120, y, C.teal));
    node(-120, 0, 22, C.ink); ys.forEach((y, i) => node(120, y, 15, TILE_C[i]));
    ctx.restore();
  }
  // a horizontal stacked bar; parts = [[frac, color, label]]
  function stack(x, y, w, h, parts, a = 1, lab = null) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    let cx = x;
    parts.forEach(([f, col, l], i) => {
      const pw = w * f; if (pw < 1) return;
      ctx.beginPath(); ctx.roundRect(cx, y - h / 2, pw, h, i === 0 ? [12, 0, 0, 12] : i === parts.length - 1 ? [0, 12, 12, 0] : 0); pfill(col, 0.3, 0.06);
      if (l && pw > 70) txt(l, cx + pw / 2, y + 10, F.ui(700, 26), "#FFFFFF", "center");
      cx += pw;
    });
    ctx.restore();
    if (lab) txt(lab, x, y - h / 2 - 14, F.ui(700, 28), C.ink, "left", a);
  }
  // a row in a list card: label + mark ("ok" tick, "no" grey ?, "x" cross)
  function rowMark(x, y, w, label, mark, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    rr(x, y - 28, w, 56, 10); pfill(mark === "ok" ? "#E6F2E9" : C.card2, 0.2, 0.04);
    ctx.restore();
    txt(label, x + 20, y + 9, F.ui(700, 26), mark === "ok" ? C.ink : C.ink3, "left", a);
    if (mark === "ok") check(x + w - 32, y, 0.38, C.green, a);
    else txt("?", x + w - 32, y + 12, F.title(36), C.ink3, "center", a);
  }

  // ---------- scenes (one per voice line) ----------
  const scenes = [
    // 0: hook — one hub fills the lobby with game tiles; a red slice of game revenue goes to the hub
    (t, S) => {
      const fillAt = (i) => -0.6 + i * 0.16;
      lobby(320, 680, t, 1, (i) => seg(t, fillAt(i), fillAt(i) + 0.2));
      // tiles flying from the hub into the grid
      for (let i = 0; i < 12; i++) {
        const k = seg(t, fillAt(i) - 0.35, fillAt(i)); if (k <= 0 || k >= 1) continue;
        const c = i % 3, r = Math.floor(i / 3), s = 94;
        gtile(lerp(800, 320 + (c - 1) * s * 1.22, inOut(k)), lerp(600, 410 + 40 + s / 2 + r * s * 1.14, inOut(k)), s * 0.8, i, 1);
      }
      for (let i = 0; i < 3; i++) svc(700 + i * 100, 860, 90, 70, "", null, "on", t, 1, 10 + i);
      chip("studios", 800, 930, 1, C.card, C.ink2, 0.02, 22);
      for (let i = 0; i < 3; i++) arrow(700 + i * 100, 820, 790, 680, t + i * 0.3, 0.8, C.ink2, false);
      svc(800, 600, 240, 150, "HUB", "aggregator", "on", t, 1, 1);
      arrow(675, 600, 545, 620, t, 1, C.ink, true, 1.4);
      const ck = seg(t, Q.cut - 0.1, Q.cut + 0.4);
      stack(130, 1030, 800, 54, [[1 - 0.18 * ck, C.green, "game revenue"], [0.18 * ck, C.red, "hub"]], 1);
      if (ck > 0) { ctx.save(); ctx.translate(130 + 800 * (1 - 0.18 * ck), 1030); ctx.globalAlpha = clamp(ck * 2); ctx.fillStyle = C.ink; ctx.fillRect(-3, -40, 6, 80); ctx.restore(); }
      exampleTag(240, 990, 1);
      stamp("A CUT", 800, 1115, C.red, seg(t, Q.rev0 - 0.15, Q.rev0 + 0.15), -0.08, 44);
    },
    // 1: promise — hub vs direct, four trade-offs (greyed "?"), the break and the fix
    (t, S) => {
      const hk = Math.max(0.6, pop(t, S.t0 + 0.05, 0.3)), dk = Math.max(0.6, pop(t, Q.direct1 - 0.2, 0.3));
      ctx.save(); ctx.translate(...boil(t, 11, 1.2)); panel(290, 520, 380, 250, "HUB", -0.02, hk, C.red); ctx.restore();
      routes(290, 550, "hub", t, hk, 1.15);
      ctx.save(); ctx.translate(...boil(t, 12, 1.2)); panel(790, 520, 380, 250, "DIRECT", 0.02, dk, C.teal); ctx.restore();
      routes(790, 550, "direct", t, dk, 1.15);
      title("VS", 540, 545, 64, C.yellow, "center", 1);
      trade(t, 740, -1, 1, [0, 1, 2, 3].map((i) => Math.max(0.3, pop(t, Q.four - 0.1 + i * 0.2, 0.3))), true);
      const bk = pop(t, Q.breaks1 - 0.3, 0.35);
      ctx.save(); ctx.globalAlpha = clamp(Math.max(0.3, bk)); ctx.translate(...boil(t, 13, 2)); ctx.setLineDash([16, 10]); ctx.lineWidth = 6; ctx.strokeStyle = C.red; rr(130, 860, 400, 150, 22); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
      txt("WHERE IT", 330, 925, F.title(44), C.red, "center", Math.max(0.3, bk)); txt("BREAKS", 330, 975, F.title(44), C.red, "center", Math.max(0.3, bk));
      const fk = pop(t, Q.fix1 - 0.3, 0.35);
      ctx.save(); ctx.globalAlpha = clamp(Math.max(0.3, fk)); ctx.translate(...boil(t, 14, 2)); rr(570, 860, 380, 150, 22); pfill(fk > 0.5 ? C.green : C.card, 0.8); ctx.restore();
      txt("THE FIX", 760, 955, F.title(60), fk > 0.5 ? "#FFFFFF" : C.ink3, "center", Math.max(0.3, fk));
    },
    // 2: the plumbing — one API to the hub, which routes launches, bets and wins; then direct = one pipe per studio
    (t, S) => {
      const dk = seg(t, Q.direct2 - 0.3, Q.direct2 + 0.3), hubA = lerp(1, 0.06, dk);
      ctx.save(); ctx.translate(...boil(t, 21, 1.2)); panel(190, 700, 240, 340, "YOUR PLATFORM", -0.015, 1, C.ink); ctx.restore();
      chip("LOBBY", 190, 640, 1, C.card2, C.ink, -0.02, 26); chip("WALLET", 190, 720, 1, C.card2, C.ink, 0.02, 26);
      txt("player balance", 190, 770, F.ui(600, 20), C.ink2, "center");
      const SY = [470, 615, 760, 905];
      SY.forEach((y, i) => svc(870, y, 180, 100, "STUDIO " + "ABCD"[i], null, "on", t, Math.max(0.5, pop(t, Q.studios2 - 0.4 + i * 0.12, 0.3)), 20 + i));
      const ak = Math.max(0.35, pop(t, Q.agg - 0.3, 0.35));
      svc(540, 560, 210, 130, "HUB", "aggregator", "on", t, ak * hubA, 25);
      const ok = pop(t, Q.build - 0.2, 0.3);
      arrow(312, 640, 430, 585, t, ok * hubA, C.ink, true, 1.4);
      chip("API × 1", 360, 560, Math.max(ok, 0) * (1 - dk), C.yellow, C.ink, -0.04, 28);
      const rk = seg(t, Q.routes - 0.3, Q.routes + 0.2) * hubA;
      SY.forEach((y, i) => arrow(648, 560, 775, y, t + i * 0.25, rk, C.ink2, false));
      ["launch", "bet", "win", "launch"].forEach((s, i) => { const ph = (t * 0.7 + i * 0.25) % 1; chip(s, lerp(650, 770, ph), lerp(560, SY[i], ph), rk * clamp(Math.sin(ph * Math.PI) * 3), i === 2 ? C.yellow : C.card, C.ink, 0, 22); });
      // direct: one pipe per studio
      SY.forEach((y, i) => {
        const k = seg(t, Q.conn2 - 0.2 + i * 0.15, Q.conn2 + 0.1 + i * 0.15);
        arrow(312, 700, 775, y, t + i * 0.3, k, C.teal, true, 1.1);
        chip("API", lerp(312, 775, 0.62), lerp(700, y, 0.62), k, C.yellow, C.ink, 0.03, 22);
      });
      strip("API × 4", 540, 1040, 34, "#FFFFFF", C.teal, -0.02, pop(t, Q.conn2 + 0.4, 0.3), F.ui(700, 34));
    },
    // 3: speed — via the hub a new studio slots in ready; direct = build, contract, certification for each
    (t, S) => {
      trade(t, 430, 0, 1);
      const a = pop(t, S.t0 + 0.1, 0.35);
      ctx.save(); ctx.translate(...boil(t, 31, 1.2)); panel(300, 790, 400, 480, "VIA THE HUB", -0.02, a, C.red); ctx.restore();
      const ak = seg(t, Q.arrive - 0.4, Q.arrive + 0.2);
      svc(300, 650, 260, 90, "HUB", null, "on", t, a, 30);
      svc(lerp(-120, 300, inOut(ak)), 790, 240, 100, "NEW STUDIO", null, "on", t, a * Math.max(0.0, ak), 31);
      toggle(330, 900, "live", seg(t, Q.arrive + 0.1, Q.arrive + 0.3), a * clamp(ak * 2), 130, 26);
      chip("often pre-certified", 300, 985, pop(t, Q.certified - 0.3, 0.3), C.green, "#FFFFFF", -0.02, 26);
      ctx.save(); ctx.translate(...boil(t, 32, 1.2)); panel(770, 790, 380, 480, "DIRECT", 0.02, Math.max(0.5 * a, pop(t, Q.direct3 - 0.3, 0.3)), C.teal); ctx.restore();
      txt("for every studio:", 770, 640, F.ui(700, 26), C.ink2, "center", Math.max(0.5 * a, pop(t, Q.direct3 - 0.3, 0.3)));
      [["build", Q.build3], ["contract", Q.contract3], ["certification", Q.cert3]].forEach(([s, q], i) => {
        const y = 710 + i * 80, k = seg(t, q - 0.2, q + 0.1);
        rowMark(610, y, 320, s, k > 0.5 ? "ok" : "no", Math.max(0.5 * a, pop(t, Q.direct3 - 0.3, 0.3)));
      });
      clock(700, 970, 40, t, Math.max(0.5 * a, pop(t, Q.direct3 - 0.3, 0.3)), C.ink, 3);
      txt("× each studio", 760, 982, F.ui(700, 28), C.ink, "left", pop(t, Q.cert3 - 0.2, 0.3));
    },
    // 4: upkeep — ten direct pipes, each changing: new versions, outages, fixes
    (t, S) => {
      trade(t, 430, 1, 1);
      const a = pop(t, S.t0 + 0.1, 0.35);
      ctx.save(); ctx.translate(...boil(t, 41, 1.2)); panel(180, 760, 220, 300, "PLATFORM", -0.02, a, C.ink); ctx.restore();
      chip("you", 180, 780, a, C.card2, C.ink, 0, 30);
      const tk = seg(t, Q.ten - 0.3, Q.ten + 0.6);
      for (let i = 0; i < 10; i++) {
        const col = i < 5 ? 0 : 1, r = i % 5, x = col ? 860 : 640, y = 545 + r * 100;
        const k = Math.max(0.45, pop(t, S.t0 + 0.2 + i * 0.08, 0.3));
        const down = i === 3 && t > Q.outages - 0.1 && t < Q.fixes + 0.2;
        if (!col) arrow(292, 760, 548, y, t + i * 0.2, k * 0.8, down ? C.red : C.teal, true, 1.2);
        else { ctx.save(); ctx.globalAlpha = k * 0.6; ctx.strokeStyle = C.teal; ctx.lineWidth = 5; ctx.setLineDash([4, 14]); ctx.beginPath(); ctx.moveTo(292, 760); ctx.bezierCurveTo(500, 1060, 700, 1040, 775, y); ctx.stroke(); ctx.setLineDash([]); ctx.restore(); }
        const beat = tk > 0 ? 1 + 0.08 * Math.max(0, Math.sin((t - i * 0.07) * 9)) * tk : 1;
        ctx.save(); ctx.translate(x, y); ctx.scale(beat, beat); svc(0, 0, 170, 76, "STUDIO " + (i + 1), null, down ? "hot" : "on", t, k, 40 + i); ctx.restore();
      }
      chip("v2 → v3", 640, 500, pop(t, Q.versions - 0.3, 0.3) * (1 - seg(t, Q.fixes + 1.0, Q.fixes + 1.3)), C.yellow, C.ink, -0.05, 24);
      chip("DOWN", 760, 855, t > Q.outages - 0.1 && t < Q.fixes + 0.2 ? 1 : 0, C.red, "#FFFFFF", 0.05, 24);
      chip("patch", 860, 500, pop(t, Q.fixes - 0.2, 0.3) * (1 - seg(t, Q.fixes + 1.0, Q.fixes + 1.3)), C.green, "#FFFFFF", 0.05, 24);
      strip("10 connections to keep alive", 470, 1050, 32, "#FFFFFF", C.red, -0.02, pop(t, Q.ten - 0.2, 0.3), F.ui(700, 32));
      exampleTag(180, 950, a);
    },
    // 5: money — revenue split via hub (studio + hub margin + you) vs direct (studio + you)
    (t, S) => {
      trade(t, 430, 2, 1);
      const a = pop(t, S.t0 + 0.1, 0.35);
      ctx.save(); ctx.translate(...boil(t, 51, 1.2)); panel(540, 770, 900, 520, "SPLIT OF GAME REVENUE", -0.01, a, C.ink); ctx.restore();
      const sk = Math.max(0.4, seg(t, Q.share - 0.4, Q.share + 0.3)), mk = seg(t, Q.margin - 0.3, Q.margin + 0.3), dk = seg(t, Q.going5 - 0.3, Q.going5 + 0.3);
      stack(140, 660, 800, 70, [[0.38 * sk, C.blue, "studio"], [0.15 * mk, C.red, "hub"], [1 - 0.38 * sk - 0.15 * mk, C.green, "you"]], a, "VIA THE HUB");
      stack(140, 840, 800, 70, [[0.38 * sk, C.blue, "studio"], [1 - 0.38 * sk, C.green, "you"]], Math.max(0.4 * a, dk), "DIRECT");
      chip("margin on top", 140 + 800 * (0.38 + 0.075), 735, mk, C.red, "#FFFFFF", 0.03, 24);
      stamp("MIDDLEMAN", 140 + 800 * (0.38 + 0.075), 660, C.ink, seg(t, Q.middle - 0.15, Q.middle + 0.15), -0.1, 34);
      check(900, 840, 0.6, C.green, seg(t, Q.middle, Q.middle + 0.3));
      exampleTag(830, 960, a);
      txt("shares are illustrative", 380, 968, F.ui(600, 24), C.ink2, "center", a);
    },
    // 6: control + data — what the hub passes on vs the studio's own tools and round-level detail
    (t, S) => {
      trade(t, 430, 3, 1);
      const a = pop(t, S.t0 + 0.1, 0.35), dk = Math.max(0.5 * a, pop(t, Q.direct6 - 0.3, 0.3));
      ctx.save(); ctx.translate(...boil(t, 61, 1.2)); panel(300, 790, 420, 500, "VIA THE HUB", -0.02, a, C.red); ctx.restore();
      const ck = seg(t, Q.chooses - 0.3, Q.chooses + 0.3);
      [["bets + wins", "ok"], ["totals", "ok"], ["studio features", ck > 0.5 ? "no" : "ok"], ["round detail", ck > 0.5 ? "no" : "ok"]].forEach(([s, m], i) =>
        rowMark(110, 640 + i * 80, 380, s, m, Math.max(0.4 * a, pop(t, Q.passes - 0.3 + i * 0.12, 0.3))));
      txt("if the hub supports it", 300, 985, F.ui(700, 26), C.red, "center", ck);
      ctx.save(); ctx.translate(...boil(t, 62, 1.2)); panel(770, 790, 380, 500, "DIRECT", 0.02, dk, C.teal); ctx.restore();
      [["bets + wins", "ok"], ["studio's tools", seg(t, Q.tools - 0.2, Q.tools) > 0.5 ? "ok" : "no"]].forEach(([s, m], i) => rowMark(600, 640 + i * 80, 340, s, m, dk));
      const rk = seg(t, Q.round6 - 0.6, Q.round6 + 0.2);
      for (let i = 0; i < 3; i++) {
        const y = 820 + i * 52, k = seg(rk * 3, i, i + 1);
        ctx.save(); ctx.globalAlpha = clamp(k); rr(600, y - 20, 340, 42, 8); pfill("#FFF7D6", 0.2, 0.04); ctx.restore();
        txt("round #" + (4810 + i) + "  bet · win", 620, y + 9, F.ui(700, 22), C.ink, "left", k);
      }
      exampleTag(860, 985, rk);
    },
    // 7: the turn — one hub carries the whole lobby; the hub goes down and every tile behind it goes dark
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.4), dn = seg(t, Q.down1 - 0.1, Q.down1 + 0.2);
      const deadAt = (i) => seg(t, Q.every7 - 0.3 + i * 0.07, Q.every7 - 0.1 + i * 0.07);
      lobby(300, 720, t, a, () => 1, deadAt);
      svc(780, 600, 250, 150, "HUB", dn > 0.5 ? "DOWN" : "aggregator", dn > 0.5 ? "hot" : "on", t, a, 70);
      for (let i = 0; i < 4; i++) svc(680 + i * 70, 860, 60, 60, "", null, dn > 0.5 ? "off" : "on", t, a, 71 + i);
      chip("studios", 780, 925, a, C.card, C.ink2, 0.02, 22);
      arrow(650, 600, 515, 640, t, a, dn > 0.5 ? C.red : C.ink, dn < 0.5, 1.4);
      chip("carries it all", 600, 515, pop(t, Q.carries - 0.3, 0.3), C.yellow, C.ink, -0.03, 26);
      xmark(905, 540, 26, dn);
      stamp("WHOLE LOBBY DARK", 520, 1050, C.red, seg(t, Q.too - 0.1, Q.too + 0.2), -0.05, 46);
    },
    // 8: fix 1 — both: direct pipes for the few top studios, the hub for breadth and the long tail
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35), gk = seg(t, Q.go8 - 0.3, Q.go8 + 0.3), mk = seg(t, Q.most - 0.3, Q.most + 0.1);
      lobby(260, 720, t, a, () => 1, () => 0, (i) => (i < 3 && gk > 0.5 ? C.green : null), "YOUR LOBBY", 360, 540);
      const TOP = [500, 620, 740];
      TOP.forEach((y, i) => {
        svc(850, y, 200, 92, "TOP STUDIO " + "ABC"[i], null, "on", t, Math.max(0.4 * a, gk), 80 + i);
        arrow(445, 520, 745, y, t + i * 0.3, gk, C.green, true, 1.2);
      });
      chip("DIRECT", 600, 470, gk, C.green, "#FFFFFF", -0.03, 28);
      const bk = Math.max(0.4 * a, pop(t, Q.breadth - 0.3, 0.3));
      svc(660, 900, 190, 100, "HUB", null, "on", t, bk, 85);
      arrow(560, 900, 445, 860, t, bk, C.ink, true, 1.3);
      const lk = seg(t, Q.tail - 0.3, Q.tail + 0.6);
      for (let i = 0; i < 12; i++) { const k = seg(lk * 12, i, i + 1); ctx.save(); ctx.globalAlpha = k; ctx.beginPath(); ctx.arc(800 + (i % 4) * 44, 850 + Math.floor(i / 4) * 44, 15, 0, 7); pfill(TILE_C[i % 8], 0.3, 0.05); ctx.restore(); }
      chip("long tail", 860, 1010, lk, C.card, C.ink, 0.03, 26);
      seal(600, 650, 70, "TOP", "EARN MOST", t, mk, 40);
    },
    // 9: fix 2 — your own game layer in front: a studio moves from hub to direct, the lobby doesn't change
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35), lk = Math.max(0.5 * a, pop(t, Q.layer - 0.3, 0.35)), mk = inOut(seg(t, Q.move - 0.2, Q.direct9 + 0.3));
      ctx.save(); ctx.translate(...boil(t, 91, 1)); rr(170, 400, 740, 100, 18); pfill(C.card, 1); ctx.restore();
      for (let i = 0; i < 6; i++) gtile(240 + i * 120, 450, 70, i, a);
      ctx.save(); ctx.translate(...boil(t, 92, 1)); ctx.globalAlpha = clamp(lk); rr(170, 560, 740, 110, 20); pfill(C.yellow, 1); ctx.restore();
      title("YOUR GAME LAYER", 540, 638, 54, "#FFFFFF", "center", lk, 680);
      arrow(540, 545, 540, 515, t, lk, C.ink, false);
      svc(330, 790, 260, 110, "HUB", "adapter", "on", t, lk, 93);
      svc(750, 790, 260, 110, "DIRECT", "adapter", "on", t, lk, 94);
      arrow(400, 680, 360, 728, t, lk, C.ink2, true, 1.2); arrow(680, 680, 720, 728, t, lk, C.ink2, true, 1.2);
      for (let i = 0; i < 2; i++) svc(250 + i * 160, 960, 140, 80, "STUDIO " + "AC"[i], null, "on", t, lk * 0.8, 95 + i);
      const sx = lerp(330, 750, mk), sy = 960 - Math.sin(mk * Math.PI) * 70;
      svc(mk > 0 && mk < 1 ? sx : mk >= 1 ? 750 : 570, mk > 0 && mk < 1 ? sy : 960, 170, 90, "STUDIO B", null, "on", t, lk, 97);
      if (mk > 0 && mk < 1) chip("moving", sx, sy - 70, 1, C.red, "#FFFFFF", 0.04, 24);
      const tk = seg(t, Q.lobby9 - 0.3, Q.lobby9 + 0.1);
      chip("lobby untouched", 780, 400, tk, C.green, "#FFFFFF", 0.03, 26);
      check(900, 450, 0.55, C.green, tk);
    },
    // 10: verdict — a balance: the hub buys speed, direct buys margin, control and data
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.4), sk = pop(t, Q.speed10 - 0.3, 0.35), dk = pop(t, Q.going10 - 0.3, 0.35);
      const tilt = 0.06 * Math.sin(t * 2.2);
      ctx.save(); ctx.globalAlpha = clamp(a);
      poly([[540, 560], [500, 1000], [580, 1000]]); pfill(C.ink2, 0.6, 0.06);
      ctx.translate(540, 560); ctx.rotate(tilt); rr(-380, -10, 760, 20, 10); pfill(C.ink, 0.6, 0.06);
      ctx.restore();
      const ly = 560 - Math.sin(tilt) * 340, ry = 560 + Math.sin(tilt) * 340;
      ctx.save(); ctx.globalAlpha = clamp(a); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(230, ly); ctx.lineTo(160, ly + 40); ctx.moveTo(230, ly); ctx.lineTo(300, ly + 40); ctx.moveTo(850, ry); ctx.lineTo(780, ry + 40); ctx.moveTo(850, ry); ctx.lineTo(920, ry + 40); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.translate(...boil(t, 101, 1.2)); panel(230, ly + 170, 290, 270, "ONE HUB", -0.02, Math.max(0.5 * a, sk), C.red); ctx.restore();
      routes(230, ly + 190, "hub", t, Math.max(0.5 * a, sk), 0.85);
      title("SPEED", 230, ly + 285, 52, C.yellow, "center", sk);
      ctx.save(); ctx.translate(...boil(t, 102, 1.2)); panel(850, ry + 170, 300, 270, "DIRECT", 0.02, Math.max(0.5 * a, dk), C.teal); ctx.restore();
      routes(850, ry + 190, "direct", t, Math.max(0.5 * a, dk), 0.85);
      ["margin", "control", "data"].forEach((s, i) => chip(s, 760 + i * 92, ry + 290, pop(t, Q.margin10 - 0.2 + i * 0.35, 0.3), C.yellow, C.ink, (i - 1) * 0.05, 24));
      check(540, 470, 0.7, C.green, seg(t, Q.data10, Q.data10 + 0.3));
    },
    // 11: CTA — provider-review checklist + save chip + comment chip
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.4);
      panel(540, 660, 860, 540, "YOUR NEXT PROVIDER REVIEW", -0.015, a, C.ink);
      ["time to launch a studio", "upkeep per connection", "all-in revenue share", "data + tools you get", "if the hub goes down?"].forEach((s, i) => {
        const y = 490 + i * 82;
        stepBadge(i + 1, 180, y - 10, true, a);
        txt(s, 230, y, F.ui(700, 32), C.ink, "left", a);
        check(870, y - 10, 0.45, C.green, seg(t, S.t0 + 0.6 + i * 0.3, S.t0 + 0.9 + i * 0.3));
      });
      const sk = pop(t, Q.save - 0.2, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(sk); ctx.translate(300, 975); ctx.rotate(-0.03); rr(-170, -48, 340, 96, 48); pfill(C.yellow, 1);
      bookmark(-110, 0, 1.2); txt("SAVE THIS", 25, 13, F.ui(700, 36), C.ink, "center"); ctx.restore();
      const wk = pop(t, Q.hub11 - 0.2, 0.4), s = 1 + 0.03 * Math.sin(Math.floor(t * 12) * 0.7);
      ctx.save(); ctx.globalAlpha = clamp(wk); ctx.translate(690, 1060); ctx.rotate(0.015); ctx.scale(s, s); rr(-250, -44, 500, 88, 44); pfill(C.card, 1);
      txt("HUB OR DIRECT?", 0, 13, F.ui(700, 36), C.red, "center"); ctx.restore();
      txt("18+ · educational, not gambling advice", 720, 975, F.ui(500, 22), C.ink3, "center", a);
    },
    // 12: end card
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.45);
      seal(540, 600, 200, "ONE HUB", "YOUR WHOLE LOBBY", t, p, 70);
      spark(250, 450, 40, t, C.yellow, p); spark(830, 780, 30, t, C.yellow, p);
      for (let i = 0; i < 5; i++) gtile(300 + i * 120, 890, 80, i, p * (Math.floor(t * 3 + i) % 5 ? 1 : 0.5));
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
