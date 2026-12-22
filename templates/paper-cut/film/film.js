// Paper Cut explainer (vertical 1080x1920). Pure Canvas 2D. A cut-paper, stop-motion collage look with the creator's Lottie host.
// Contract: window.render(t), window.DUR, window.READY, window.EV (sound events for tools/mix.py), window.SCENES.
// Layout: paper badge + kicker strip (y 40-110) · two-line Anton headline (y 150-330; line 1 white, line 2 yellow, black outline)
// · stage (y 350-1080): one machine diagram that builds up across the reel · paper-strip captions (y ~1215)
// · the host (the creator's Lottie character, bottom centre, from y ~1380 down). Backgrounds per scene: "cream", "rose" (turn + verdict), "terra" (end card).
// This reel: why every iGaming operator should run an AI support agent (creator request, 2026-12-22): front door, identity, read-only tools, handoff, the turn (answers from memory), the fix (live tool calls), the responsible-gambling rule.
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
  const KICKER = "AI SUPPORT AGENTS";
  const HEAD = [
    ["WHERE'S MY WITHDRAWAL?", "CHECK, OR GUESS?"], ["4 PARTS", "+ 1 RULE."], ["PART 1:", "THE FRONT DOOR."],
    ["PART 2:", "ONLY YOUR ACCOUNT."], ["PART 3:", "READ-ONLY TOOLS."], ["THE ANSWER:", "1 DOCUMENT MISSING."],
    ["PART 4:", "THE HANDOFF."], ["WHERE IT BREAKS:", "A BOT THAT GUESSES."], ["THE FIX:", "NO DATA, NO ANSWER."],
    ["THE RULE:", "STOP SELLING. HELP."], ["EVERY OPERATOR:", "CHECK BEFORE IT SPEAKS."],
    ["RUNNING SUPPORT?", "SAVE THIS."], ["A GOOD AGENT", "CHECKS."]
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
  const Q = {};
  Q.good = wt(0, "good", 0.4); Q.checks0 = wt(0, "checks", 0.6); Q.bad = wt(0, "bad", 0.75); Q.guesses = wt(0, "guesses", 0.95);
  Q.four = wt(1, "Four", 0.05); Q.rule1 = wt(1, "rule", 0.7); Q.break1 = wt(1, "break", 0.95);
  Q.door = wt(2, "door", 0.15); Q.chat = wt(2, "Chat", 0.3); Q.hour = wt(2, "hour", 0.55); Q.lang = wt(2, "language", 0.95);
  Q.identity = wt(3, "identity", 0.1); Q.only = wt(3, "only", 0.3); Q.token = wt(3, "token", 0.7); Q.pass = wt(3, "pass", 0.95);
  Q.tools = wt(4, "tools", 0.1); Q.read = wt(4, "Read", 0.2); Q.cashier = wt(4, "cashier", 0.4); Q.wallet = wt(4, "wallet", 0.55); Q.kyc = wt(4, "KYC", 0.8); Q.id4 = wt(4, "ID", 0.95);
  Q.article = wt(5, "article", 0.2); Q.waiting = wt(5, "waiting", 0.5); Q.upload = wt(5, "Upload", 0.8); Q.moves = wt(5, "moves", 0.95);
  Q.handoff = wt(6, "handoff", 0.1); Q.disputes = wt(6, "Disputes", 0.2); Q.complaints = wt(6, "complaints", 0.3); Q.unsure = wt(6, "unsure", 0.5); Q.human = wt(6, "human", 0.7); Q.attached = wt(6, "attached", 0.95);
  Q.breaks7 = wt(7, "breaks", 0.05); Q.memory = wt(7, "memory", 0.25); Q.invent = wt(7, "invent", 0.35); Q.canada = wt(7, "Canada", 0.5); Q.tribunal = wt(7, "tribunal", 0.6); Q.pay7 = wt(7, "pay", 0.75); Q.advice = wt(7, "advice", 0.95);
  Q.fix = wt(8, "fix", 0.05); Q.live = wt(8, "live", 0.3); Q.nodata = wt(8, "No", 0.6); Q.hands = wt(8, "hands", 0.85);
  Q.rule9 = wt(9, "rule", 0.1); Q.losing = wt(9, "losing", 0.45); Q.stops = wt(9, "stops", 0.6); Q.opens = wt(9, "opens", 0.75); Q.tools9 = wt(9, "tools", 0.95);
  Q.so = lines[10].t0; Q.run10 = wt(10, "run", 0.4); Q.checks10 = wt(10, "checks", 0.7); Q.speaks = wt(10, "speaks", 0.95);
  Q.save = wt(11, "Save", 0.2); Q.which = wt(11, "Which", 0.6);
  Q.last = lines[12].t0; Q.checks12 = wt(12, "checks", 0.9);

  // ---------- sound events for the mix ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  SCN.forEach((k) => { if (k && k !== 7 && k !== 10 && k !== 12) ev(sceneStart(k), "whoosh"); });
  ev(0.05, "rise", { dur: 1.0 }); ev(0.25, "pop"); ev(Q.checks0, "chime"); ev(Q.guesses, "alert");
  for (let i = 0; i < 5; i++) ev(Q.four + 0.1 + i * 0.22, "tick"); ev(Q.break1, "stamp");
  ev(Q.door, "pop"); ev(Q.hour, "tick"); ev(Q.lang, "grains", { dur: 0.8 });
  ev(Q.identity, "pop"); ev(Q.only, "lock"); ev(Q.token, "snap");
  ev(Q.tools, "pop"); ev(Q.cashier, "tick"); ev(Q.wallet, "tick"); ev(Q.kyc, "tick"); ev(Q.read, "lock");
  ev(Q.waiting, "drawer"); ev(Q.upload, "pop"); ev(Q.moves, "chime");
  ev(Q.handoff, "pop"); ev(Q.disputes, "tick"); ev(Q.complaints, "tick"); ev(Q.unsure, "tick"); ev(Q.human, "whoosh"); ev(Q.attached, "snap");
  ev(lines[7].t0 - 0.7, "freeze", { dur: 0.7 }); ev(Q.breaks7, "hit"); ev(Q.invent, "alert"); ev(Q.tribunal, "stamp"); ev(Q.pay7, "hit");
  ev(Q.fix, "pop"); ev(Q.live, "grains", { dur: 0.8 }); ev(Q.nodata, "snap"); ev(Q.hands, "whoosh");
  ev(Q.losing, "alert"); ev(Q.stops, "stamp"); ev(Q.opens, "chime");
  ev(lines[10].t0 - 0.7, "freeze", { dur: 0.7 }); ev(Q.so, "hit"); ev(Q.checks10, "lock"); ev(Q.speaks, "chime");
  ev(Q.save, "snap"); ev(Q.which, "pop");
  ev(Q.last, "whoosh"); ev(Q.checks12, "chord");
  window.EV = EV.sort((a, b) => a.t - b.t);
  window.SCENES = SCN.map((k) => ({ k, t0: +sceneStart(k).toFixed(3), t1: +sceneEnd(k).toFixed(3) }));

  const SURPRISE = [Q.guesses, Q.invent, Q.pay7];   // red "surprise" ticks around the host's head
  const QUESTION = [[0, 1.2], [lines[11].t0 - 0.1, Q.save - 0.2], [Q.which - 0.1, lines[11].t1 + 0.2]];   // "Where's my withdrawal?" / "Running support?" / "Which question…?"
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
  const pop = (t, at, dur = 0.3) => backOut(seg(t, at, at + dur));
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
  const EYES = [[174, 117], [212, 117]], MOUTHP = [194, 149], HEADC = [194, 105], FOOT = [194, 246];
  function mouthAt(t) {
    const M = window.MOUTH; if (!M) { const on = lines.some((l) => t >= l.t0 && t <= l.t1); return on ? 0.35 + 0.3 * Math.sin(t * 22) : 0; }
    const f = t * (window.MOUTH_FPS || 30), i = Math.floor(f), k = f - i;
    return lerp(M[i] || 0, M[i + 1] || 0, k);
  }
  const H3 = Host3D(HOST, HS, GRAIN_C);
  const PB = Object.keys(window.PAUSE_BEFORE || {}).map(Number).sort((a, b) => a - b);
  const TURN_L = PB[0], VERD_L = PB[1];
  function host(t, n = 0, S = { t0: 0 }) {
    let f = 100 + ((t * 60) % 480), showQ = false, qk = 0;
    for (const [a, b] of QUESTION) if (t >= a && t <= b) { f = Math.min(99, (t - a) * 60); showQ = true; qk = seg(t, a, a + 0.3) * (1 - seg(t, b - 0.2, b)); }
    let sp = 0; for (const s of SURPRISE) sp = Math.max(sp, seg(t, s, s + 0.12) * (1 - seg(t, s + 0.9, s + 1.2)));
    // glance toward the stage when a new scene lands, alternating sides
    const dir = n % 2 ? 1 : -1, look = n ? seg(t, S.t0, S.t0 + 0.25) * (1 - seg(t, S.t0 + 1.0, S.t0 + 1.4)) : 0;
    const b = (t + 0.7) % 3.4, blink = b < 0.16 ? Math.sin((b / 0.16) * Math.PI) : 0;
    const vt = VERD_L !== undefined ? t - lines[VERD_L].t0 : -1, nod = vt > 0 && vt < 1.3 ? 3.2 * Math.sin(vt * Math.PI * 2 * 1.5) * (1 - vt / 1.3) : 0;
    const talk = mouthAt(t);
    const st = {
      talk, phase: t * 9.5, blink, brow: 4.5 * sp + 2 * qk, breathe: 0.009 * Math.sin(t * 2.1), showQ,
      roll: 0.02 * Math.sin(t * 0.9) + 0.07 * qk * dir + 0.035 * look * dir,
      yaw: 2.4 * Math.sin(t * 0.55) + 3.2 * look * dir + 0.8 * talk * Math.sin(t * 3.1),
      nod, eyeX: 2.4 * look * dir + 0.5 * Math.sin(t * 0.7), eyeY: -1.6 * look
    };
    const cv = H3.draw(f, st);
    const lean = TURN_L !== undefined ? seg(t, lines[TURN_L].t0 - 0.2, lines[TURN_L].t0 + 0.3) * (1 - seg(t, lines[TURN_L].t1, lines[TURN_L].t1 + 0.5)) : 0;
    const [bx, by] = boil(t, 9, 2);
    const ox = 540 + bx, oy = 1940 + Math.sin(t * 2.1) * 4 + by - 14 * lean;
    const pulse = (1 + 0.03 * sp) * (1 + 0.035 * lean);
    ctx.save(); ctx.translate(ox, oy); ctx.scale(pulse, pulse);
    // two shadows: a wide soft one (depth) and a close one (contact)
    ctx.save(); ctx.shadowColor = "rgba(45,22,10,0.28)"; ctx.shadowBlur = 46; ctx.shadowOffsetY = 22; ctx.shadowOffsetX = 16; ctx.globalAlpha = 0.9;
    ctx.drawImage(cv, -FOOT[0] * HS, -FOOT[1] * HS); ctx.restore();
    ctx.shadowColor = "rgba(45,22,10,0.35)"; ctx.shadowBlur = 12; ctx.shadowOffsetY = 5; ctx.shadowOffsetX = 2;
    ctx.drawImage(cv, -FOOT[0] * HS, -FOOT[1] * HS);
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
  // the five player-journey signals as boxes; lit = current one (earlier ones done, later ones greyed); bad = index shown red
  const SLOT_X = [176, 358, 540, 722, 904], SLOTS = [["CHAT", "front door"], ["IDENTITY", "session"], ["TOOLS", "read-only"], ["HANDOFF", "to a human"], ["THE RULE", "safer play"]];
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
  // ---------- props for this story: payment cards, ID scan, ads, register, court, bank ----------
  const BRAND_C = [C.blue, C.red, C.teal, C.amber, C.lilac, C.green, "#F09A8E", C.ink2, C.rose, C.yellow];
  const LETTERS = "ABCDEFGHIJ";
  // a site as a small paper card: coloured top bar, letter logo, two text lines. state: "blocked" | "welcome" | null
  function site(cx, cy, w, h, i, t, a = 1, state = null) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, 600 + i, 1.2)); ctx.rotate((rnd(i * 3.7) - 0.5) * 0.05);
    rr(-w / 2, -h / 2, w, h, 12); pfill(C.card, 0.8);
    ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h * 0.24, [12, 12, 0, 0]); pfill(BRAND_C[i % 10], 0, 0.06);
    ctx.beginPath(); ctx.arc(-w * 0.22, h * 0.08, h * 0.2, 0, 7); pfill(BRAND_C[i % 10], 0.3, 0.05);
    txt(LETTERS[i % 10], -w * 0.22, h * 0.08 + h * 0.08, F.title(Math.round(h * 0.26)), "#FFFFFF", "center");
    ctx.fillStyle = C.creamDk; ctx.fillRect(0, 0, w * 0.36, h * 0.07); ctx.fillRect(0, h * 0.16, w * 0.26, h * 0.07);
    if (state === "blocked") { ctx.fillStyle = "rgba(217,71,43,0.16)"; rr(-w / 2, -h / 2, w, h, 12); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.red; rr(-w / 2, -h / 2, w, h, 12); ctx.stroke(); }
    ctx.restore();
  }
  // an account card (no figure: grey placeholder circle + label)
  function account(cx, cy, w, t, a = 1, label = "PLAYER", sub = "", tint = C.card) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, 801 + cx, 1.5));
    rr(-w / 2, -40, w, 80, 14); pfill(tint, 0.9);
    ctx.beginPath(); ctx.arc(-w / 2 + 40, 0, 22, 0, 7); ctx.fillStyle = C.ink3; ctx.fill();
    txt(label, -w / 2 + 76, sub ? -2 : 10, F.ui(700, 28), C.ink, "left");
    if (sub) txt(sub, -w / 2 + 76, 28, F.ui(600, 20), C.ink2, "left");
    ctx.restore();
  }
  // a bank card made of paper: kind = "CREDIT" | "DEBIT"
  function payCard(cx, cy, w, rot, kind, t, a = 1, color = C.blue) {
    if (a <= 0) return;
    const h = w * 0.63;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, 40 + cx, 1.4)); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, w * 0.06); pfill(color, 1);
    rr(-w / 2 + w * 0.09, -h * 0.18, w * 0.16, h * 0.22, 6); pfill("#E8C46A", 0.2, 0.05);
    ctx.fillStyle = "rgba(255,255,255,0.55)"; for (let i = 0; i < 4; i++) ctx.fillRect(-w / 2 + w * 0.09 + i * w * 0.2, h * 0.16, w * 0.15, h * 0.07);
    txt(kind, w / 2 - w * 0.08, -h / 2 + h * 0.24, F.title(Math.round(w * 0.13)), "#FFFFFF", "right");
    ctx.restore();
  }
  // a digital wallet: a small phone with a balance
  function walletCard(cx, cy, w, t, a = 1, bal = "funds: ✓") {
    phone(cx, cy, w, w * 1.5, 0.03, a, (ww, hh) => {
      ctx.fillStyle = C.teal; ctx.fillRect(-ww / 2, -hh / 2, ww, hh * 0.3);
      txt("WALLET", 0, -hh / 2 + hh * 0.2, F.title(Math.round(ww * 0.2)), "#FFFFFF", "center");
      txt(bal, 0, hh * 0.08, F.ui(700, Math.round(ww * 0.13)), C.ink, "center");
      rr(-ww * 0.38, hh * 0.2, ww * 0.76, hh * 0.14, 10); pfill(C.green, 0.2, 0.05);
      txt("no credit", 0, hh * 0.3, F.ui(700, Math.round(ww * 0.11)), "#FFFFFF", "center");
    });
  }
  // a face-scan frame: corner brackets, a grey placeholder circle, a moving scan line
  function scanFrame(cx, cy, s, t, a = 1, ok = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy);
    ctx.beginPath(); ctx.arc(0, -s * 0.08, s * 0.3, 0, 7); ctx.fillStyle = C.ink3; ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, s * 0.42, s * 0.42, s * 0.2, 0, Math.PI, 2 * Math.PI); ctx.fill();
    ctx.strokeStyle = ok > 0.5 ? C.green : C.red; ctx.lineWidth = 8; ctx.lineCap = "round"; const e = s * 0.5, l = s * 0.16;
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.moveTo(dx * e, dy * (e - l)); ctx.lineTo(dx * e, dy * e); ctx.lineTo(dx * (e - l), dy * e); ctx.stroke(); });
    if (ok < 0.5) { const y = -e + ((t * 1.4) % 1) * 2 * e; ctx.fillStyle = "rgba(217,71,43,0.55)"; ctx.fillRect(-e, y - 3, 2 * e, 6); }
    ctx.restore();
  }
  // a football shirt (object) with a sponsor patch
  function shirt(cx, cy, s, t, a = 1, color = C.blue) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.translate(...boil(t, 71, 1.4)); ctx.scale(s, s);
    poly([[-40, -70], [-15, -78], [0, -66], [15, -78], [40, -70], [80, -40], [62, -10], [44, -22], [44, 80], [-44, 80], [-44, -22], [-62, -10], [-80, -40]]); pfill(color, 1);
    rr(-34, -20, 68, 34, 6); pfill(C.yellow, 0.3, 0.05);
    txt("SPONSOR", 0, 3, F.ui(700, 12), C.ink, "center");
    ctx.restore();
  }
  // a torn welcome-bonus coupon
  function coupon(cx, cy, w, t, a = 1) {
    if (a <= 0) return;
    const h = w * 0.55;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.translate(...boil(t, 73, 1.4)); ctx.rotate(0.05);
    poly([[-w / 2, -h / 2], ...tornPts(w / 2, -h / 2, w / 2, h / 2, 8, 6, 77), [-w / 2, h / 2]]); pfill(C.yellow, 1);
    ctx.setLineDash([8, 8]); ctx.strokeStyle = C.ink2; ctx.lineWidth = 3; ctx.strokeRect(-w / 2 + 12, -h / 2 + 12, w - 30, h - 24); ctx.setLineDash([]);
    txt("WELCOME", 0, -h * 0.08, F.title(Math.round(w * 0.16)), C.ink, "center");
    txt("BONUS 100%", 0, h * 0.26, F.ui(700, Math.round(w * 0.11)), C.red, "center");
    ctx.restore();
  }
  // a tear-off calendar page with a number
  function calendar(cx, cy, w, t, big, small, a = 1, flip = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.translate(...boil(t, 91, 1.2));
    rr(-w / 2, -w * 0.55, w, w * 1.1, 14); pfill(C.card, 1);
    ctx.beginPath(); ctx.roundRect(-w / 2, -w * 0.55, w, w * 0.28, [14, 14, 0, 0]); pfill(C.red, 0, 0.06);
    txt(small, 0, -w * 0.36, F.ui(700, Math.round(w * 0.11)), "#FFFFFF", "center");
    title(big, 0, w * 0.28, Math.round(w * 0.42), C.ink, "center", 1, w * 0.9);
    if (flip > 0 && flip < 1) { ctx.save(); ctx.translate(0, -w * 0.27); ctx.scale(1, 1 - flip); rr(-w / 2, 0, w, w * 0.8, 10); pfill(C.card2, 0.6); ctx.restore(); }
    ctx.restore();
  }

  // ---------- props for this reel: chat, agent, human desk ----------
  function bubble(x, y, w, s, mine, a = 1, ink = C.ink, px = 26, bg = null) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.font = F.ui(700, px);
    const words = s.split(" "), rows = [""]; words.forEach((wd) => { const tt = rows[rows.length - 1] ? rows[rows.length - 1] + " " + wd : wd; if (ctx.measureText(tt).width > w - 36) rows.push(wd); else rows[rows.length - 1] = tt; });
    const h = rows.length * px * 1.3 + 26, bx = mine ? x - w : x;
    rr(bx, y, w, h, 18); pfill(bg || (mine ? C.blue : C.card), 0.5, 0.05);
    rows.forEach((r, i) => txt(r, bx + 18, y + 18 + px + i * px * 1.3 - 4, F.ui(700, px), mine ? "#FFFFFF" : ink, "left"));
    ctx.restore(); return h;
  }
  // the AI agent as a box with a small "AI" chip (no face, no figure)
  function agentBox(cx, cy, w, h, t, a = 1, mode = "on", label = "AI AGENT") {
    if (a <= 0) return;
    svc(cx, cy, w, h, label, "support", mode, t, a, 777);
    ctx.save(); ctx.globalAlpha *= clamp(a); for (let i = 0; i < 3; i++) { const on = (Math.floor(t * 6) + i) % 3 === 0; ctx.beginPath(); ctx.arc(cx - 24 + i * 24, cy + h / 2 - 16, 6, 0, 7); ctx.fillStyle = on ? C.yellow : C.creamDk; ctx.fill(); } ctx.restore();
  }
  // a human support desk: a box with a headset glyph (object, no person)
  function desk(cx, cy, w, t, a = 1, mode = "on") {
    if (a <= 0) return;
    svc(cx, cy, w, 130, "SUPPORT TEAM", "a human", mode, t, a, 778);
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.strokeStyle = C.ink2; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx - w / 2 + 40, cy - 30, 18, Math.PI, 2 * Math.PI); ctx.stroke(); rr(cx - w / 2 + 16, cy - 32, 10, 18, 4); ctx.fillStyle = C.ink2; ctx.fill(); rr(cx - w / 2 + 54, cy - 32, 10, 18, 4); ctx.fill(); ctx.restore();
  }
  function chatPhone(cx, cy, w, h, rot, a, body) {
    phone(cx, cy, w, h, rot, a, (ww, hh) => { ctx.fillStyle = C.ink; ctx.fillRect(-ww / 2, -hh / 2, ww, 74); txt("SUPPORT CHAT", 0, -hh / 2 + 50, F.title(28), C.yellow, "center"); body(ww, hh); });
  }

  // ---------- scenes (one per voice line) ----------
  const scenes = [
    // 0: hook — the player's question; GOOD agent checks the cashier ✓, BAD agent guesses ✗
    (t, S) => {
      const gk = pop(t, Q.good - 0.2, 0.3), ck = seg(t, Q.checks0 - 0.1, Q.checks0 + 0.3), bk = pop(t, Q.bad - 0.2, 0.3), xk = seg(t, Q.guesses - 0.1, Q.guesses + 0.25);
      ctx.save(); ctx.translate(...boil(t, 3, 1.5)); bubble(160, 410, 520, "Where's my withdrawal?", false, 1, C.ink, 40); ctx.restore();
      account(250, 375, 220, t, 0, "", "");
      agentBox(290, 660, 330, 130, t, Math.max(0.75, gk), "on", "GOOD AGENT");
      svc(800, 660, 290, 120, "CASHIER", "payout record", "on", t, Math.max(0.75, gk), 5);
      arrow(460, 650, 650, 650, t, Math.max(0.75, gk), C.green, true, 1.5);
      check(290, 560, 0.55, C.green, ck); chip("checked", 470, 590, ck, C.green, "#FFFFFF", 0.04, 26);
      agentBox(290, 900, 330, 130, t, Math.max(0.6, bk), xk > 0.5 ? "hot" : "off", "BAD AGENT");
      ctx.save(); ctx.globalAlpha = Math.max(0.6, bk); ctx.translate(...boil(t, 7, 2)); for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(500 + i * 26, 880 - i * 14, 8 + i * 4, 0, 7); ctx.fillStyle = C.card; ctx.fill(); } ctx.restore();
      bubble(600, 820, 380, "probably sent? 🤷", false, Math.max(0.6, bk), C.ink2, 30);
      cross(800, 860, 50, xk); stamp("GUESSED", 800, 975, C.red, xk, -0.08, 46);
    },
    // 1: promise — four part boxes + a red rule box
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35);
      agentBox(540, 470, 380, 130, t, a);
      const show = [0, 1, 2, 3, 4].map((i) => Math.max(0, seg(t, Q.four + i * 0.22, Q.four + 0.25 + i * 0.22)));
      const lit = t > Q.four + 1.1 ? 9 : Math.floor((t - Q.four) / 0.22);
      slots(t, 720, lit, a, show, t < Q.four, t > Q.rule1 - 0.2 ? 4 : -1);
      arrow(540, 540, 540, 655, t, a * 0.7, C.ink2, true, 1.2);
      stamp("NEVER BREAK IT", 640, 900, C.red, seg(t, Q.break1 - 0.1, Q.break1 + 0.2), -0.05, 52);
      chip("+ 1 RULE", 904, 820, pop(t, Q.rule1 - 0.2, 0.3), C.red, "#FFFFFF", 0.04, 26);
    },
    // 2: part 1 — the front door: chat in the app, any hour, any language
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35), hk = pop(t, Q.hour - 0.3, 0.3), lk = seg(t, Q.lang - 0.4, Q.lang + 0.2);
      stepBadge(1, 105, 420, true, a);
      chatPhone(300, 680, 330, 560, -0.02, a, (w, h) => {
        const G = [["Hi! How can I help?", "EN"], ["¡Hola! ¿En qué te ayudo?", "ES"], ["Olá! Como posso ajudar?", "PT"]];
        const g = lk > 0.5 ? G[Math.floor(t * 1.2) % 3] : G[0];
        bubble(-w / 2 + 16, -h / 2 + 100, w - 60, g[0], false, 1, C.ink, 24);
        bubble(w / 2 - 16, -h / 2 + 240, w - 90, "Where's my payout?", true, 1, C.ink, 24);
        for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-w / 2 + 40 + i * 20, h / 2 - 60, 6, 0, 7); ctx.fillStyle = (Math.floor(t * 5) + i) % 3 ? C.creamDk : C.ink2; ctx.fill(); }
      });
      clock(740, 540, 100, t, Math.max(0, hk), C.ink, 8);
      strip("24/7", 740, 690, 54, "#FFFFFF", C.red, 0.03, Math.max(0, hk), F.title(54));
      ["EN", "ES", "PT", "FR", "DE"].forEach((s, i) => tile(s, 620 + (i % 3) * 120, 830 + Math.floor(i / 3) * 120, 96, (i - 2) * 0.04, Math.max(0, clamp(lk * 5 - i))));
      exampleTag(880, 1000, lk);
    },
    // 3: part 2 — identity: session token unlocks only the logged-in player's account
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35), ok = seg(t, Q.only - 0.2, Q.only + 0.3), tk = pop(t, Q.token - 0.3, 0.3);
      stepBadge(2, 105, 420, true, a);
      ctx.save(); ctx.globalAlpha = Math.max(0, tk); ctx.translate(230, 520); ctx.rotate(-0.06); ctx.translate(...boil(t, 31, 1.5)); rr(-140, -60, 280, 120, 16); pfill(C.yellow, 1);
      ctx.beginPath(); ctx.arc(-80, 0, 26, 0, 7); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.fillStyle = C.ink; ctx.fillRect(-54, -5, 90, 10); ctx.fillRect(20, 0, 10, 22);
      txt("SESSION", 50, -14, F.title(30), C.ink, "center"); txt("TOKEN", 50, 22, F.title(30), C.ink, "center"); ctx.restore();
      txt("the login pass", 230, 620, F.ui(700, 24), C.ink2, "center", Math.max(0, tk));
      agentBox(700, 520, 340, 130, t, a);
      arrow(380, 520, 525, 520, t, Math.max(0, tk), C.ink, true, 1.4);
      const ACC = [["THIS PLAYER", "logged in"], ["OTHER PLAYER", "no access"], ["OTHER PLAYER", "no access"]];
      ACC.forEach(([l, s], i) => {
        const y = 740 + i * 105, me = i === 0;
        account(600, y, 460, t, a * (me ? 1 : lerp(1, 0.45, ok)), l, s, me && ok > 0.5 ? "#FFF7D6" : C.card);
        if (!me) { ctx.save(); ctx.globalAlpha = ok; ctx.translate(860, y); rr(-20, -6, 40, 32, 6); pfill(C.ink2, 0.3, 0.03); ctx.lineWidth = 6; ctx.strokeStyle = C.ink2; ctx.beginPath(); ctx.arc(0, -6, 14, Math.PI, 2 * Math.PI); ctx.stroke(); ctx.restore(); }
      });
      arrow(700, 590, 640, 695, t, ok, C.green, true, 1.3);
      check(860, 740, 0.45, C.green, ok);
    },
    // 4: part 3 — read-only tools: cashier, wallet, KYC
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35), rk = pop(t, Q.read - 0.2, 0.3);
      stepBadge(3, 105, 420, true, a);
      agentBox(540, 470, 380, 130, t, a);
      const T = [["CASHIER", "payouts", Q.cashier], ["WALLET", "balances", Q.wallet], ["KYC", "ID checks", Q.kyc]];
      T.forEach(([l, s, q], i) => {
        const x = 200 + i * 340, k = Math.max(0, pop(t, q - 0.25, 0.3));
        arrow(540 + (i - 1) * 60, 540, x, 700, t + i * 0.3, k, C.ink2, true, 1.3);
        svc(x, 790, 270, 140, l, s, k > 0.9 ? "on" : "off", t, k, 40 + i);
        ctx.save(); ctx.globalAlpha = rk * k; ctx.translate(x, 900); rr(-80, -22, 160, 44, 22); pfill(C.green, 0.3, 0.03); txt("READ-ONLY", 0, 9, F.ui(700, 22), "#FFFFFF", "center"); ctx.restore();
      });
      chip("looks up, never moves money", 540, 1010, rk, C.ink, C.yellow, -0.02, 28);
      SRC("OWASP Top 10 for LLM apps: excessive agency", 540, 1065, rk);
    },
    // 5: the answer — instead of a help article: "waiting on one document"; upload → status moves
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35), ak = Math.max(0, pop(t, Q.article - 0.2, 0.3)), wk = pop(t, Q.waiting - 0.3, 0.3), uk = seg(t, Q.upload - 0.2, Q.moves + 0.3);
      doc(200, 560, 210, 250, -0.06, "HELP ARTICLE", ak); cross(200, 560, 70, seg(t, Q.article, Q.article + 0.3));
      chatPhone(640, 640, 420, 600, 0.02, a, (w, h) => {
        if (wk > 0) bubble(-w / 2 + 16, -h / 2 + 100, w - 40, "Your withdrawal is waiting on one document: proof of address.", false, wk, C.ink, 24);
        ctx.save(); ctx.globalAlpha = pop(t, Q.upload - 0.3, 0.3); rr(-w / 2 + 30, -h / 2 + 300, w - 60, 66, 33); pfill(C.green, 0.4, 0.04); txt(uk > 0.6 ? "✓ uploaded" : "⬆ upload document", 0, -h / 2 + 343, F.ui(700, 26), "#FFFFFF", "center"); ctx.restore();
        const st = uk > 0.6 ? "PROCESSING" : "PENDING";
        ctx.save(); ctx.globalAlpha = Math.max(0.5, wk); rr(-w / 2 + 30, -h / 2 + 400, w - 60, 80, 14); pfill(C.card, 0.3, 0.04);
        txt("withdrawal: " + st, 0, -h / 2 + 450, F.ui(700, 26), uk > 0.6 ? C.green : C.amber, "center"); ctx.restore();
      });
      exampleTag(860, 960, wk);
      if (uk > 0.6) check(860, 830, 0.6, C.green, seg(t, Q.moves - 0.1, Q.moves + 0.2));
    },
    // 6: part 4 — the handoff: disputes, complaints, unsure → human, with the chat attached
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35), hk = pop(t, Q.human - 0.3, 0.35), tk = seg(t, Q.attached - 0.4, Q.attached + 0.2);
      stepBadge(4, 105, 420, true, a);
      agentBox(300, 520, 340, 130, t, a);
      [["DISPUTE", Q.disputes], ["COMPLAINT", Q.complaints], ["NOT SURE", Q.unsure]].forEach(([s, q], i) => chip(s, 300, 650 + i * 70, Math.max(0, pop(t, q - 0.2, 0.3)), i === 2 ? C.yellow : C.card, C.ink, (i - 1) * 0.03, 30));
      arrow(480, 720, 625, 800, t, hk, C.ink, true, 1.3);
      desk(800, 830, 340, t, Math.max(0, hk), hk > 0.5 ? "on" : "off");
      const dx = lerp(300, 800, inOut(tk)), dy = lerp(880, 630, inOut(tk)) - Math.sin(tk * Math.PI) * 60;
      doc(dx, dy, 150, 150, 0.05, "CHAT LOG", Math.max(0, pop(t, Q.attached - 0.6, 0.3)), true);
      chip("full chat attached", 800, 975, seg(t, Q.attached, Q.attached + 0.3), C.green, "#FFFFFF", 0.02, 26);
    },
    // 7: the turn — answering from memory invents a rule; Air Canada tribunal case
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.4), mk = pop(t, Q.memory - 0.2, 0.3), ik = seg(t, Q.invent - 0.1, Q.invent + 0.25), ck = pop(t, Q.canada - 0.3, 0.35), pk = pop(t, Q.pay7 - 0.25, 0.35);
      agentBox(260, 480, 320, 120, t, a, ik > 0.5 ? "hot" : "off", "BOT");
      ctx.save(); ctx.globalAlpha = Math.max(0, mk); ctx.translate(...boil(t, 71, 2)); [[470, 440, 50], [540, 410, 62], [610, 440, 50], [540, 470, 50]].forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); pfill(C.card, 0.4, 0.05); }); ctx.restore();
      txt("memory", 540, 452, F.ui(700, 28), C.ink2, "center", Math.max(0, mk));
      doc(830, 470, 220, 190, 0.05, "REFUND RULE?", Math.max(0, ik));
      stamp("INVENTED", 830, 480, C.red, ik, -0.12, 40);
      ctx.save(); ctx.translate(...boil(t, 72, 1)); panel(380, 830, 560, 270, "TRIBUNAL · CANADA · 2024", -0.015, ck, C.ink); ctx.restore();
      txt("Air Canada vs. its", 380, 860, F.ui(700, 32), C.ink, "center", ck); txt("own chatbot's advice", 380, 905, F.ui(700, 32), C.ink, "center", ck);
      seal(820, 830, 130, "C$812", "ORDERED TO PAY", t, pk, 64);
      SRC("CBC News · CBS News (Feb 2024)", 540, 1060, Math.max(0, ck));
    },
    // 8: the fix — question → live tool call → data ✓ → answer; no data → handoff
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35), lk = pop(t, Q.live - 0.3, 0.3), nk = pop(t, Q.nodata - 0.2, 0.3), hk = pop(t, Q.hands - 0.3, 0.3);
      bubble(420, 400, 330, "Where's my money?", true, a, C.ink, 26);
      bubble(80 + 330, 400, 0.01, "", true, 0);
      agentBox(300, 560, 300, 120, t, a);
      arrow(450, 560, 600, 560, t, Math.max(0, lk), C.green, true, 1.5);
      svc(780, 560, 300, 130, "LIVE TOOL CALL", "cashier · wallet", lk > 0.5 ? "on" : "off", t, Math.max(0, lk), 81);
      check(900, 490, 0.5, C.green, seg(t, Q.live + 0.3, Q.live + 0.6));
      chip("answer = live data", 780, 680, lk, C.green, "#FFFFFF", 0.03, 26);
      ctx.save(); ctx.translate(...boil(t, 82, 1)); panel(330, 880, 440, 200, "NO DATA?", -0.02, Math.max(0, nk), C.red); ctx.restore();
      txt("no answer", 330, 935, F.title(54), C.red, "center", Math.max(0, nk));
      arrow(560, 880, 650, 880, t, hk, C.ink, true, 1.3);
      desk(830, 880, 300, t, Math.max(0, hk), hk > 0.5 ? "on" : "off");
    },
    // 9: the rule — "losing control" → stop selling → open responsible gambling tools
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35), lk = pop(t, Q.losing - 0.2, 0.3), sk = seg(t, Q.stops - 0.1, Q.stops + 0.25), ok = seg(t, Q.opens - 0.2, Q.tools9 + 0.5);
      chatPhone(270, 680, 330, 560, -0.02, a, (w, h) => {
        if (lk > 0) bubble(w / 2 - 16, -h / 2 + 100, w - 60, "I think I'm losing control.", true, lk, C.ink, 24);
        ctx.save(); ctx.globalAlpha = Math.max(0.5, 1 - sk * 0.4); rr(-w / 2 + 20, -h / 2 + 260, w - 40, 110, 14); pfill(C.yellow, 0.3, 0.04); txt("BONUS: 50 free spins", 0, -h / 2 + 325, F.ui(700, 22), C.ink, "center"); ctx.restore();
      });
      cross(270, 640, 80, sk);
      stamp("NO OFFERS", 270, 1000, C.red, sk, -0.06, 48);
      exampleTag(420, 400, lk);
      ctx.save(); ctx.translate(...boil(t, 91, 1)); panel(740, 700, 440, 470, "RESPONSIBLE GAMBLING", 0.015, Math.max(0, ok), C.green); ctx.restore();
      [["deposit limit", 0], ["take a break", 1], ["self-exclude", 2]].forEach(([s, i]) => { const k = clamp(ok * 3 - i); toggle(840, 560 + i * 120, s, k, Math.max(0, ok), 140, 26); });
      chip("+ a human, now", 740, 940, clamp(ok * 3 - 2.5), C.card, C.ink, 0.02, 26);
    },
    // 10: verdict — the whole machine: chat → agent → read-only tools, human desk, shield
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.4), ck = pop(t, Q.checks10 - 0.3, 0.35);
      bubble(400, 390, 320, "Where's my withdrawal?", true, a, C.ink, 24);
      agentBox(540, 560, 360, 130, t, a, "on");
      arrow(380, 450, 420, 510, t, a, C.ink2, true, 1.2);
      ["CASHIER", "WALLET", "KYC"].forEach((l, i) => { const x = 200 + i * 340; arrow(540, 630, x, 740, t + i * 0.25, a, C.green, true, 1.4); svc(x, 800, 250, 110, l, "read-only", "on", t, a, 100 + i); });
      desk(870, 430, 280, t, a * 0.9);
      arrow(720, 520, 760, 480, t, a * 0.7, C.ink2, false);
      stamp("CHECKS BEFORE IT SPEAKS", 540, 990, C.green, seg(t, Q.checks10 - 0.1, Q.checks10 + 0.25), -0.03, 46);
      const sx = 200 + (Math.floor(t * 1.5) % 3) * 340;
      if (ck > 0) { ctx.save(); ctx.globalAlpha = clamp(ck); ctx.translate(sx + 100, 760); poly([[0, -30], [24, -20], [20, 12], [0, 30], [-20, 12], [-24, -20]]); pfill(C.green, 0.5); check(0, 0, 0.28, "#FFFFFF", 1); ctx.restore(); }
    },
    // 11: CTA — chatbot review checklist + save chip + comment chip
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.4);
      panel(540, 640, 860, 520, "YOUR NEXT CHATBOT REVIEW", -0.015, a, C.ink);
      ["Only the logged-in account?", "Read-only tools?", "Money answers = live data?", "Human one tap away?", "Stops selling on harm signs?"].forEach((s, i) => {
        const y = 480 + i * 80;
        stepBadge(i + 1, 180, y - 10, true, a);
        txt(s, 230, y, F.ui(700, 32), C.ink, "left", a);
        check(880, y - 10, 0.42, C.green, seg(t, S.t0 + 0.6 + i * 0.3, S.t0 + 0.9 + i * 0.3));
      });
      const sk = pop(t, Q.save - 0.2, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(sk); ctx.translate(290, 970); ctx.rotate(-0.03); rr(-170, -48, 340, 96, 48); pfill(C.yellow, 1);
      bookmark(-110, 0, 1.2); txt("SAVE THIS", 25, 13, F.ui(700, 36), C.ink, "center"); ctx.restore();
      const wk = pop(t, Q.which - 0.2, 0.4), s = 1 + 0.03 * Math.sin(Math.floor(t * 12) * 0.7);
      ctx.save(); ctx.globalAlpha = clamp(wk); ctx.translate(640, 1060); ctx.rotate(0.015); ctx.scale(s, s); rr(-300, -44, 600, 88, 44); pfill(C.card, 1);
      txt("💬 WHICH QUESTION FIRST?", 0, 13, F.ui(700, 32), C.red, "center"); ctx.restore();
      txt("18+ · educational, not gambling advice", 720, 975, F.ui(500, 22), C.ink3, "center", a);
    },
    // 12: end card
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.45);
      seal(540, 620, 210, "CHECKS", "BEFORE IT SPEAKS", t, p, 76);
      spark(250, 450, 40, t, C.yellow, p); spark(830, 800, 30, t, C.yellow, p);
      strip("Follow for one of these every day", 540, 1000, 40, C.ink, C.card, -0.015, seg(t, S.t0 + 0.4, S.t0 + 0.8), F.ui(700, 40));
    }
  ];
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
    const cam = (k, S0) => { const z = lerp(1, 1.04, inOut(seg(t, S0.t0, S0.t1))); ctx.translate(540, 715); ctx.scale(z, z); ctx.translate(-540, -715); };
    const slide = n > 0 && BGS[n] === BGS[n - 1] ? inOut(seg(t, S.t0, S.t0 + 0.45)) : 1;
    if (slide < 1) {
      // camera pans from the last step to the next: the old stage slides out left, the new one in from the right
      const P = { t0: sceneStart(SCN[n - 1]), t1: S.t0 };
      ctx.save(); ctx.translate(-W * slide, 0); cam(n - 1, P); scenes[n - 1](t, P); ctx.restore();
      ctx.save(); ctx.translate(W * (1 - slide), 0); cam(n, S); scenes[n](t, S); ctx.restore();
    } else {
      const e = n === 0 ? 1 : backOut(seg(t, S.t0, S.t0 + 0.35), 1.6);
      ctx.save(); ctx.translate(540, 700); ctx.scale(lerp(1.18, 1, e), lerp(1.18, 1, e)); ctx.translate(-540, -700); ctx.globalAlpha = clamp(e * 2.5);
      cam(n, S); scenes[n](t, S);
      ctx.restore();
    }
    headline(t, n, S.t0);
    host(t, n, S);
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
